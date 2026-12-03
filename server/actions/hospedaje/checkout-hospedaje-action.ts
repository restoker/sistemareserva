'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import {
    adelantoHabitacion,
    adicional,
    comprobantePago,
    estadia,
    habitacion,
    habitacionAlquiler,
    recojo,
    tipoComprobantePago,
    venta,
} from "@/server/schema";
import { checkoutSchema } from "@/types/checkout-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

type SunatTipoOperacion = '0101' | '0202';
type SunatTipoDoc = '01' | '03';
type SunatClientTipoDoc = '0' | '1' | '4' | '6' | '7';

interface SunatDetailAttribute {
    code: '4000' | '4001' | '4002' | '4003' | '4004' | '4005' | '4006';
    name: string;
    value: string;
}

interface SunatInvoiceDetail {
    codProducto: string;
    codProdSunat?: string;
    unidad: string;
    cantidad: number;
    descripcion: string;
    mtoValorUnitario: number;
    mtoBaseIgv: number;
    porcentajeIgv: number;
    igv: number;
    tipAfeIgv: '10' | '20' | '30' | '40';
    totalImpuestos: number;
    mtoValorVenta: number;
    mtoPrecioUnitario: number;
    atributos?: SunatDetailAttribute[];
}

interface SunatFormaPago {
    tipo: 'Contado' | 'Credito';
    monto?: number;
    cuotas?: Array<{
        monto: number;
        fechaPago: string;
    }>;
}

interface SunatInvoicePayload {
    ublVersion: '2.1';
    tipoOperacion: SunatTipoOperacion;
    tipoDoc: SunatTipoDoc;
    serie: string;
    correlativo: string;
    fechaEmision: string;
    tipoMoneda: 'PEN' | 'USD';
    formaPago: SunatFormaPago;
    cliente: {
        tipoDoc: SunatClientTipoDoc;
        numDoc: string;
        rznSocial: string;
    };
    details: SunatInvoiceDetail[];
}

interface SunatPersistedResult {
    xml: string | null;
    hash: string | null;
    cdr: string | null;
    sunatCode: string | null;
    estadoSunat: string;
    tipoOperacion: SunatTipoOperacion;
    moneda: 'PEN' | 'USD';
}

interface RawInvoiceLineItem {
    codProducto: string;
    unidad: 'ZZ' | 'NIU';
    cantidad: number;
    descripcion: string;
    totalBruto: number;
    isRoomItem: boolean;
    fechaConsumo?: Date | null;
}

const DEFAULT_COD_PROD_SUNAT_HOSPEDAJE = '90111501';

const roundTo = (value: number, decimals: number): number => {
    const factor = 10 ** decimals;
    return Math.round((value + Number.EPSILON) * factor) / factor;
};

const getLimaDateParts = (date: Date) => {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Lima',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
    }).formatToParts(date);

    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
    const hour = get('hour') === '24' ? '00' : get('hour');
    return {
        year: get('year'),
        month: get('month'),
        day: get('day'),
        hour,
        minute: get('minute'),
        second: get('second'),
    };
};

const formatLimaIsoDate = (date: Date): string => {
    const { year, month, day, hour, minute, second } = getLimaDateParts(date);
    return `${year}-${month}-${day}T${hour}:${minute}:${second}-05:00`;
};

const formatDateYMD = (date: Date): string => {
    const { year, month, day } = getLimaDateParts(date);
    return `${year}-${month}-${day}`;
};

const formatDateDMY = (date: Date): string => {
    const { year, month, day } = getLimaDateParts(date);
    return `${day}/${month}/${year}`;
};

const getNightsBetweenDates = (start: Date, end: Date): number => {
    const ONE_DAY_MS = 1000 * 60 * 60 * 24;
    const startDay = new Date(start);
    startDay.setHours(0, 0, 0, 0);
    const endDay = new Date(end);
    endDay.setHours(0, 0, 0, 0);
    const diff = Math.round(Math.abs(endDay.getTime() - startDay.getTime()) / ONE_DAY_MS);
    return Math.max(1, diff);
};

/**
 * Mapea el comprobante local al código de Catálogo N.° 01 de SUNAT:
 * "01" Factura, "03" Boleta de Venta, o null si no es comprobante electrónico (ej. Ticket T001).
 */
const mapTipoComprobanteToSunat = (serie: string, nombre: string): SunatTipoDoc | null => {
    const normalizedSerie = serie.trim().toUpperCase();
    const normalizedNombre = nombre.trim().toLowerCase();

    if (normalizedSerie.startsWith('F') || normalizedNombre.includes('factura')) {
        return '01';
    }
    if (normalizedSerie.startsWith('B') || normalizedNombre.includes('boleta')) {
        return '03';
    }
    return null;
};

/**
 * Mapea el nombre de tipo_documento al Catálogo N.° 06 de SUNAT:
 * 0 = Sin doc / No domiciliado, 1 = DNI, 4 = CE, 6 = RUC, 7 = Pasaporte.
 */
const mapTipoDocumentoToSunat = (nombre?: string | null): SunatClientTipoDoc => {
    const normalized = (nombre ?? '').trim().toLowerCase();

    if (normalized === 'dni') return '1';
    if (normalized === 'ruc') return '6';
    if (normalized.includes('pasaporte')) return '7';
    if (normalized.includes('extrang') || normalized.includes('extranj') || normalized === 'ce') return '4';
    return '0';
};

const resolveIgvPercentage = (rawIgv?: number | null): 0 | 10 | 18 => {
    if (rawIgv === null || rawIgv === undefined || rawIgv <= 0) return 18;
    const normalized = rawIgv < 1 ? roundTo(rawIgv * 100, 2) : rawIgv;
    if (normalized === 10) return 10;
    if (normalized === 0) return 0;
    return 18;
};

const calculateSunatLine = (
    totalConIgv: number,
    cantidad: number,
    igvRate: number,
    tipAfeIgv: '10' | '40'
) => {
    const totalRounded = roundTo(totalConIgv, 2);
    const qty = Math.max(1, cantidad);

    let mtoValorVenta: number;
    let igv: number;

    if (igvRate <= 0 || tipAfeIgv !== '10') {
        mtoValorVenta = totalRounded;
        igv = 0;
    } else {
        const factor = 1 + igvRate / 100;
        mtoValorVenta = roundTo(totalRounded / factor, 2);
        igv = roundTo(totalRounded - mtoValorVenta, 2);
    }

    return {
        mtoValorUnitario: roundTo(mtoValorVenta / qty, 6),
        mtoBaseIgv: mtoValorVenta,
        porcentajeIgv: igvRate,
        igv,
        tipAfeIgv,
        totalImpuestos: igv,
        mtoValorVenta,
        mtoPrecioUnitario: roundTo(totalRounded / qty, 2),
    };
};

const applyProportionalDiscount = (items: RawInvoiceLineItem[], discount: number): number[] => {
    const grossTotal = roundTo(items.reduce((acc, item) => acc + item.totalBruto, 0), 2);
    if (discount <= 0 || grossTotal <= 0) {
        return items.map((item) => roundTo(item.totalBruto, 2));
    }

    const netTotal = Math.max(0, roundTo(grossTotal - discount, 2));
    let accumulated = 0;

    return items.map((item, idx) => {
        if (idx === items.length - 1) {
            return Math.max(0, roundTo(netTotal - accumulated, 2));
        }
        const share = roundTo((item.totalBruto / grossTotal) * netTotal, 2);
        accumulated = roundTo(accumulated + share, 2);
        return share;
    });
};

const extractApiErrorMessage = (payload: unknown, fallback: string): string => {
    if (!payload || typeof payload !== 'object') return fallback;

    const record = payload as Record<string, unknown>;

    if (record.errors && typeof record.errors === 'object') {
        const errorsObj = record.errors as Record<string, unknown>;

        // Si proviene de un rechazo/error estructurado de SUNAT dentro de errors.sunatResponse
        const nestedSunat = errorsObj.sunatResponse;
        if (nestedSunat && typeof nestedSunat === 'object') {
            const sunatRec = nestedSunat as Record<string, unknown>;
            const sunatErr = sunatRec.error as Record<string, unknown> | null | undefined;
            const errCode = sunatErr?.code ?? sunatRec.sunatCode;
            const errMsg =
                (typeof sunatErr?.message === 'string' && sunatErr.message.trim()) ||
                (typeof sunatRec.message === 'string' && sunatRec.message.trim());
            if (errMsg) {
                return errCode ? `SUNAT (${String(errCode)}): ${errMsg}` : errMsg;
            }
        }

        // Errores de validación de Laravel ({ campo: ['mensaje'] })
        for (const value of Object.values(errorsObj)) {
            if (Array.isArray(value) && typeof value[0] === 'string' && value[0].trim()) {
                return value[0].trim();
            }
        }
    }

    if (typeof record.msg === 'string' && record.msg.trim()) {
        return record.msg.trim();
    }
    if (typeof record.message === 'string' && record.message.trim()) {
        return record.message.trim();
    }
    return fallback;
};

const normalizeSunatCode = (rawCode: unknown, fallback = '0'): string => {
    if (rawCode === null || rawCode === undefined) return fallback;
    const trimmed = String(rawCode).trim();
    if (!trimmed) return fallback;
    if (/^\d+$/.test(trimmed)) return trimmed;
    const match = trimmed.match(/(?:^|[.:\s-])(\d{1,4})$/);
    return match ? match[1] : trimmed;
};

const extractNumericSunatCode = (code: string): number | null => {
    const normalized = normalizeSunatCode(code, '');
    if (!normalized || !/^\d+$/.test(normalized)) return null;
    const num = Number(normalized);
    return Number.isFinite(num) ? num : null;
};

const isSunatExceptionCode = (code: string): boolean => {
    const numericCode = extractNumericSunatCode(code);
    if (numericCode !== null && numericCode >= 100 && numericCode <= 1999) {
        return true;
    }
    const upper = code.trim().toUpperCase();
    return (
        upper === 'HTTP' ||
        upper === 'CONNECTION_ERROR' ||
        upper === 'CDR_MISSING' ||
        upper.includes('SERVER') ||
        upper.includes('TIMEOUT') ||
        upper.includes('SOAP')
    );
};

const resolveEstadoSunat = (
    rawEstado: unknown,
    sunatCode: string
): 'ACEPTADO' | 'OBSERVADO' | 'RECHAZADO' | 'EXCEPCION' | 'ERROR' => {
    if (
        rawEstado === 'ACEPTADO' ||
        rawEstado === 'OBSERVADO' ||
        rawEstado === 'RECHAZADO' ||
        rawEstado === 'EXCEPCION' ||
        rawEstado === 'ERROR'
    ) {
        return rawEstado;
    }

    const numericCode = extractNumericSunatCode(sunatCode);
    if (numericCode === 0) return 'ACEPTADO';
    if (numericCode !== null && numericCode >= 4000) return 'OBSERVADO';
    if (numericCode !== null && numericCode >= 2000 && numericCode <= 3999) return 'RECHAZADO';
    if (isSunatExceptionCode(sunatCode)) return 'EXCEPCION';
    return 'ERROR';
};

/**
 * Envía el comprobante electrónico a la API de facturación (POST /api/invoices/send).
 * Soporta el sobre estándar ApiResponse ({ ok, msg, data | errors }) y el formato raíz legacy.
 * Si SUNAT responde con estado EXCEPCION (códigos 0100-1999 o caída/timeout del servicio),
 * retorna ok: true con estadoSunat = 'EXCEPCION' para no bloquear el checkout y permitir reenvío posterior.
 */
const enviarFacturaSunatApi = async (
    payload: SunatInvoicePayload
): Promise<{ ok: true; data: SunatPersistedResult } | { ok: false; msg: string }> => {
    try {
        const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
        const apiUrl = rawApiUrl.replace(/\/+$/, '');

        const response = await fetch(`${apiUrl}/api/invoices/send`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        const responseJson = await response.json().catch(() => null);

        // Extraer contenedor de respuesta SUNAT tanto desde data (éxito) como desde errors (excepción/rechazo)
        const sunatPayloadContainer =
            responseJson?.data && typeof responseJson.data === 'object'
                ? responseJson.data
                : responseJson?.errors && typeof responseJson.errors === 'object' && 'sunatResponse' in responseJson.errors
                    ? responseJson.errors
                    : responseJson;

        const sunatResponse = sunatPayloadContainer?.sunatResponse;

        // Evaluar primero si la respuesta corresponde a una EXCEPCION de SUNAT (0100-1999 o caída de servidor SUNAT)
        // para permitir continuar el checkout y dejar el comprobante pendiente de reenvío.
        if (sunatResponse && typeof sunatResponse === 'object') {
            const rawCode =
                sunatPayloadContainer?.sunatCode ??
                sunatResponse.sunatCode ??
                sunatResponse.error?.code ??
                sunatResponse.cdrResponse?.code;
            const sunatCode = normalizeSunatCode(rawCode, sunatResponse.success ? '0' : 'CONNECTION_ERROR');
            const estadoSunat = resolveEstadoSunat(
                sunatPayloadContainer?.estadoSunat ?? sunatResponse.estadoSunat,
                sunatCode
            );

            if (estadoSunat === 'EXCEPCION' || sunatPayloadContainer?.requiereReenvio === true || sunatResponse.requiereReenvio === true) {
                console.warn(
                    '[checkoutHospedajeAction] Excepción SUNAT (checkout continúa para reenvío posterior):',
                    sunatCode,
                    sunatResponse
                );
                return {
                    ok: true,
                    data: {
                        xml: typeof sunatPayloadContainer?.xml === 'string' ? sunatPayloadContainer.xml : null,
                        hash: typeof sunatPayloadContainer?.hash === 'string' ? sunatPayloadContainer.hash : null,
                        cdr: null,
                        sunatCode,
                        estadoSunat: 'EXCEPCION',
                        tipoOperacion: payload.tipoOperacion,
                        moneda: payload.tipoMoneda,
                    },
                };
            }
        }

        if (!response.ok) {
            if (response.status === 502 || response.status === 503 || response.status === 504) {
                console.warn(
                    '[checkoutHospedajeAction] Servicio SUNAT/API temporalmente no disponible (HTTP ' +
                    response.status +
                    '); checkout continúa en estado EXCEPCION:',
                    responseJson
                );
                return {
                    ok: true,
                    data: {
                        xml: typeof sunatPayloadContainer?.xml === 'string' ? sunatPayloadContainer.xml : null,
                        hash: typeof sunatPayloadContainer?.hash === 'string' ? sunatPayloadContainer.hash : null,
                        cdr: null,
                        sunatCode: `HTTP_${response.status}`,
                        estadoSunat: 'EXCEPCION',
                        tipoOperacion: payload.tipoOperacion,
                        moneda: payload.tipoMoneda,
                    },
                };
            }

            const errorMsg = extractApiErrorMessage(
                responseJson,
                `Error al generar la facturación electrónica (HTTP ${response.status})`
            );
            console.error('[checkoutHospedajeAction] Error HTTP en /api/invoices/send:', response.status, responseJson);
            return { ok: false, msg: errorMsg };
        }

        if (responseJson && typeof responseJson.ok === 'boolean' && !responseJson.ok) {
            const errorMsg = extractApiErrorMessage(
                responseJson,
                'SUNAT rechazó el comprobante electrónico'
            );
            console.error('[checkoutHospedajeAction] Respuesta ok=false de /api/invoices/send:', responseJson);
            return { ok: false, msg: errorMsg };
        }

        if (!sunatResponse || typeof sunatResponse.success !== 'boolean') {
            return {
                ok: false,
                msg: 'La API de facturación devolvió una respuesta inválida',
            };
        }

        if (!sunatResponse.success) {
            const errCode = normalizeSunatCode(
                sunatResponse.error?.code ?? sunatResponse.sunatCode,
                'SUNAT'
            );
            const errMsg =
                sunatResponse.error?.message ??
                sunatResponse.message ??
                'SUNAT rechazó el comprobante electrónico';
            console.error('[checkoutHospedajeAction] Rechazo SUNAT:', sunatResponse);
            return {
                ok: false,
                msg: `SUNAT rechazó el comprobante (${errCode}): ${errMsg}`,
            };
        }

        const rawCode =
            sunatPayloadContainer?.sunatCode ??
            sunatResponse.sunatCode ??
            sunatResponse.cdrResponse?.code;
        const sunatCode = normalizeSunatCode(rawCode, '0');

        const estadoSunat = resolveEstadoSunat(
            sunatPayloadContainer?.estadoSunat ?? sunatResponse.estadoSunat,
            sunatCode
        );

        if (estadoSunat !== 'ACEPTADO' && estadoSunat !== 'OBSERVADO') {
            const errMsg =
                sunatResponse.error?.message ??
                sunatResponse.cdrResponse?.description ??
                sunatResponse.message ??
                'SUNAT rechazó el comprobante electrónico';
            console.error('[checkoutHospedajeAction] Estado SUNAT no aceptado:', estadoSunat, sunatResponse);
            return {
                ok: false,
                msg: `SUNAT (${sunatCode}): ${errMsg}`,
            };
        }

        const cdrZip = sunatPayloadContainer?.cdrZip ?? sunatResponse.cdrZip;

        return {
            ok: true,
            data: {
                xml: typeof sunatPayloadContainer?.xml === 'string' ? sunatPayloadContainer.xml : null,
                hash: typeof sunatPayloadContainer?.hash === 'string' ? sunatPayloadContainer.hash : null,
                cdr: typeof cdrZip === 'string' ? cdrZip : null,
                sunatCode,
                estadoSunat,
                tipoOperacion: payload.tipoOperacion,
                moneda: payload.tipoMoneda,
            },
        };
    } catch (error) {
        console.warn(
            '[checkoutHospedajeAction] Sin conexión con API de facturación/SUNAT; checkout continúa en estado EXCEPCION:',
            error
        );
        return {
            ok: true,
            data: {
                xml: null,
                hash: null,
                cdr: null,
                sunatCode: 'CONNECTION_ERROR',
                estadoSunat: 'EXCEPCION',
                tipoOperacion: payload.tipoOperacion,
                moneda: payload.tipoMoneda,
            },
        };
    }
};

export const checkoutHospedajeAction = actionClient
    .inputSchema(checkoutSchema)
    .action(async ({ parsedInput: { extras, monto, metodoPagoId, nombreCompleto, numeroDocumento, telefono, tipoDocumentoId, direccion, discount = 0, roomId, isRoom, tipoComprobanteId } }) => {
        try {
            if (monto < 0 || discount > monto) return { ok: false, msg: 'Data invalida' };
            const session = await auth();
            if (!session) return { ok: false, msg: 'No puede realizar esta operación' };
            const userId = session.user.id;
            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, msg: 'No hay ninguna caja abierta' };
            // verificar si la habitacion existe
            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, roomId!),
                with: {
                    tipoHabitacion: true,
                },
            });

            if (!habitacionExiste) return { ok: false, msg: 'La habitacion no existe' };

            const metodoPagoExiste = await db.query.tipoPago.findFirst({
                where: (tipoPago, { eq }) => eq(tipoPago.id, metodoPagoId)
            });
            if (!metodoPagoExiste) return { ok: false, msg: 'El metodo de pago no existe' };

            const isFaltaPagar = metodoPagoExiste.nombre.trim().toLowerCase() === 'falta pagar';

            let tipoComprobanteExiste = null;
            let tipoDocumentoExiste = null;

            if (!isFaltaPagar) {
                if (!tipoComprobanteId) {
                    return { ok: false, msg: 'El tipo de comprobante de pago es requerido' };
                }
                tipoComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                    where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.id, Number(tipoComprobanteId))
                });
                if (!tipoComprobanteExiste) return { ok: false, msg: 'El tipo de comprobante de pago no existe' };

                if (tipoDocumentoId) {
                    tipoDocumentoExiste = await db.query.tipoDocumento.findFirst({
                        where: (tipoDocumento, { eq }) => eq(tipoDocumento.id, tipoDocumentoId)
                    });
                    if (!tipoDocumentoExiste) return { ok: false, msg: 'El tipo de documento no existe' };
                }
            }

            // verificar si hay una reserva para el dia de hoy
            const startOfToday = new Date();
            startOfToday.setHours(0, 0, 0, 0);

            const endOfToday = new Date();
            endOfToday.setHours(23, 59, 59, 999);

            const adelantosHabitacion = await db.query.adelantoHabitacion.findMany({
                where: (adelantoHabitacion, { eq, and }) => and(eq(adelantoHabitacion.roomId, roomId as string), eq(adelantoHabitacion.activo, true)),
            });

            const hospedajes = await db.query.estadia.findMany({
                where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, roomId as string), eq(estadia.checkOut, false)),
                with: {
                    huespedes: true,
                },
            });

            const currentEstadia = hospedajes[0];
            const totalAHabitacion = currentEstadia?.pago || 0;

            await db.query.reserva.findMany({
                where: (reserva, { ne, and, eq }) => and(ne(reserva.estado, 'cancelado'), ne(reserva.estado, 'tomado'), eq(reserva.habitacionId, roomId as string), and(eq(reserva.fechaEntrada, startOfToday), eq(reserva.fechaEntrada, endOfToday))),
            });

            const adicionalesRoom = await db.query.adicional.findMany({
                where: (adicional, { eq, and }) => and(eq(adicional.habitacionId, roomId as string), eq(adicional.isActive, true)),
            });

            // Validar y recopilar todos los adicionales y recojos seleccionados según extra.isRecojo antes de emitir comprobante o mutar la BD
            const adicionalesSeleccionados = [];
            const recojosSeleccionados = [];
            let totalExtras = 0;

            if (extras.length > 0) {
                for await (const extra of extras) {
                    if (!extra?.id) continue;

                    if (extra.isRecojo) {
                        const rec = await db.query.recojo.findFirst({
                            where: (recojoTable, { eq }) => eq(recojoTable.id, extra.id),
                        });
                        if (!rec) return { ok: false, msg: 'El servicio de recojo/traslado no existe' };
                        recojosSeleccionados.push(rec);
                        totalExtras += Number(rec.precio || 0);
                    } else {
                        const ext = await db.query.adicional.findFirst({
                            where: (adicional, { eq }) => eq(adicional.id, extra.id),
                            with: {
                                venta: {
                                    columns: {
                                        id: true,
                                    },
                                },
                                producto: {
                                    columns: {
                                        nombre: true,
                                    },
                                },
                            },
                        });
                        if (!ext) return { ok: false, msg: 'Un adicional no existe' };
                        adicionalesSeleccionados.push(ext);
                        totalExtras += Number(ext.total ?? (ext.precio * ext.cantidad));
                    }
                }
            }

            // =========================================================================
            // FACTURACIÓN ELECTRÓNICA SUNAT (POST /api/invoices/send)
            // =========================================================================
            let sunatResult: SunatPersistedResult | null = null;

            if (!isFaltaPagar && tipoComprobanteExiste) {
                const sunatTipoDoc = mapTipoComprobanteToSunat(
                    tipoComprobanteExiste.serie,
                    tipoComprobanteExiste.nombre
                );

                // Solo se envía a SUNAT si es Factura ("01") o Boleta ("03"); Tickets (ej. T001) son solo locales.
                if (sunatTipoDoc) {
                    const empresaActiva =
                        (await db.query.empresa.findFirst({
                            where: (empresa, { eq }) => eq(empresa.isActive, true),
                        })) ?? (await db.query.empresa.findFirst());

                    const clientTipoDoc = mapTipoDocumentoToSunat(tipoDocumentoExiste?.nombre);
                    const clientNumDoc = numeroDocumento.trim();
                    const clientRznSocial = nombreCompleto.trim().slice(0, 100);

                    const entrada = currentEstadia ? new Date(currentEstadia.fechaEntrada) : new Date();
                    const salida = currentEstadia ? new Date(currentEstadia.fechaSalida) : new Date();
                    const noches = currentEstadia ? getNightsBetweenDates(entrada, salida) : 1;
                    const huespedPrincipal = currentEstadia?.huespedes?.[0];

                    const paisPasaporteIso = (huespedPrincipal?.pais ?? '').trim().toUpperCase();
                    const paisResidenciaIso = (huespedPrincipal?.paisResidencia ?? '').trim().toUpperCase();
                    const fechaIngresoPais = huespedPrincipal?.fechaIngresoPais
                        ? new Date(huespedPrincipal.fechaIngresoPais)
                        : null;

                    const esExportacionHospedaje =
                        sunatTipoDoc === '01' &&
                        (clientTipoDoc === '7' || clientTipoDoc === '0') &&
                        Boolean(isRoom && currentEstadia) &&
                        /^[A-Z]{2}$/.test(paisPasaporteIso) &&
                        /^[A-Z]{2}$/.test(paisResidenciaIso) &&
                        paisResidenciaIso !== 'PE' &&
                        fechaIngresoPais !== null &&
                        fechaIngresoPais <= entrada &&
                        noches >= 1 &&
                        noches <= 60;

                    const tipoOperacion: SunatTipoOperacion = esExportacionHospedaje ? '0202' : '0101';
                    const tipAfeIgv: '10' | '40' = esExportacionHospedaje ? '40' : '10';
                    const porcentajeIgv = esExportacionHospedaje ? 0 : resolveIgvPercentage(empresaActiva?.igv);

                    const rawItems: RawInvoiceLineItem[] = [];

                    if (isRoom && currentEstadia && totalAHabitacion > 0) {
                        const tipoHabNombre =
                            habitacionExiste.tipoHabitacion?.nombre ||
                            habitacionExiste.nombre ||
                            'Habitación';
                        const roomDesc = `Alquiler de ${tipoHabNombre} N° ${habitacionExiste.numero} (${noches} ${noches === 1 ? 'noche' : 'noches'}: ${formatDateDMY(entrada)} al ${formatDateDMY(salida)})`;

                        rawItems.push({
                            codProducto: `HAB-${habitacionExiste.numero}`,
                            unidad: 'ZZ',
                            cantidad: noches,
                            descripcion: roomDesc.slice(0, 250),
                            totalBruto: totalAHabitacion,
                            isRoomItem: true,
                        });
                    }

                    for (const ext of adicionalesSeleccionados) {
                        const cantidad = Math.max(1, Number(ext.cantidad) || 1);
                        const totalItem = Number(ext.total ?? (ext.precio * cantidad));
                        if (totalItem <= 0) continue;

                        const baseDesc = (ext.producto?.nombre || ext.observacion || 'Consumo adicional').trim();
                        const descripcion = (baseDesc.length >= 3 ? baseDesc : `Consumo ${baseDesc}`).slice(0, 250);

                        rawItems.push({
                            codProducto: `ADD-${ext.id.slice(0, 8)}`,
                            unidad: 'NIU',
                            cantidad,
                            descripcion,
                            totalBruto: totalItem,
                            isRoomItem: false,
                            fechaConsumo: ext.createdAt,
                        });
                    }

                    for (const rec of recojosSeleccionados) {
                        const totalItem = Number(rec.precio || 0);
                        if (totalItem <= 0) continue;

                        const descripcion = rec.esSoloTraslado
                            ? 'Servicio de traslado'
                            : rec.traslado
                                ? 'Servicio de recojo y traslado'
                                : 'Servicio de recojo';

                        rawItems.push({
                            codProducto: `REC-${rec.id.slice(0, 8)}`,
                            unidad: 'ZZ',
                            cantidad: 1,
                            descripcion,
                            totalBruto: totalItem,
                            isRoomItem: false,
                            fechaConsumo: rec.createdAt,
                        });
                    }

                    if (rawItems.length === 0 && monto > 0) {
                        rawItems.push({
                            codProducto: `HAB-${habitacionExiste.numero}`,
                            unidad: 'ZZ',
                            cantidad: 1,
                            descripcion: `Servicio de hospedaje - Habitación N° ${habitacionExiste.numero}`,
                            totalBruto: monto,
                            isRoomItem: true,
                        });
                    }

                    if (rawItems.length === 0) {
                        return { ok: false, msg: 'No existen ítems facturables para enviar a SUNAT' };
                    }

                    const netTotals = applyProportionalDiscount(rawItems, discount);
                    const totalNetoFactura = roundTo(netTotals.reduce((acc, v) => acc + v, 0), 2);

                    const baseExportAttributes: SunatDetailAttribute[] = esExportacionHospedaje && fechaIngresoPais
                        ? [
                            { code: '4000', name: 'Pais de emision del pasaporte', value: paisPasaporteIso },
                            { code: '4001', name: 'Pais de residencia del sujeto no domiciliado', value: paisResidenciaIso },
                            { code: '4002', name: 'Fecha de ingreso al pais', value: formatDateYMD(fechaIngresoPais) },
                            { code: '4003', name: 'Fecha de ingreso al establecimiento', value: formatDateYMD(entrada) },
                            { code: '4004', name: 'Fecha de salida del establecimiento', value: formatDateYMD(salida) },
                            { code: '4005', name: 'Numero de dias de permanencia', value: String(noches) },
                        ]
                        : [];

                    const details: SunatInvoiceDetail[] = rawItems.map((item, idx) => {
                        const line = calculateSunatLine(
                            netTotals[idx],
                            item.cantidad,
                            porcentajeIgv,
                            tipAfeIgv
                        );

                        const detail: SunatInvoiceDetail = {
                            codProducto: item.codProducto,
                            unidad: item.unidad,
                            cantidad: item.cantidad,
                            descripcion: item.descripcion,
                            ...line,
                        };

                        if (esExportacionHospedaje) {
                            detail.codProdSunat = DEFAULT_COD_PROD_SUNAT_HOSPEDAJE;
                            detail.atributos = item.isRoomItem
                                ? baseExportAttributes
                                : [
                                    ...baseExportAttributes,
                                    {
                                        code: '4006',
                                        name: 'Fecha de consumo',
                                        value: formatDateYMD(item.fechaConsumo ? new Date(item.fechaConsumo) : entrada),
                                    },
                                ];
                        }

                        return detail;
                    });

                    const expectedPrefix = sunatTipoDoc === '01' ? 'F' : 'B';
                    const dbSerie = tipoComprobanteExiste.serie.trim().toUpperCase();
                    const serie = /^[FB][A-Z0-9]{3}$/.test(dbSerie) && dbSerie.startsWith(expectedPrefix)
                        ? dbSerie
                        : sunatTipoDoc === '01'
                            ? 'F001'
                            : 'B001';

                    const nextCorrelative = tipoComprobanteExiste.correlative + 1;
                    const isCredito = /credito|crédito/i.test(metodoPagoExiste.nombre);

                    const formaPago: SunatFormaPago = isCredito && totalNetoFactura > 0
                        ? {
                            tipo: 'Credito',
                            monto: totalNetoFactura,
                            cuotas: [
                                {
                                    monto: totalNetoFactura,
                                    fechaPago: formatDateYMD(currentEstadia ? salida : new Date()),
                                },
                            ],
                        }
                        : { tipo: 'Contado' };

                    const invoicePayload: SunatInvoicePayload = {
                        ublVersion: '2.1',
                        tipoOperacion,
                        tipoDoc: sunatTipoDoc,
                        serie,
                        correlativo: String(nextCorrelative),
                        fechaEmision: formatLimaIsoDate(new Date()),
                        tipoMoneda: 'PEN',
                        formaPago,
                        cliente: {
                            tipoDoc: clientTipoDoc,
                            numDoc: clientNumDoc,
                            rznSocial: clientRznSocial,
                        },
                        details,
                    };

                    const sunatApiRes = await enviarFacturaSunatApi(invoicePayload);
                    // console.log('sunatApiRes', sunatApiRes);

                    if (!sunatApiRes.ok) {
                        return { ok: false, msg: sunatApiRes.msg };
                    }
                    sunatResult = sunatApiRes.data;
                }
            }
            // =========================================================================

            if (isRoom) {
                if (hospedajes.length > 0) {
                    for await (const hosp of hospedajes) {
                        await db.update(estadia).set({
                            checkOut: true,
                            estadoPago: isFaltaPagar ? 'pendiente' : 'pagado',
                            modifiedByUserId: userId,
                        }).where(eq(estadia.id, hosp.id));
                    }
                    for await (const adelanto of adelantosHabitacion) {
                        await db.update(adelantoHabitacion).set({
                            activo: false,
                        }).where(eq(adelantoHabitacion.id, adelanto.id));
                    }

                    if (adicionalesRoom.length === 0 || adicionalesSeleccionados.length >= adicionalesRoom.length) {
                        // cambiar el estado dela habitación
                        await db.update(habitacion).set({
                            estado: 'libre',
                        }).where(eq(habitacion.id, roomId as string));
                    }
                }
            }

            if (adicionalesSeleccionados.length > 0) {
                for await (const ext of adicionalesSeleccionados) {
                    // actualizar el tipo de pago de los extras
                    await db.update(venta).set({
                        tipoDePagoId: metodoPagoExiste.id,
                        ...(isFaltaPagar ? {} : { isTemporal: false }),
                    }).where(eq(venta.id, ext.venta.id));
                }

                if (totalAHabitacion === 0 && adicionalesSeleccionados.length >= adicionalesRoom.length) {
                    await db.update(habitacion).set({
                        estado: 'limpieza',
                    }).where(eq(habitacion.id, roomId as string));
                }
            }

            let comprobanteId: number | null = null;

            if (!isFaltaPagar && tipoComprobanteExiste) {
                tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;

                await db.update(tipoComprobantePago).set({
                    correlative: tipoComprobanteExiste.correlative,
                }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

                const newNumero = String(tipoComprobanteExiste.correlative).padStart(8, '0');

                const totalHospedaje = isRoom ? totalAHabitacion : 0;
                const totalMontoComprobante = totalExtras + totalHospedaje;

                const nuevoComprobante = await db.insert(comprobantePago).values({
                    numero: newNumero,
                    monto: totalMontoComprobante,
                    estado: true,
                    createdAt: new Date(),
                    updateAt: new Date(),
                    createdByUserId: userId,
                    tipoComprobantePagoId: tipoComprobanteExiste.id,
                    ...(direccion && { direccion }),
                    ...(telefono && { telefono }),
                    ...(numeroDocumento && { numeroDocumento }),
                    ...(nombreCompleto && { nombre: nombreCompleto }),
                    ...(tipoDocumentoExiste && { tipoDocumentoId: tipoDocumentoExiste.id }),
                    ...(sunatResult && {
                        hash: sunatResult.hash,
                        xml: sunatResult.xml,
                        cdr: sunatResult.cdr,
                        sunatCode: sunatResult.sunatCode,
                        estadoSunat: sunatResult.estadoSunat,
                        tipoOperacion: sunatResult.tipoOperacion,
                        moneda: sunatResult.moneda,
                    }),
                }).returning();

                comprobanteId = nuevoComprobante[0].id;

                if (isRoom && hospedajes.length > 0) {
                    for await (const hosp of hospedajes) {
                        await db.update(estadia).set({
                            comprobantePagoId: comprobanteId,
                        }).where(eq(estadia.id, hosp.id));
                    }
                }

                const habitacionAlquilerId = await db.insert(habitacionAlquiler).values({
                    comprobantePagoId: nuevoComprobante[0].id,
                    createdAt: new Date(),
                    updateAt: new Date(),
                    createdByUserId: userId,
                    descuento: discount ?? 0,
                    habitacionId: habitacionExiste.id,
                    recivio: monto - discount,
                    tipoPagoId: metodoPagoExiste.id,
                    total: totalMontoComprobante,
                    cajaId: cajaExiste.id,
                }).returning();

                // cambiar el estado de los adicionales y agregar el id del habitacionAlquiler
                for await (const ext of adicionalesSeleccionados) {
                    await db.update(adicional).set({
                        habitacionAlquilerId: habitacionAlquilerId[0].id,
                        isActive: false,
                        isPaid: true,
                        estadiaId: null,
                    }).where(eq(adicional.id, ext.id));
                }

                // actualizar los servicios de recojo/traslado como pagados
                for await (const rec of recojosSeleccionados) {
                    await db.update(recojo).set({
                        isPaid: true,
                        isActive: false,
                        tipoPagoRecojoId: metodoPagoExiste.id,
                        cajaId: cajaExiste.id,
                        comprobantePagoId: comprobanteId,
                    }).where(eq(recojo.id, rec.id));
                }
            } else {
                // Cuando el método de pago es "Falta pagar", NO se genera ningún tipo de comprobante.
                // Se actualizan los adicionales marcándolos como pendientes de pago y asignando el estadiaId correspondiente.
                for await (const ext of adicionalesSeleccionados) {
                    await db.update(adicional).set({
                        isActive: false,
                        isPaid: false,
                        estadiaId: currentEstadia?.id || null,
                    }).where(eq(adicional.id, ext.id));
                }

                // Cuando el método de pago es "Falta pagar", el recojo mantiene isPaid en false
                for await (const rec of recojosSeleccionados) {
                    await db.update(recojo).set({
                        isPaid: false,
                        isActive: false,
                        tipoPagoRecojoId: metodoPagoExiste.id,
                        ...(currentEstadia?.id ? { estanciaId: currentEstadia.id } : {}),
                    }).where(eq(recojo.id, rec.id));
                }
            }

            revalidatePath('/dashboard/reservas');
            revalidatePath('/dashboard/recepcion');
            revalidatePath('/dashboard/recepcion/ocupado', 'page');
            revalidatePath('/dashboard/porcobrar');

            const checkoutMsg = !sunatResult
                ? 'El checkout se realizó correctamente'
                : sunatResult.estadoSunat === 'EXCEPCION'
                    ? `El checkout se realizó correctamente. SUNAT no respondió (${sunatResult.sunatCode}); el comprobante quedó pendiente de envío.`
                    : sunatResult.estadoSunat === 'OBSERVADO'
                        ? 'El checkout se realizó correctamente (comprobante aceptado por SUNAT con observaciones).'
                        : 'El checkout y la facturación electrónica se realizaron correctamente';

            return {
                ok: true,
                msg: checkoutMsg,
                ...(comprobanteId ? { comprobanteId } : {}),
                ...(sunatResult
                    ? {
                        sunat: {
                            hash: sunatResult.hash,
                            sunatCode: sunatResult.sunatCode,
                            estadoSunat: sunatResult.estadoSunat,
                        },
                    }
                    : {}),
            };
        } catch (e) {
            console.error('Error en checkout hospedaje:', e);
            return { ok: false, msg: 'El checkout del hospedaje falló' };
        }
    });
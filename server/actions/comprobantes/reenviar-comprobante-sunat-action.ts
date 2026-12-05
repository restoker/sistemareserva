'use server';

import db from '@/server';
import { auth } from '@/server/auth';
import { comprobantePago } from '@/server/schema';
import { actionClient } from '@/types/safe-action';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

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
    tipAfeIgv: '10' | '40';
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
    const s = new Date(start);
    const e = new Date(end);
    s.setHours(0, 0, 0, 0);
    e.setHours(0, 0, 0, 0);
    return Math.max(1, Math.round((e.getTime() - s.getTime()) / ONE_DAY_MS));
};

const mapTipoComprobanteToSunat = (
    serie?: string | null,
    nombre?: string | null
): SunatTipoDoc | null => {
    const serieNorm = (serie ?? '').trim().toUpperCase();
    const nombreNorm = (nombre ?? '').trim().toLowerCase();

    if (serieNorm.startsWith('F') || nombreNorm.includes('factura')) return '01';
    if (serieNorm.startsWith('B') || nombreNorm.includes('boleta')) return '03';
    return null;
};

const mapTipoDocumentoToSunat = (
    nombre?: string | null,
    numDoc?: string | null
): SunatClientTipoDoc => {
    const normalized = (nombre ?? '').trim().toLowerCase();

    if (normalized === 'dni' || normalized.includes('nacional')) return '1';
    if (normalized === 'ruc') return '6';
    if (normalized.includes('pasaporte') || normalized.includes('passport')) return '7';
    if (normalized.includes('extrang') || normalized.includes('extranj') || normalized === 'ce') return '4';

    const cleanNum = (numDoc ?? '').trim();
    if (/^\d{11}$/.test(cleanNum)) return '6';
    if (/^\d{8}$/.test(cleanNum)) return '1';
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
    totalBruto: number,
    cantidad: number,
    porcentajeIgv: 0 | 10 | 18,
    tipAfeIgv: '10' | '40'
) => {
    const qty = Math.max(1, Number(cantidad) || 1);
    const totalRounded = roundTo(Math.max(0, totalBruto), 2);

    if (tipAfeIgv === '40' || porcentajeIgv === 0) {
        const valorUnitario = roundTo(totalRounded / qty, 6);
        return {
            mtoValorUnitario: valorUnitario,
            mtoBaseIgv: totalRounded,
            porcentajeIgv: 0,
            igv: 0,
            tipAfeIgv,
            totalImpuestos: 0,
            mtoValorVenta: totalRounded,
            mtoPrecioUnitario: roundTo(totalRounded / qty, 2),
        };
    }

    const factor = 1 + porcentajeIgv / 100;
    const mtoValorVenta = roundTo(totalRounded / factor, 2);
    const igv = roundTo(totalRounded - mtoValorVenta, 2);
    const mtoValorUnitario = roundTo(mtoValorVenta / qty, 6);

    return {
        mtoValorUnitario,
        mtoBaseIgv: mtoValorVenta,
        porcentajeIgv,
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

const extractApiErrorMessage = (payload: unknown, fallback: string): string => {
    if (!payload || typeof payload !== 'object') return fallback;

    const record = payload as Record<string, unknown>;
    if (record.errors && typeof record.errors === 'object') {
        const errorsObj = record.errors as Record<string, unknown>;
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

        for (const value of Object.values(errorsObj)) {
            if (Array.isArray(value) && typeof value[0] === 'string' && value[0].trim()) {
                return value[0].trim();
            }
        }
    }

    if (typeof record.msg === 'string' && record.msg.trim()) return record.msg.trim();
    if (typeof record.message === 'string' && record.message.trim()) return record.message.trim();
    return fallback;
};

const reenviarComprobanteSchema = z.object({
    comprobanteId: z.number().int().positive(),
});

export const reenviarComprobanteSunatAction = actionClient
    .inputSchema(reenviarComprobanteSchema)
    .action(async ({ parsedInput: { comprobanteId } }) => {
        try {
            const session = await auth();
            if (!session) {
                return { ok: false, msg: 'No tiene autorización para realizar esta operación' };
            }

            const comprobante = await db.query.comprobantePago.findFirst({
                where: (c, { eq }) => eq(c.id, comprobanteId),
                with: {
                    tipoComprobantePago: true,
                },
            });

            if (!comprobante) {
                return { ok: false, msg: 'El comprobante solicitado no existe' };
            }

            if (comprobante.estado === false) {
                return { ok: false, msg: 'No se puede reenviar un comprobante anulado' };
            }

            const sunatTipoDoc = mapTipoComprobanteToSunat(
                comprobante.tipoComprobantePago?.serie,
                comprobante.tipoComprobantePago?.nombre
            );

            if (!sunatTipoDoc) {
                return {
                    ok: false,
                    msg: 'Solo se pueden reenviar Boletas o Facturas electrónicas a SUNAT',
                };
            }

            const estadoActual = (comprobante.estadoSunat ?? '').trim().toUpperCase();
            if (estadoActual !== 'EXCEPCION') {
                return {
                    ok: false,
                    msg: `Este comprobante tiene estado "${estadoActual || 'SIN ENVIO'}" y no requiere reenvío por excepción`,
                };
            }

            const [
                empresaActiva,
                tipoDocumentoExiste,
                alquiler,
                estadias,
                recojosDirectos,
                ventaAsociada,
                reservasAsociadas,
            ] = await Promise.all([
                db.query.empresa
                    .findFirst({ where: (e, { eq }) => eq(e.isActive, true) })
                    .then((emp) => emp ?? db.query.empresa.findFirst()),
                comprobante.tipoDocumentoId
                    ? db.query.tipoDocumento.findFirst({
                          where: (td, { eq }) => eq(td.id, comprobante.tipoDocumentoId!),
                      })
                    : Promise.resolve(null),
                db.query.habitacionAlquiler.findFirst({
                    where: (ha, { eq }) => eq(ha.comprobantePagoId, comprobanteId),
                    with: {
                        tipoPago: true,
                    },
                }),
                db.query.estadia.findMany({
                    where: (est, { eq }) => eq(est.comprobantePagoId, comprobanteId),
                    with: {
                        habitacion: {
                            with: {
                                tipoHabitacion: true,
                            },
                        },
                        huespedes: true,
                    },
                }),
                db.query.recojo.findMany({
                    where: (rc, { eq }) => eq(rc.comprobantePagoId, comprobanteId),
                }),
                db.query.venta.findFirst({
                    where: (v, { eq }) => eq(v.comprobantePagoId, comprobanteId),
                    with: {
                        productoVenta: {
                            with: { producto: true },
                        },
                        adicional: {
                            with: { producto: true },
                        },
                        tipoDePago: true,
                    },
                }),
                db.query.reserva.findMany({
                    where: (r, { eq }) => eq(r.comprobantePagoId, comprobanteId),
                    with: {
                        habitacion: true,
                        clienteReservante: true,
                        tipoPago: true,
                        recojo: true,
                    },
                }),
            ]);

            const alquilerAdicionales = alquiler
                ? await db.query.adicional.findMany({
                      where: (ad, { eq }) => eq(ad.habitacionAlquilerId, alquiler.id),
                      with: { producto: true },
                  })
                : [];

            const currentEstadia = estadias[0] ?? null;
            const huespedPrincipal = currentEstadia?.huespedes?.[0] ?? null;
            const reservaPrincipal = reservasAsociadas[0] ?? null;

            const clientNumDoc = (
                comprobante.numeroDocumento ||
                ventaAsociada?.numeroDocument ||
                huespedPrincipal?.numeroDocumento ||
                reservaPrincipal?.clienteReservante?.numeroDocumento ||
                ''
            ).trim();

            const clientRznSocial = (
                comprobante.nombre ||
                ventaAsociada?.cliente ||
                huespedPrincipal?.nombreCompleto ||
                reservaPrincipal?.clienteReservante?.nombreCompleto ||
                'CLIENTE VARIOS'
            )
                .trim()
                .slice(0, 100);

            const clientTipoDoc = mapTipoDocumentoToSunat(
                tipoDocumentoExiste?.nombre,
                clientNumDoc
            );

            if (sunatTipoDoc === '01' && clientTipoDoc === '6' && !/^\d{11}$/.test(clientNumDoc)) {
                return {
                    ok: false,
                    msg: 'El comprobante no tiene un RUC válido de 11 dígitos para reenviar la Factura',
                };
            }

            if (!clientNumDoc) {
                return {
                    ok: false,
                    msg: 'El comprobante no tiene número de documento del cliente para enviar a SUNAT',
                };
            }

            const entrada = currentEstadia ? new Date(currentEstadia.fechaEntrada) : new Date(comprobante.createdAt);
            const salida = currentEstadia ? new Date(currentEstadia.fechaSalida) : new Date(comprobante.createdAt);
            const noches = currentEstadia ? getNightsBetweenDates(entrada, salida) : 1;

            const paisPasaporteIso = (huespedPrincipal?.pais ?? '').trim().toUpperCase();
            const paisResidenciaIso = (huespedPrincipal?.paisResidencia ?? '').trim().toUpperCase();
            const fechaIngresoPais = huespedPrincipal?.fechaIngresoPais
                ? new Date(huespedPrincipal.fechaIngresoPais)
                : null;

            const esExportacionHospedaje =
                (comprobante.tipoOperacion === '0202' ||
                    (sunatTipoDoc === '01' && (clientTipoDoc === '7' || clientTipoDoc === '0'))) &&
                Boolean(currentEstadia) &&
                /^[A-Z]{2}$/.test(paisPasaporteIso) &&
                /^[A-Z]{2}$/.test(paisResidenciaIso) &&
                paisResidenciaIso !== 'PE' &&
                fechaIngresoPais !== null &&
                fechaIngresoPais <= entrada &&
                noches >= 1 &&
                noches <= 60;

            const tipoOperacion: SunatTipoOperacion = esExportacionHospedaje ? '0202' : '0101';
            const tipAfeIgv: '10' | '40' = esExportacionHospedaje ? '40' : '10';
            const porcentajeIgv = esExportacionHospedaje
                ? 0
                : resolveIgvPercentage(empresaActiva?.igv);

            const rawItems: RawInvoiceLineItem[] = [];

            for (const est of estadias) {
                const totalHab = Number(est.pago || 0);
                if (totalHab <= 0) continue;
                const estEntrada = new Date(est.fechaEntrada);
                const estSalida = new Date(est.fechaSalida);
                const estNoches = getNightsBetweenDates(estEntrada, estSalida);
                const tipoHabNombre =
                    est.habitacion?.tipoHabitacion?.nombre ||
                    est.habitacion?.nombre ||
                    'Habitación';
                const habNumero = est.habitacion?.numero ?? '';
                const roomDesc = `Alquiler de ${tipoHabNombre} N° ${habNumero} (${estNoches} ${estNoches === 1 ? 'noche' : 'noches'}: ${formatDateDMY(estEntrada)} al ${formatDateDMY(estSalida)})`;

                rawItems.push({
                    codProducto: `HAB-${habNumero || est.id.slice(0, 6)}`,
                    unidad: 'ZZ',
                    cantidad: estNoches,
                    descripcion: roomDesc.slice(0, 250),
                    totalBruto: totalHab,
                    isRoomItem: true,
                });
            }

            for (const ad of alquilerAdicionales) {
                const cantidad = Math.max(1, Number(ad.cantidad) || 1);
                const totalItem = Number(ad.total ?? ad.precio * cantidad);
                if (totalItem <= 0) continue;

                const baseDesc = (ad.producto?.nombre || ad.observacion || 'Consumo adicional').trim();
                const descripcion = (baseDesc.length >= 3 ? baseDesc : `Consumo ${baseDesc}`).slice(0, 250);

                rawItems.push({
                    codProducto: `ADD-${ad.id.slice(0, 8)}`,
                    unidad: 'NIU',
                    cantidad,
                    descripcion,
                    totalBruto: totalItem,
                    isRoomItem: false,
                    fechaConsumo: ad.createdAt,
                });
            }

            for (const rec of recojosDirectos) {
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

            if (rawItems.length === 0 && ventaAsociada) {
                const prods =
                    ventaAsociada.productoVenta.length > 0
                        ? ventaAsociada.productoVenta
                        : ventaAsociada.adicional;
                for (const p of prods) {
                    const cantidad = Math.max(1, Number(p.cantidad) || 1);
                    const totalItem = Number(p.precio || 0) * cantidad;
                    if (totalItem <= 0) continue;
                    const baseDesc = (p.producto?.nombre || 'Producto').trim();
                    rawItems.push({
                        codProducto: `VTA-${ventaAsociada.id}`,
                        unidad: 'NIU',
                        cantidad,
                        descripcion: (baseDesc.length >= 3 ? baseDesc : `Producto ${baseDesc}`).slice(0, 250),
                        totalBruto: totalItem,
                        isRoomItem: false,
                        fechaConsumo: ventaAsociada.createdAt,
                    });
                }
            }

            if (rawItems.length === 0 && Number(comprobante.monto || 0) > 0) {
                rawItems.push({
                    codProducto: `COMP-${comprobante.id}`,
                    unidad: 'ZZ',
                    cantidad: 1,
                    descripcion: 'Servicio de hospedaje y/o consumos',
                    totalBruto: Number(comprobante.monto),
                    isRoomItem: true,
                });
            }

            if (rawItems.length === 0) {
                return {
                    ok: false,
                    msg: 'No existen conceptos facturables en este comprobante para reenviar a SUNAT',
                };
            }

            const discount = Number(alquiler?.descuento ?? 0);
            const netTotals = applyProportionalDiscount(rawItems, discount);
            const totalNetoFactura = roundTo(
                netTotals.reduce((acc, v) => acc + v, 0),
                2
            );

            const baseExportAttributes: SunatDetailAttribute[] =
                esExportacionHospedaje && fechaIngresoPais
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
                                  value: formatDateYMD(
                                      item.fechaConsumo ? new Date(item.fechaConsumo) : entrada
                                  ),
                              },
                          ];
                }

                return detail;
            });

            const expectedPrefix = sunatTipoDoc === '01' ? 'F' : 'B';
            const dbSerie = (comprobante.tipoComprobantePago?.serie ?? '').trim().toUpperCase();
            const serie =
                /^[FB][A-Z0-9]{3}$/.test(dbSerie) && dbSerie.startsWith(expectedPrefix)
                    ? dbSerie
                    : sunatTipoDoc === '01'
                      ? 'F001'
                      : 'B001';

            const parsedCorrelativo = parseInt(comprobante.numero, 10);
            const correlativo =
                !Number.isNaN(parsedCorrelativo) && parsedCorrelativo > 0
                    ? String(parsedCorrelativo)
                    : comprobante.numero.trim();

            const metodoPagoNombre =
                alquiler?.tipoPago?.nombre ||
                ventaAsociada?.tipoDePago?.nombre ||
                reservaPrincipal?.tipoPago?.nombre ||
                '';
            const isCredito = /credito|crédito/i.test(metodoPagoNombre);

            const formaPago: SunatFormaPago =
                isCredito && totalNetoFactura > 0
                    ? {
                          tipo: 'Credito',
                          monto: totalNetoFactura,
                          cuotas: [
                              {
                                  monto: totalNetoFactura,
                                  fechaPago: formatDateYMD(currentEstadia ? salida : new Date(comprobante.createdAt)),
                              },
                          ],
                      }
                    : { tipo: 'Contado' };

            const tipoMoneda: 'PEN' | 'USD' =
                (comprobante.moneda ?? '').trim().toUpperCase() === 'USD' ? 'USD' : 'PEN';

            const invoicePayload: SunatInvoicePayload = {
                ublVersion: '2.1',
                tipoOperacion,
                tipoDoc: sunatTipoDoc,
                serie,
                correlativo,
                fechaEmision: formatLimaIsoDate(new Date(comprobante.createdAt)),
                tipoMoneda,
                formaPago,
                cliente: {
                    tipoDoc: clientTipoDoc,
                    numDoc: clientNumDoc,
                    rznSocial: clientRznSocial,
                },
                details,
            };

            const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const apiUrl = rawApiUrl.replace(/\/+$/, '');

            let response: Response;
            try {
                response = await fetch(`${apiUrl}/api/invoices/send`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    body: JSON.stringify(invoicePayload),
                });
            } catch (networkErr) {
                console.error('[reenviarComprobanteSunatAction] Error de conexión:', networkErr);
                return {
                    ok: false,
                    msg: 'No se pudo conectar con la API de facturación / SUNAT. Intenta nuevamente más tarde.',
                };
            }

            const responseJson = await response.json().catch(() => null);
            const sunatPayloadContainer =
                responseJson?.data && typeof responseJson.data === 'object'
                    ? responseJson.data
                    : responseJson?.errors &&
                        typeof responseJson.errors === 'object' &&
                        'sunatResponse' in responseJson.errors
                      ? responseJson.errors
                      : responseJson;

            const sunatResponse = sunatPayloadContainer?.sunatResponse;

            if (sunatResponse && typeof sunatResponse === 'object') {
                const rawCode =
                    sunatPayloadContainer?.sunatCode ??
                    sunatResponse.sunatCode ??
                    sunatResponse.error?.code ??
                    sunatResponse.cdrResponse?.code;
                const sunatCode = normalizeSunatCode(
                    rawCode,
                    sunatResponse.success ? '0' : 'CONNECTION_ERROR'
                );
                const estadoSunat = resolveEstadoSunat(
                    sunatPayloadContainer?.estadoSunat ?? sunatResponse.estadoSunat,
                    sunatCode
                );

                const xml =
                    typeof sunatPayloadContainer?.xml === 'string'
                        ? sunatPayloadContainer.xml
                        : comprobante.xml;
                const hash =
                    typeof sunatPayloadContainer?.hash === 'string'
                        ? sunatPayloadContainer.hash
                        : comprobante.hash;
                const cdrZip = sunatPayloadContainer?.cdrZip ?? sunatResponse.cdrZip;
                const cdr = typeof cdrZip === 'string' ? cdrZip : comprobante.cdr;

                if (estadoSunat === 'ACEPTADO' || estadoSunat === 'OBSERVADO') {
                    await db
                        .update(comprobantePago)
                        .set({
                            xml,
                            hash,
                            cdr,
                            sunatCode,
                            estadoSunat,
                            tipoOperacion,
                            moneda: tipoMoneda,
                            updateAt: new Date(),
                        })
                        .where(eq(comprobantePago.id, comprobante.id));

                    revalidatePath('/dashboard/facturacion');
                    revalidatePath('/dashboard/comprobantes');
                    revalidatePath(`/dashboard/comprobante/${comprobante.id}`);

                    return {
                        ok: true,
                        msg:
                            estadoSunat === 'OBSERVADO'
                                ? `Comprobante ${serie}-${comprobante.numero} aceptado por SUNAT con observaciones (${sunatCode}).`
                                : `Comprobante ${serie}-${comprobante.numero} aceptado por SUNAT correctamente.`,
                        data: { estadoSunat, sunatCode, hash },
                    };
                }

                if (estadoSunat === 'RECHAZADO') {
                    await db
                        .update(comprobantePago)
                        .set({
                            xml,
                            hash,
                            cdr,
                            sunatCode,
                            estadoSunat: 'RECHAZADO',
                            updateAt: new Date(),
                        })
                        .where(eq(comprobantePago.id, comprobante.id));

                    revalidatePath('/dashboard/facturacion');
                    revalidatePath('/dashboard/comprobantes');

                    const errMsg =
                        sunatResponse.error?.message ??
                        sunatResponse.cdrResponse?.description ??
                        sunatResponse.message ??
                        'SUNAT rechazó el comprobante electrónico';

                    return {
                        ok: false,
                        msg: `SUNAT rechazó el comprobante (${sunatCode}): ${errMsg}`,
                    };
                }

                // Sigue en EXCEPCION / ERROR temporal
                await db
                    .update(comprobantePago)
                    .set({
                        xml,
                        hash,
                        sunatCode,
                        estadoSunat: 'EXCEPCION',
                        updateAt: new Date(),
                    })
                    .where(eq(comprobantePago.id, comprobante.id));

                revalidatePath('/dashboard/facturacion');

                const errMsg =
                    sunatResponse.error?.message ??
                    sunatResponse.message ??
                    'Los servidores de SUNAT no respondieron';

                return {
                    ok: false,
                    msg: `SUNAT continúa en excepción (${sunatCode}): ${errMsg}`,
                };
            }

            const errorMsg = extractApiErrorMessage(
                responseJson,
                `Error al reenviar comprobante a SUNAT (HTTP ${response.status})`
            );
            return { ok: false, msg: errorMsg };
        } catch (error) {
            console.error('[reenviarComprobanteSunatAction] Error inesperado:', error);
            return {
                ok: false,
                msg: 'Ocurrió un error al reenviar el comprobante a SUNAT',
            };
        }
    });


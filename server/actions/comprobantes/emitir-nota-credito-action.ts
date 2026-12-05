'use server';

import db from '@/server';
import { auth } from '@/server/auth';
import {
    notaElectronica,
    tipoComprobantePago,
    type NotaElectronicaDetalleItem,
} from '@/server/schema';
import { crearNotaCreditoSchema } from '@/types/nota-credito-schema';
import { actionClient } from '@/types/safe-action';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

type SunatTipoDocAfectado = '01' | '03';
type SunatClientTipoDoc = '0' | '1' | '4' | '6' | '7';

const roundTo = (value: number, decimals: number): number => {
    const factor = 10 ** decimals;
    return Math.round((value + Number.EPSILON) * factor) / factor;
};

const formatLimaIsoDate = (date: Date): string => {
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
    return `${get('year')}-${get('month')}-${get('day')}T${hour}:${get('minute')}:${get('second')}-05:00`;
};

const mapTipoComprobanteToSunat = (
    serie?: string | null,
    nombre?: string | null
): SunatTipoDocAfectado | null => {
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
    if (
        normalized.includes('extrang') ||
        normalized.includes('extranj') ||
        normalized === 'ce'
    ) {
        return '4';
    }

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

const calculateDetailLine = (
    totalBruto: number,
    cantidad: number,
    porcentajeIgv: 0 | 10 | 18,
    tipAfeIgv: '10' | '40'
) => {
    const qty = Math.max(0.01, Number(cantidad) || 1);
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

export const emitirNotaCreditoAction = actionClient
    .inputSchema(crearNotaCreditoSchema)
    .action(async ({ parsedInput }) => {
        try {
            const session = await auth();
            if (
                !session ||
                (session.user.role !== 'superadmin' &&
                    session.user.role !== 'admin' &&
                    session.user.role !== 'encargado')
            ) {
                return {
                    ok: false,
                    msg: 'No tiene autorización para emitir notas de crédito',
                };
            }

            const [comprobante, empresaActiva] = await Promise.all([
                db.query.comprobantePago.findFirst({
                    where: (c, { eq: eqOp }) => eqOp(c.id, parsedInput.comprobanteAfectadoId),
                    with: {
                        tipoComprobantePago: true,
                    },
                }),
                db.query.empresa
                    .findFirst({ where: (e, { eq: eqOp }) => eqOp(e.isActive, true) })
                    .then((emp) => emp ?? db.query.empresa.findFirst()),
            ]);

            if (!comprobante) {
                return {
                    ok: false,
                    msg: 'El comprobante afectado seleccionado no existe',
                };
            }

            if (comprobante.estado === false) {
                return {
                    ok: false,
                    msg: 'No se puede emitir una nota de crédito sobre un comprobante anulado',
                };
            }

            const tipDocAfectadoReal = mapTipoComprobanteToSunat(
                comprobante.tipoComprobantePago?.serie,
                comprobante.tipoComprobantePago?.nombre
            );

            if (!tipDocAfectadoReal) {
                return {
                    ok: false,
                    msg: 'Solo se pueden emitir notas de crédito sobre Boletas o Facturas electrónicas',
                };
            }

            const serieNota = parsedInput.serie.trim().toUpperCase();
            if (tipDocAfectadoReal === '01' && !serieNota.startsWith('F')) {
                return {
                    ok: false,
                    msg: 'Una nota de crédito sobre Factura debe usar una serie que empiece con "F" (ej. FC01)',
                };
            }
            if (tipDocAfectadoReal === '03' && !serieNota.startsWith('B')) {
                return {
                    ok: false,
                    msg: 'Una nota de crédito sobre Boleta debe usar una serie que empiece con "B" (ej. BC01)',
                };
            }

            const tipoDocumentoCliente = comprobante.tipoDocumentoId
                ? await db.query.tipoDocumento.findFirst({
                      where: (td, { eq: eqOp }) => eqOp(td.id, comprobante.tipoDocumentoId!),
                  })
                : null;

            const clienteNumDoc = (comprobante.numeroDocumento ?? '').trim() || '00000000';
            const clienteNombre = (comprobante.nombre ?? 'CLIENTE VARIOS').trim().slice(0, 100);
            const clienteTipoDoc = mapTipoDocumentoToSunat(
                tipoDocumentoCliente?.nombre,
                clienteNumDoc
            );

            const esExportacion =
                parsedInput.codMotivo === '11' || comprobante.tipoOperacion === '0202';

            if (tipDocAfectadoReal === '01' && !esExportacion) {
                if (clienteTipoDoc !== '6' || !/^\d{11}$/.test(clienteNumDoc)) {
                    return {
                        ok: false,
                        msg: 'La factura afectada no cuenta con un RUC válido de 11 dígitos para emitir la nota de crédito',
                    };
                }
            }

            const totalSolicitado = roundTo(
                parsedInput.items.reduce(
                    (acc, item) => acc + item.cantidad * item.precioUnitario,
                    0
                ),
                2
            );

            if (totalSolicitado > Number(comprobante.monto || 0) + 0.01) {
                return {
                    ok: false,
                    msg: `El importe de la nota (${totalSolicitado.toFixed(2)}) excede el monto del comprobante afectado (${Number(comprobante.monto).toFixed(2)})`,
                };
            }

            const tipAfeIgv: '10' | '40' = esExportacion ? '40' : '10';
            const porcentajeIgv: 0 | 10 | 18 = esExportacion
                ? 0
                : resolveIgvPercentage(empresaActiva?.igv);

            const details: NotaElectronicaDetalleItem[] = parsedInput.items.map((item, idx) => {
                const totalBruto = roundTo(item.cantidad * item.precioUnitario, 2);
                const calc = calculateDetailLine(
                    totalBruto,
                    item.cantidad,
                    porcentajeIgv,
                    tipAfeIgv
                );
                return {
                    codProducto: `NC-${comprobante.id}-${idx + 1}`,
                    unidad: item.unidad,
                    cantidad: item.cantidad,
                    descripcion: item.descripcion.trim().slice(0, 250),
                    ...calc,
                };
            });

            const subtotal = roundTo(
                details.reduce((acc, item) => acc + item.mtoValorVenta, 0),
                2
            );
            const igv = roundTo(
                details.reduce((acc, item) => acc + item.igv, 0),
                2
            );
            const montoTotal = roundTo(subtotal + igv, 2);

            // Resolver o crear serie en tipoComprobantePago y calcular siguiente correlativo
            let tipoNotaRow = await db.query.tipoComprobantePago.findFirst({
                where: (t, { eq: eqOp }) => eqOp(t.serie, serieNota),
            });

            if (!tipoNotaRow) {
                const [createdTipo] = await db
                    .insert(tipoComprobantePago)
                    .values({
                        nombre:
                            tipDocAfectadoReal === '01'
                                ? 'Nota de Crédito Factura'
                                : 'Nota de Crédito Boleta',
                        serie: serieNota,
                        nombreSunat: serieNota,
                        numero: '00000000',
                        correlative: 0,
                        estado: true,
                    })
                    .returning();
                tipoNotaRow = createdTipo;
            }

            const notasExistentesSerie = await db.query.notaElectronica.findMany({
                where: (n, { eq: eqOp }) =>
                    and(eqOp(n.tipoDoc, '07'), eqOp(n.serie, serieNota)),
                columns: {
                    numero: true,
                },
            });

            let maxNumeroSerie = Number(tipoNotaRow.correlative || 0);
            for (const existing of notasExistentesSerie) {
                const parsed = Number.parseInt(existing.numero, 10);
                if (Number.isFinite(parsed) && parsed > maxNumeroSerie) {
                    maxNumeroSerie = parsed;
                }
            }

            const nextCorrelative = maxNumeroSerie + 1;
            const numeroPadded = String(nextCorrelative).padStart(8, '0');

            const serieAfectada = (comprobante.tipoComprobantePago?.serie ?? '')
                .trim()
                .toUpperCase();
            const parsedNumAfectado = Number.parseInt(comprobante.numero, 10);
            const correlativoAfectado =
                Number.isFinite(parsedNumAfectado) && parsedNumAfectado > 0
                    ? String(parsedNumAfectado)
                    : comprobante.numero.trim();
            const numDocAfectadoSunat = `${serieAfectada}-${correlativoAfectado}`;
            const numDocAfectadoDisplay = `${serieAfectada}-${comprobante.numero.trim()}`;

            const tipoMoneda: 'PEN' | 'USD' =
                (comprobante.moneda ?? '').trim().toUpperCase() === 'USD' ? 'USD' : 'PEN';

            const creditNotePayload = {
                ublVersion: '2.1',
                tipoDoc: '07',
                serie: serieNota,
                correlativo: String(nextCorrelative),
                fechaEmision: formatLimaIsoDate(new Date()),
                tipoMoneda,
                tipDocAfectado: tipDocAfectadoReal,
                numDocAfectado: numDocAfectadoSunat,
                codMotivo: parsedInput.codMotivo,
                desMotivo: parsedInput.desMotivo.trim().slice(0, 250),
                cliente: {
                    tipoDoc: clienteTipoDoc,
                    numDoc: clienteNumDoc,
                    rznSocial: clienteNombre,
                },
                details,
            };

            const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const apiUrl = rawApiUrl.replace(/\/+$/, '');

            let response: Response | null = null;
            let networkError = false;

            try {
                response = await fetch(`${apiUrl}/api/notes/credit/send`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    body: JSON.stringify(creditNotePayload),
                });
            } catch (err) {
                console.error('[emitirNotaCreditoAction] Error de conexión SUNAT:', err);
                networkError = true;
            }

            if (networkError || !response) {
                const [savedNota] = await db
                    .insert(notaElectronica)
                    .values({
                        tipoDoc: '07',
                        serie: serieNota,
                        numero: numeroPadded,
                        tipDocAfectado: tipDocAfectadoReal,
                        numDocAfectado: numDocAfectadoDisplay,
                        codMotivo: parsedInput.codMotivo,
                        desMotivo: parsedInput.desMotivo.trim().slice(0, 250),
                        moneda: tipoMoneda,
                        subtotal,
                        igv,
                        monto: montoTotal,
                        detalles: details,
                        clienteNombre,
                        clienteNumeroDocumento: clienteNumDoc,
                        clienteTipoDocumentoId: comprobante.tipoDocumentoId,
                        estado: true,
                        sunatCode: 'CONNECTION_ERROR',
                        estadoSunat: 'EXCEPCION',
                        observacionesSunat: [
                            'No se pudo conectar con la API de facturación / SUNAT al emitir la nota.',
                        ],
                        comprobanteAfectadoId: comprobante.id,
                        tipoComprobantePagoId: tipoNotaRow.id,
                        createdByUserId: session.user.id,
                    })
                    .returning();

                await db
                    .update(tipoComprobantePago)
                    .set({
                        correlative: nextCorrelative,
                        numero: numeroPadded,
                    })
                    .where(eq(tipoComprobantePago.id, tipoNotaRow.id));

                revalidatePath('/dashboard/facturacion/notacredito');
                revalidatePath('/dashboard/facturacion');

                return {
                    ok: true,
                    warning: true,
                    msg: `Nota ${serieNota}-${numeroPadded} registrada en estado EXCEPCION (sin conexión con la API SUNAT).`,
                    data: {
                        id: savedNota.id,
                        serie: serieNota,
                        numero: numeroPadded,
                        estadoSunat: 'EXCEPCION',
                    },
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

            // Errores de validación 422 del servicio Laravel (antes de SUNAT)
            if (response.status === 422 && !sunatResponse) {
                return {
                    ok: false,
                    msg: extractApiErrorMessage(
                        responseJson,
                        'Los datos de la nota de crédito no cumplen con las validaciones de SUNAT.'
                    ),
                };
            }

            const rawCode =
                sunatPayloadContainer?.sunatCode ??
                sunatResponse?.sunatCode ??
                sunatResponse?.error?.code ??
                sunatResponse?.cdrResponse?.code;
            const sunatCode = normalizeSunatCode(
                rawCode,
                response.ok && sunatResponse?.success ? '0' : 'CONNECTION_ERROR'
            );
            const estadoSunat = resolveEstadoSunat(
                sunatPayloadContainer?.estadoSunat ?? sunatResponse?.estadoSunat,
                sunatCode
            );

            const xml =
                typeof sunatPayloadContainer?.xml === 'string'
                    ? sunatPayloadContainer.xml
                    : null;
            const hash =
                typeof sunatPayloadContainer?.hash === 'string'
                    ? sunatPayloadContainer.hash
                    : null;
            const cdrZip = sunatPayloadContainer?.cdrZip ?? sunatResponse?.cdrZip;
            const cdr = typeof cdrZip === 'string' ? cdrZip : null;
            const rawNotes =
                sunatPayloadContainer?.notes ?? sunatResponse?.cdrResponse?.notes;
            const observacionesSunat = Array.isArray(rawNotes)
                ? rawNotes.filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
                : [];

            if (estadoSunat === 'RECHAZADO') {
                return {
                    ok: false,
                    msg: extractApiErrorMessage(
                        responseJson,
                        `SUNAT rechazó la nota de crédito (${sunatCode}).`
                    ),
                };
            }

            if (
                estadoSunat === 'ACEPTADO' ||
                estadoSunat === 'OBSERVADO' ||
                estadoSunat === 'EXCEPCION'
            ) {
                const [savedNota] = await db
                    .insert(notaElectronica)
                    .values({
                        tipoDoc: '07',
                        serie: serieNota,
                        numero: numeroPadded,
                        tipDocAfectado: tipDocAfectadoReal,
                        numDocAfectado: numDocAfectadoDisplay,
                        codMotivo: parsedInput.codMotivo,
                        desMotivo: parsedInput.desMotivo.trim().slice(0, 250),
                        moneda: tipoMoneda,
                        subtotal,
                        igv,
                        monto: montoTotal,
                        detalles: details,
                        clienteNombre,
                        clienteNumeroDocumento: clienteNumDoc,
                        clienteTipoDocumentoId: comprobante.tipoDocumentoId,
                        estado: true,
                        hash,
                        xml,
                        cdr,
                        sunatCode,
                        estadoSunat,
                        observacionesSunat,
                        comprobanteAfectadoId: comprobante.id,
                        tipoComprobantePagoId: tipoNotaRow.id,
                        createdByUserId: session.user.id,
                    })
                    .returning();

                await db
                    .update(tipoComprobantePago)
                    .set({
                        correlative: nextCorrelative,
                        numero: numeroPadded,
                    })
                    .where(eq(tipoComprobantePago.id, tipoNotaRow.id));

                revalidatePath('/dashboard/facturacion/notacredito');
                revalidatePath('/dashboard/facturacion');
                revalidatePath(`/dashboard/comprobante/${comprobante.id}`);

                if (estadoSunat === 'EXCEPCION') {
                    return {
                        ok: true,
                        warning: true,
                        msg: `Nota ${serieNota}-${numeroPadded} registrada en estado EXCEPCION (${sunatCode}).`,
                        data: {
                            id: savedNota.id,
                            serie: serieNota,
                            numero: numeroPadded,
                            estadoSunat,
                        },
                    };
                }

                return {
                    ok: true,
                    warning: estadoSunat === 'OBSERVADO',
                    msg:
                        estadoSunat === 'OBSERVADO'
                            ? `Nota de crédito ${serieNota}-${numeroPadded} aceptada por SUNAT con observaciones (${sunatCode}).`
                            : `Nota de crédito ${serieNota}-${numeroPadded} emitida y aceptada por SUNAT.`,
                    data: {
                        id: savedNota.id,
                        serie: serieNota,
                        numero: numeroPadded,
                        estadoSunat,
                    },
                };
            }

            return {
                ok: false,
                msg: extractApiErrorMessage(
                    responseJson,
                    'No se pudo emitir la nota de crédito ante SUNAT.'
                ),
            };
        } catch (error) {
            console.error('[emitirNotaCreditoAction] Error inesperado:', error);
            return {
                ok: false,
                msg: 'Ocurrió un error interno al emitir la nota de crédito',
            };
        }
    });


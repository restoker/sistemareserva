'use server';

import db from '@/server';
import { auth } from '@/server/auth';
import { guiaRemision, tipoComprobantePago } from '@/server/schema';
import type {
    GuiaRemisionConductor,
    GuiaRemisionDetalleItem,
    GuiaRemisionDireccion,
    GuiaRemisionDocAdicional,
    GuiaRemisionTransportista,
    GuiaRemisionVehiculo,
} from '@/types/guia-remision';
import {
    crearGuiaRemisionSchema,
    INDICADOR_VEHICULO_M1L,
    MODALIDAD_PRIVADO,
    MODALIDAD_PUBLICO,
} from '@/types/guia-remision-schema';
import { actionClient } from '@/types/safe-action';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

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

export const emitirGuiaRemisionAction = actionClient
    .inputSchema(crearGuiaRemisionSchema)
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
                    msg: 'No tiene autorización para emitir guías de remisión',
                };
            }

            const serieGuia = parsedInput.serie.trim().toUpperCase();

            const [empresaActiva, comprobanteVinculado, tiposComprobante, guiasExistentesSerie] =
                await Promise.all([
                    db.query.empresa
                        .findFirst({ where: (e, { eq: eqOp }) => eqOp(e.isActive, true) })
                        .then((emp) => emp ?? db.query.empresa.findFirst()),
                    parsedInput.comprobantePagoId
                        ? db.query.comprobantePago.findFirst({
                              where: (c, { eq: eqOp }) =>
                                  eqOp(c.id, parsedInput.comprobantePagoId!),
                              with: { tipoComprobantePago: true },
                          })
                        : Promise.resolve(null),
                    db.query.tipoComprobantePago.findMany(),
                    db.query.guiaRemision.findMany({
                        where: (g, { eq: eqOp }) => eqOp(g.serie, serieGuia),
                        columns: { numero: true },
                    }),
                ]);

            // Buscar serie de guía en tipoComprobantePago evitando colisionar con Ticket "T001"
            let tipoGuiaRow = tiposComprobante.find(
                (t) =>
                    t.serie.trim().toUpperCase() === serieGuia &&
                    t.nombre.toLowerCase().includes('gu')
            );

            if (!tipoGuiaRow) {
                const exactSameSeries = tiposComprobante.find(
                    (t) => t.serie.trim().toUpperCase() === serieGuia
                );
                if (exactSameSeries && !exactSameSeries.nombre.toLowerCase().includes('ticket')) {
                    tipoGuiaRow = exactSameSeries;
                }
            }

            if (!tipoGuiaRow) {
                const [createdTipo] = await db
                    .insert(tipoComprobantePago)
                    .values({
                        nombre: 'Guía de Remisión Remitente',
                        serie: serieGuia,
                        nombreSunat: serieGuia,
                        numero: '00000000',
                        correlative: 0,
                        estado: true,
                    })
                    .returning();
                tipoGuiaRow = createdTipo;
            }

            let maxNumero = tipoGuiaRow.nombre.toLowerCase().includes('gu')
                ? Number(tipoGuiaRow.correlative || 0)
                : 0;
            for (const existing of guiasExistentesSerie) {
                const parsed = Number.parseInt(existing.numero, 10);
                if (Number.isFinite(parsed) && parsed > maxNumero) {
                    maxNumero = parsed;
                }
            }

            const nextCorrelative = maxNumero + 1;
            const numeroPadded = String(nextCorrelative).padStart(8, '0');

            const partida: GuiaRemisionDireccion = {
                ubigueo: parsedInput.partidaUbigueo.trim(),
                direccion: parsedInput.partidaDireccion.trim(),
            };
            const llegada: GuiaRemisionDireccion = {
                ubigueo: parsedInput.llegadaUbigueo.trim(),
                direccion: parsedInput.llegadaDireccion.trim(),
            };

            const indicadores: string[] = parsedInput.vehiculoM1L ? [INDICADOR_VEHICULO_M1L] : [];

            let transportista: GuiaRemisionTransportista | null = null;
            let vehiculo: GuiaRemisionVehiculo | null = null;
            let choferes: GuiaRemisionConductor[] = [];

            if (!parsedInput.vehiculoM1L) {
                if (parsedInput.modTraslado === MODALIDAD_PUBLICO) {
                    transportista = {
                        tipoDoc: '6',
                        numDoc: (parsedInput.transportistaNumDoc ?? '').trim(),
                        rznSocial: (parsedInput.transportistaRznSocial ?? '').trim(),
                        nroMtc: (parsedInput.transportistaNroMtc ?? '').trim() || null,
                    };
                } else if (parsedInput.modTraslado === MODALIDAD_PRIVADO) {
                    vehiculo = {
                        placa: (parsedInput.vehiculoPlaca ?? '').trim().toUpperCase(),
                        nroCirculacion: (parsedInput.vehiculoNroCirculacion ?? '').trim() || null,
                    };
                    choferes = [
                        {
                            tipo: 'Principal',
                            tipoDoc: parsedInput.conductorTipoDoc ?? '1',
                            nroDoc: (parsedInput.conductorNroDoc ?? '').trim(),
                            nombres: (parsedInput.conductorNombres ?? '').trim(),
                            apellidos: (parsedInput.conductorApellidos ?? '').trim(),
                            licencia: (parsedInput.conductorLicencia ?? '').trim().toUpperCase(),
                        },
                    ];
                }
            }

            const addDocs: GuiaRemisionDocAdicional[] = [];
            if (comprobanteVinculado) {
                const compSerie = (comprobanteVinculado.tipoComprobantePago?.serie ?? '')
                    .trim()
                    .toUpperCase();
                const isFactura = compSerie.startsWith('F');
                const parsedCompNum = Number.parseInt(comprobanteVinculado.numero, 10);
                const compCorrelativo =
                    Number.isFinite(parsedCompNum) && parsedCompNum > 0
                        ? String(parsedCompNum)
                        : comprobanteVinculado.numero.trim();

                addDocs.push({
                    tipo: isFactura ? '01' : '03',
                    tipoDesc: isFactura ? 'Factura' : 'Boleta de Venta',
                    nro: `${compSerie}-${compCorrelativo}`,
                    emisor: empresaActiva?.ruc?.replace(/[^0-9]/g, '') || null,
                });
            }

            const detalles: GuiaRemisionDetalleItem[] = parsedInput.items.map((item) => ({
                codigo: item.codigo.trim().toUpperCase(),
                descripcion: item.descripcion.trim(),
                unidad: item.unidad.trim().toUpperCase(),
                cantidad: Number(item.cantidad),
            }));

            const fechaEmisionDate = new Date();
            const fecTrasladoDate = new Date(`${parsedInput.fecTraslado}T12:00:00-05:00`);

            const dispatchPayload: Record<string, unknown> = {
                version: '2022',
                tipoDoc: '09',
                serie: serieGuia,
                correlativo: String(nextCorrelative),
                fechaEmision: formatLimaIsoDate(fechaEmisionDate),
                observacion: (parsedInput.observacion ?? '').trim() || null,
                destinatario: {
                    tipoDoc: parsedInput.destinatarioTipoDoc,
                    numDoc: parsedInput.destinatarioNumDoc.trim(),
                    rznSocial: parsedInput.destinatarioNombre.trim(),
                },
                addDocs: addDocs.length > 0 ? addDocs : undefined,
                envio: {
                    codTraslado: parsedInput.codTraslado,
                    desTraslado: (parsedInput.desTraslado ?? '').trim() || null,
                    indicadores: indicadores.length > 0 ? indicadores : undefined,
                    pesoTotal: Number(parsedInput.pesoTotal),
                    undPesoTotal: parsedInput.undPesoTotal,
                    numBultos: parsedInput.numBultos ?? null,
                    modTraslado: parsedInput.modTraslado,
                    fecTraslado: parsedInput.fecTraslado,
                    partida,
                    llegada,
                    transportista: transportista ?? undefined,
                    vehiculo: vehiculo ?? undefined,
                    choferes: choferes.length > 0 ? choferes : undefined,
                },
                details: detalles,
            };

            const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const apiUrl = rawApiUrl.replace(/\/+$/, '');

            let response: Response | null = null;
            let networkError = false;

            try {
                response = await fetch(`${apiUrl}/api/despatches/send`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                    },
                    body: JSON.stringify(dispatchPayload),
                });
            } catch (err) {
                console.error('[emitirGuiaRemisionAction] Error de conexión SUNAT GRE:', err);
                networkError = true;
            }

            const baseDbValues = {
                version: '2022',
                tipoDoc: '09',
                serie: serieGuia,
                numero: numeroPadded,
                fechaEmision: fechaEmisionDate,
                observacion: (parsedInput.observacion ?? '').trim() || null,
                destinatarioTipoDoc: parsedInput.destinatarioTipoDoc,
                destinatarioNumDoc: parsedInput.destinatarioNumDoc.trim(),
                destinatarioNombre: parsedInput.destinatarioNombre.trim(),
                codTraslado: parsedInput.codTraslado,
                desTraslado: (parsedInput.desTraslado ?? '').trim() || null,
                modTraslado: parsedInput.modTraslado,
                fecTraslado: fecTrasladoDate,
                pesoTotal: Number(parsedInput.pesoTotal),
                undPesoTotal: parsedInput.undPesoTotal,
                numBultos: parsedInput.numBultos ?? null,
                indicadores,
                partida,
                llegada,
                transportista,
                vehiculo,
                choferes,
                addDocs,
                detalles,
                estado: true,
                comprobantePagoId: comprobanteVinculado?.id ?? null,
                tipoComprobantePagoId: tipoGuiaRow.id,
                createdByUserId: session.user.id,
            };

            const updateSeriesCounter = async () => {
                if (tipoGuiaRow && tipoGuiaRow.nombre.toLowerCase().includes('gu')) {
                    await db
                        .update(tipoComprobantePago)
                        .set({
                            correlative: nextCorrelative,
                            numero: numeroPadded,
                        })
                        .where(eq(tipoComprobantePago.id, tipoGuiaRow.id));
                }
            };

            if (networkError || !response) {
                const [savedGuia] = await db
                    .insert(guiaRemision)
                    .values({
                        ...baseDbValues,
                        sunatCode: 'CONNECTION_ERROR',
                        estadoSunat: 'EXCEPCION',
                        observacionesSunat: [
                            'No se pudo conectar con la API de facturación / SUNAT GRE al emitir la guía.',
                        ],
                    })
                    .returning();

                await updateSeriesCounter();
                revalidatePath('/dashboard/facturacion/guiaremision');
                revalidatePath('/dashboard/facturacion');

                return {
                    ok: true,
                    warning: true,
                    msg: `Guía ${serieGuia}-${numeroPadded} registrada en estado EXCEPCION (sin conexión con la API SUNAT).`,
                    data: {
                        id: savedGuia.id,
                        serie: serieGuia,
                        numero: numeroPadded,
                        estadoSunat: 'EXCEPCION',
                    },
                };
            }

            const responseJson = await response.json().catch(() => null);
            const payloadContainer =
                responseJson?.data && typeof responseJson.data === 'object'
                    ? responseJson.data
                    : responseJson?.errors &&
                        typeof responseJson.errors === 'object' &&
                        ('sunatResponse' in responseJson.errors || 'estadoSunat' in responseJson.errors)
                      ? responseJson.errors
                      : responseJson;

            // Errores 422 previos a SUNAT (validación Laravel o credenciales faltantes)
            if (response.status === 422 && !payloadContainer?.sunatResponse && !payloadContainer?.estadoSunat) {
                return {
                    ok: false,
                    msg: extractApiErrorMessage(
                        responseJson,
                        'Los datos de la guía de remisión no cumplen con las validaciones de SUNAT.'
                    ),
                };
            }

            const ticket =
                typeof payloadContainer?.ticket === 'string' && payloadContainer.ticket.trim()
                    ? payloadContainer.ticket.trim()
                    : null;
            const xml =
                typeof payloadContainer?.xml === 'string' ? payloadContainer.xml : null;
            const hash =
                typeof payloadContainer?.hash === 'string' ? payloadContainer.hash : null;
            const cdr =
                typeof payloadContainer?.cdrZip === 'string' ? payloadContainer.cdrZip : null;
            const sunatCode =
                typeof payloadContainer?.sunatCode === 'string'
                    ? payloadContainer.sunatCode
                    : response.status === 202
                      ? '98'
                      : '0';
            const estadoSunat =
                typeof payloadContainer?.estadoSunat === 'string'
                    ? payloadContainer.estadoSunat.trim().toUpperCase()
                    : response.status === 202
                      ? 'EN_PROCESO'
                      : response.ok
                        ? 'ACEPTADO'
                        : 'ERROR';
            const rawNotes = payloadContainer?.notes;
            const observacionesSunat = Array.isArray(rawNotes)
                ? rawNotes.filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
                : [];

            if (estadoSunat === 'RECHAZADO') {
                return {
                    ok: false,
                    msg: extractApiErrorMessage(
                        responseJson,
                        `SUNAT rechazó la guía de remisión (${sunatCode}).`
                    ),
                };
            }

            if (
                estadoSunat === 'ACEPTADO' ||
                estadoSunat === 'OBSERVADO' ||
                estadoSunat === 'EN_PROCESO' ||
                estadoSunat === 'EXCEPCION'
            ) {
                const [savedGuia] = await db
                    .insert(guiaRemision)
                    .values({
                        ...baseDbValues,
                        ticket,
                        hash,
                        xml,
                        cdr,
                        sunatCode,
                        estadoSunat,
                        observacionesSunat,
                    })
                    .returning();

                await updateSeriesCounter();
                revalidatePath('/dashboard/facturacion/guiaremision');
                revalidatePath('/dashboard/facturacion');

                if (estadoSunat === 'EN_PROCESO') {
                    return {
                        ok: true,
                        warning: true,
                        msg: `Guía ${serieGuia}-${numeroPadded} enviada a SUNAT (ticket ${ticket ?? 'pendiente'}). Puedes consultar su CDR en la tabla.`,
                        data: {
                            id: savedGuia.id,
                            serie: serieGuia,
                            numero: numeroPadded,
                            estadoSunat,
                            ticket,
                        },
                    };
                }

                if (estadoSunat === 'EXCEPCION') {
                    return {
                        ok: true,
                        warning: true,
                        msg: `Guía ${serieGuia}-${numeroPadded} registrada en estado EXCEPCION (${sunatCode}).`,
                        data: {
                            id: savedGuia.id,
                            serie: serieGuia,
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
                            ? `Guía de remisión ${serieGuia}-${numeroPadded} aceptada por SUNAT con observaciones (${sunatCode}).`
                            : `Guía de remisión ${serieGuia}-${numeroPadded} emitida y aceptada por SUNAT.`,
                    data: {
                        id: savedGuia.id,
                        serie: serieGuia,
                        numero: numeroPadded,
                        estadoSunat,
                    },
                };
            }

            return {
                ok: false,
                msg: extractApiErrorMessage(
                    responseJson,
                    'No se pudo emitir la guía de remisión ante SUNAT.'
                ),
            };
        } catch (error) {
            console.error('[emitirGuiaRemisionAction] Error inesperado:', error);
            return {
                ok: false,
                msg: 'Ocurrió un error interno al emitir la guía de remisión',
            };
        }
    });


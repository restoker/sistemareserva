'use server';

import db from '@/server';
import { auth } from '@/server/auth';
import { guiaRemision } from '@/server/schema';
import { actionClient } from '@/types/safe-action';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const consultarTicketSchema = z.object({
    guiaId: z.number().int().positive(),
});

export const consultarTicketGuiaAction = actionClient
    .inputSchema(consultarTicketSchema)
    .action(async ({ parsedInput: { guiaId } }) => {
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
                    msg: 'No tiene autorización para consultar este ticket',
                };
            }

            const guia = await db.query.guiaRemision.findFirst({
                where: (g, { eq: eqOp }) => eqOp(g.id, guiaId),
            });

            if (!guia) {
                return { ok: false, msg: 'Guía de remisión no encontrada' };
            }

            if (!guia.ticket || !guia.ticket.trim()) {
                return {
                    ok: false,
                    msg: 'Esta guía no cuenta con un ticket registrado para consultar en SUNAT',
                };
            }

            const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
            const apiUrl = rawApiUrl.replace(/\/+$/, '');

            let response: Response;
            try {
                response = await fetch(
                    `${apiUrl}/api/despatches/status/${encodeURIComponent(guia.ticket.trim())}`,
                    {
                        method: 'GET',
                        headers: { Accept: 'application/json' },
                    }
                );
            } catch (err) {
                console.error('[consultarTicketGuiaAction] Error de conexión:', err);
                return {
                    ok: false,
                    msg: 'No se pudo conectar con la API de SUNAT GRE para consultar el ticket.',
                };
            }

            const responseJson = await response.json().catch(() => null);
            const payload =
                responseJson?.data && typeof responseJson.data === 'object'
                    ? responseJson.data
                    : responseJson?.errors && typeof responseJson.errors === 'object'
                      ? responseJson.errors
                      : responseJson;

            const estadoSunat =
                typeof payload?.estadoSunat === 'string'
                    ? payload.estadoSunat.trim().toUpperCase()
                    : response.status === 202
                      ? 'EN_PROCESO'
                      : null;

            if (!estadoSunat) {
                return {
                    ok: false,
                    msg:
                        (typeof responseJson?.msg === 'string' && responseJson.msg) ||
                        'No se obtuvo una respuesta válida al consultar el ticket.',
                };
            }

            if (estadoSunat === 'EN_PROCESO') {
                return {
                    ok: true,
                    warning: true,
                    msg: `La guía ${guia.serie}-${guia.numero} continúa en proceso en SUNAT (código 98). Intenta nuevamente en unos segundos.`,
                };
            }

            const cdr = typeof payload?.cdrZip === 'string' ? payload.cdrZip : guia.cdr;
            const sunatCode =
                typeof payload?.sunatCode === 'string' ? payload.sunatCode : guia.sunatCode;
            const rawNotes = payload?.notes;
            const observacionesSunat = Array.isArray(rawNotes)
                ? rawNotes.filter((n): n is string => typeof n === 'string' && n.trim().length > 0)
                : guia.observacionesSunat ?? [];

            await db
                .update(guiaRemision)
                .set({
                    cdr,
                    sunatCode,
                    estadoSunat,
                    observacionesSunat,
                    updatedAt: new Date(),
                })
                .where(eq(guiaRemision.id, guia.id));

            revalidatePath('/dashboard/facturacion/guiaremision');

            if (estadoSunat === 'ACEPTADO' || estadoSunat === 'OBSERVADO') {
                return {
                    ok: true,
                    warning: estadoSunat === 'OBSERVADO',
                    msg:
                        estadoSunat === 'OBSERVADO'
                            ? `Guía ${guia.serie}-${guia.numero} aceptada con observaciones (${sunatCode}).`
                            : `Guía ${guia.serie}-${guia.numero} aceptada por SUNAT y CDR guardado.`,
                };
            }

            return {
                ok: false,
                msg:
                    (typeof responseJson?.msg === 'string' && responseJson.msg) ||
                    `Estado actualizado a ${estadoSunat} (${sunatCode ?? 'SUNAT'}).`,
            };
        } catch (error) {
            console.error('[consultarTicketGuiaAction] Error inesperado:', error);
            return {
                ok: false,
                msg: 'Error interno al consultar el ticket de la guía',
            };
        }
    });


'use server';

import db from "@/server";
// import { temporalInfoHuesped, tokenHuesped } from "@/server/schema";
// import { and, desc, eq, or } from "drizzle-orm";
import { validateTokenHuesped } from "./tokens-action";

export interface GetTemporalHuespedParams {
    person: number;
    roomId?: string;
    token?: string;
}

/**
 * Obtiene el registro temporal de un huésped según su número de persona (1, 2, 3, etc.)
 * y opcionalmente filtrado por roomId o token de auto-registro.
 */
export async function getTemporalHuespedByPerson(
    personOrParams: number | GetTemporalHuespedParams,
    roomIdOrToken?: string
) {
    try {
        let personNum: number;
        let roomId: string | undefined;
        let token: string | undefined;

        if (typeof personOrParams === 'object' && personOrParams !== null) {
            personNum = Number(personOrParams.person);
            roomId = personOrParams.roomId;
            token = personOrParams.token;
        } else {
            personNum = Number(personOrParams);
            if (roomIdOrToken) {
                token = roomIdOrToken;
            }
        }

        if (isNaN(personNum) || personNum < 1) {
            return {
                ok: false,
                msg: 'El número de persona debe ser un número válido mayor a 0.',
                data: null,
            };
        }

        // Si se proporcionó token o roomIdOrToken, intentamos validar el token y obtener roomId
        if (token) {
            const tokenResult = await validateTokenHuesped(token);
            if (tokenResult.ok && tokenResult.data) {
                roomId = tokenResult.data.roomId || roomId;
            } else if (!roomId) {
                // Si no era un token válido, podría ser directamente el roomId
                roomId = token;
            }
        }

        // Buscamos el registro temporal que coincida con el número de persona y roomId/tokenId
        const record = await db.query.temporalInfoHuesped.findFirst({
            where: (t, { eq, and, or }) => and(
                eq(t.numeroPersona, personNum),
                eq(t.isActive, true),
                roomId && token
                    ? or(eq(t.tokenId, token), eq(t.roomId, roomId))
                    : roomId
                        ? eq(t.roomId, roomId)
                        : token
                            ? eq(t.tokenId, token)
                            : undefined
            ),
            orderBy: (t, { desc }) => [desc(t.createdAt)],
        });

        if (!record) {
            return {
                ok: false,
                msg: `No se encontró registro temporal para el pasajero #${personNum}.`,
                data: null,
            };
        }

        // Traemos información complementaria de tipo de documento y país si existen
        const [tipoDoc, paisInfo] = await Promise.all([
            record.tipoDocumentoId
                ? db.query.tipoDocumento.findFirst({
                    where: (td, { eq }) => eq(td.id, record.tipoDocumentoId),
                })
                : null,
            record.pais
                ? db.query.pais.findFirst({
                    where: (p, { eq }) => eq(p.id, record.pais),
                })
                : null,
        ]);

        return {
            ok: true,
            msg: `Registro temporal del pasajero #${personNum} obtenido correctamente.`,
            data: {
                ...record,
                tipoDocumento: tipoDoc,
                paisInfo,
            },
        };
    } catch (error) {
        console.error('Error al obtener huésped temporal por persona:', error);
        return {
            ok: false,
            msg: 'Error interno al consultar el registro temporal del huésped.',
            data: null,
        };
    }
}

/**
 * Alias de getTemporalHuespedByPerson con sufijo Action
 */
export const getTemporalHuespedByPersonAction = getTemporalHuespedByPerson;

/**
 * Obtiene todos los registros temporales asociados a una habitación
 */
export async function getTemporalHuespedesByRoomAction(roomId: string) {
    try {
        if (!roomId) {
            return { ok: false, msg: 'ID de habitación requerido', data: [] };
        }

        const list = await db.query.temporalInfoHuesped.findMany({
            where: (t, { eq, and }) => and(
                eq(t.roomId, roomId),
                eq(t.isActive, true)
            ),
            orderBy: (t, { asc }) => [asc(t.numeroPersona)],
        });

        return {
            ok: true,
            msg: 'Registros temporales obtenidos',
            data: list,
        };
    } catch (error) {
        return {
            ok: false,
            msg: 'Error al consultar huéspedes temporales',
            data: [],
        };
    }
}

/**
 * Obtiene todos los registros temporales asociados a un token de auto-registro
 */
export async function getTemporalHuespedesByTokenAction(token: string) {
    try {
        const tokenResult = await validateTokenHuesped(token);
        if (!tokenResult.ok || !tokenResult.data) {
            return { ok: false, msg: tokenResult.msg || 'Token inválido', data: [] };
        }

        const roomId = tokenResult.data.roomId;
        if (!roomId) {
            return { ok: false, msg: 'No se encontró habitación asociada al token', data: [] };
        }

        return await getTemporalHuespedesByRoomAction(roomId);
    } catch (error) {
        return {
            ok: false,
            msg: 'Error al consultar huéspedes temporales por token',
            data: [],
        };
    }
}

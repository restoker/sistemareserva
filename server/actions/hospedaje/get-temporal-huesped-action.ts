'use server';

import db from "@/server";
import { getTokenByRoomId, validateTokenHuesped } from "./tokens-action";

export interface GetTemporalHuespedParams {
    person: number;
    roomId: string;
    token?: string;
}

/**
 * Obtiene el registro temporal de un huésped según su número de persona (1, 2, 3, etc.)
 * filtrando estrictamente tanto por tokenId como por roomId de la habitación.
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

        let resolvedTokenId: string | undefined;
        let resolvedRoomId: string | undefined = roomId;

        if (token) {
            const tokenResult = await validateTokenHuesped(token);
            if (!tokenResult.ok || !tokenResult.data) {
                return {
                    ok: false,
                    msg: tokenResult.msg || 'El token de registro no es válido o ha expirado.',
                    data: null,
                };
            }

            if (resolvedRoomId && tokenResult.data.roomId && tokenResult.data.roomId !== resolvedRoomId) {
                return {
                    ok: false,
                    msg: 'El token no corresponde a la habitación seleccionada.',
                    data: null,
                };
            }

            resolvedTokenId = tokenResult.data.id;
            resolvedRoomId = resolvedRoomId || tokenResult.data.roomId || undefined;
        } else if (resolvedRoomId) {
            // Si no se recibió el token desde el cliente (ej. recarga de página), buscamos el token activo de la habitación
            const roomToken = await getTokenByRoomId(resolvedRoomId);
            if (!roomToken || roomToken.isActive === false || roomToken.expires < new Date()) {
                return {
                    ok: false,
                    msg: 'No existe un token activo para esta habitación. Genere primero el código QR.',
                    data: null,
                };
            }
            resolvedTokenId = roomToken.id;
        }

        if (!resolvedRoomId || !resolvedTokenId) {
            return {
                ok: false,
                msg: 'Se requiere tanto el token de registro como el ID de la habitación.',
                data: null,
            };
        }

        // Buscamos el registro temporal exigiendo coincidencia TANTO por tokenId COMO por roomId
        const record = await db.query.temporalInfoHuesped.findFirst({
            where: (t, { eq, and }) => and(
                eq(t.numeroPersona, personNum),
                eq(t.isActive, true),
                eq(t.tokenId, resolvedTokenId),
                eq(t.roomId, resolvedRoomId)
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

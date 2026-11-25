'use server';

import db from "@/server";
import { temporalInfoHuesped, tokenHuesped } from "@/server/schema";
import crypto from 'crypto'
import { eq } from "drizzle-orm";

export const getTokenByRoom = async (roomId: string) => {
    try {
        const verificationToken = await db.query.tokenHuesped.findFirst({
            where: (tokenHuesped, { eq }) => eq(tokenHuesped.roomId, roomId),
        });
        return verificationToken;
    } catch (e) {
        return { error: 'Error al obtener el token' }
    }
}

export const validateTokenHuesped = async (token: string) => {
    try {
        const verificationToken = await db.query.tokenHuesped.findFirst({
            where: (tokenHuesped, { eq, or }) => or(
                eq(tokenHuesped.id, token)
            ),
        });

        if (!verificationToken) {
            return { ok: false, msg: 'Token no encontrado' };
        }

        if (verificationToken.expires < new Date()) {
            return { ok: false, msg: 'Su token ha expirado' };
        }

        return { ok: true, msg: 'Token valido', data: verificationToken };
    } catch (e) {
        return { ok: false, msg: 'Error al obtener el token' }
    }
}

export const getTokenByRoomId = async (roomId: string,) => {
    try {
        const twoFactorToken = await db.query.tokenHuesped.findFirst({
            where: (token, { eq }) => eq(token.roomId, roomId),
        });

        return twoFactorToken;
    } catch (e) {
        return null;
    }
}

export const generateTokenForRoom = async (roomId: string, numero: number) => {
    try {
        //buscar la habitacion y obtener su codigo
        const habitacion = await db.query.habitacion.findFirst({
            where: (habitacion, { eq }) => eq(habitacion.id, roomId),
        });

        if (!habitacion) {
            return { ok: false, msg: 'Habitacion no encontrada' }
        }
        const token = crypto.randomUUID();
        //30min Expiry
        const expires = new Date(new Date().getTime() + 1000 * 60 * 30);

        const existingToken = await getTokenByRoomId(roomId);

        if (existingToken) {
            await db
                .delete(tokenHuesped)
                .where(eq(tokenHuesped.roomId, roomId));

            await db
                .delete(temporalInfoHuesped)
                .where(eq(temporalInfoHuesped.roomId, roomId));
        }
        const newTokenHuesped = await db
            .insert(tokenHuesped)
            .values({
                token,
                expires,
                roomId,
                maxPersonas: numero,
            })
            .returning();
        const id = newTokenHuesped[0].id;
        return { ok: true, msg: 'Token generado correctamente', newToken: id }
    } catch (e) {
        return { ok: false, msg: 'Error al generar el token' }
    }
}


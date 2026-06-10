'use server';

import { actionClient } from "@/types/safe-action";
import z from "zod";
import { auth } from "../auth";
import db from "..";
import { habitacion } from "../schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

// en esta accion solo se debe permitir cambiar el estado de una habitación a limpieza y mantenimiento, prohibiendo los demas estados

export const changeStateRoomAction = actionClient
    .inputSchema(z.object({
        idRoom: z.string(),
        estado: z.enum(['reparar', 'limpieza', 'libre', 'reservado'])
    }))
    .action(async ({ parsedInput: { idRoom, estado } }) => {
        try {

            const session = await auth();
            if (!session) return { success: false, message: 'Usuario no autorizado' };
            //verificar si la habitacion esta reservada para hoy
            const today = new Date();
            const habitacionReservadaParaHoy = await db.query.reserva.findFirst({
                where: (reserva, { eq, and }) => and(eq(reserva.habitacionId, idRoom), eq(reserva.fechaEntrada, today)),
            });
            console.log(habitacionReservadaParaHoy);
            //if (habitacionReservadaParaHoy) return { success: false, message: 'La habitacion esta reservada para hoy' };
            if (estado !== 'reparar' && estado !== 'limpieza' && estado !== 'libre') {
                return {
                    success: false,
                    message: 'Operación no permitida'
                };
            }

            let currentState: 'mantenimiento' | 'limpieza' | 'libre' | 'reservado';

            if (estado === 'reparar') {
                currentState = 'mantenimiento';
            } else if (estado === 'limpieza') {
                currentState = 'limpieza';
            } else {
                if (habitacionReservadaParaHoy) {
                    currentState = 'reservado'
                } else {
                    currentState = 'libre';
                }
            }
            // verificar si la habitacion existe
            const hab = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, idRoom)
            });
            if (!hab) return { ok: false, msg: 'La habitación no existe' };

            if (hab.estado !== 'libre' && hab.estado !== 'mantenimiento' && hab.estado !== 'limpieza') {
                return {
                    ok: false,
                    msg: 'Operación no válida'
                };
            }

            await db.update(habitacion).set({ estado: currentState }).where(eq(habitacion.id, idRoom));
            revalidatePath('/dashboard/recepcion')
            return {
                ok: true,
                msg: `El estado de la habitacion: ... ${currentState}`
            };

        } catch (e) {
            return {
                ok: false,
                msg: 'Error al cambiar el estado de la habitación'
            };
        }
    });
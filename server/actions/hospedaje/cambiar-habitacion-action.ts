'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { adelantoHabitacion, adicional, estadia, habitacion } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";

export const cambiarHabitacionAction = actionClient
    .inputSchema(z.object({
        currentRoomId: z.string().min(1, 'La habitación es requerida'),
        estadiaId: z.string().min(1, 'La reserva es requerida'),
        newRoomId: z.string().min(1, 'La nueva habitación es requerida'),
    }))
    .action(async ({ parsedInput: { currentRoomId, estadiaId, newRoomId } }) => {
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tienen permiso para realizar esta operacion' };
            const userId = session.user.id;

            // verificar si la habitacion existe
            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, currentRoomId),
            });
            if (!habitacionExiste) return { ok: false, msg: 'La habitación seleccionada no existe' };
            // verificar si la nueva habitacion existe y esta libre
            const nuevaHabitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq, and }) => and(eq(habitacion.id, newRoomId), eq(habitacion.estado, 'libre')),
            });
            if (!nuevaHabitacionExiste) return { ok: false, msg: 'La nueva habitación seleccionada no existe o ya esta ocupada' };
            //Obtener estadia id
            const estadiaExiste = await db.query.estadia.findMany({
                where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, habitacionExiste.id), eq(estadia.checkOut, false)),
                with: {
                    huespedes: true,
                }
            });
            //
            if (!estadiaExiste) return { ok: false, msg: 'No existe el registro de estadia para la habitación seleccionada' };
            //obtener los adicionales de la habitacion
            const adicionales = await db.query.adicional.findMany({
                where: (adicional, { eq, and }) => and(eq(adicional.habitacionId, habitacionExiste.id), eq(adicional.isActive, true)),
                columns: {
                    id: true,
                }
            });

            // if (!adicionales) return { ok: false, msg: 'No se pudo obtener los adicionales' };

            const adelantos = await db.query.adelantoHabitacion.findMany({
                where: (adelantoHabitacion, { eq, and }) => and(eq(adelantoHabitacion.roomId, habitacionExiste.id), eq(adelantoHabitacion.activo, true)),
                columns: {
                    id: true,
                }
            });

            // if (!adelantos) return { ok: false, msg: 'No se pudo obtener los adelantos' };
            // TODO: calcular el tiempo de alojamiento actual
            // const ahoraNormalizada = new Date().toLocaleDateString('pe-Pe', {
            //     year: 'numeric',
            //     month: '2-digit',
            //     day: '2-digit',
            // });
            // const fechaEntrada = estadiaExiste[0].fechaEntrada.toLocaleDateString('pe-Pe', {
            //     year: 'numeric',
            //     month: '2-digit',
            //     day: '2-digit',
            // });
            // return { ok: true, msg: 'All its fine' };
            await db.update(habitacion).set({
                estado: 'ocupado',
            }).where(eq(habitacion.id, nuevaHabitacionExiste.id));

            // cambiar las estadias del huesped o de los huespedes
            const adelantosIds = adelantos.map((adelt) => adelt.id);
            const adicionalesIds = adicionales.map((adic) => adic.id);
            const estadiaExisteIds = estadiaExiste.map((est) => est.id);
            if (adelantosIds.length > 0) {
                // for await (const adelt of adelantos) {
                // TODO: actualizar el adelanto con la nueva habitacion
                await db.update(adelantoHabitacion).set({
                    roomId: nuevaHabitacionExiste.id,
                }).where(inArray(adelantoHabitacion.id, adelantosIds));
                // }
            }

            if (adicionalesIds.length > 0) {
                // for await (const adiconl of adicionales) {
                // TODO: actualizar la estadia con la nueva habitacion
                await db.update(adicional).set({
                    habitacionId: nuevaHabitacionExiste.id,
                    observacion: `Se traslado de la habitación ${habitacionExiste.nombre}`,
                }).where(inArray(adicional.id, adicionalesIds));
                // }
            }

            // await db.transaction(async (tx) => {
            // cambiar el estado de las habitaciones
            await db.update(habitacion).set({
                estado: 'libre',
            }).where(eq(habitacion.id, habitacionExiste.id));

            await db.update(estadia).set({
                habitacionId: nuevaHabitacionExiste.id,
            }).where(inArray(estadia.id, estadiaExisteIds));

            // });

            // change the transaction to bach implementation in drizzleorm
            //TODO: cambiar el estado de la habitacion a free
            revalidatePath('/dashboard/recepcion');
            return { ok: true, msg: 'Cambio exitoso' };
        } catch (e) {
            console.log(e);
            return { ok: false, msg: 'No se pudo realizar el cambio de habitacion, pruebe su conexión' };
        }
    })
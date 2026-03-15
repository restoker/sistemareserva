'use server';

import db from "@/server";
import { actionClient } from "@/types/safe-action";
import z from "zod";

export const cambiarHabitacionAction = actionClient
    .inputSchema(z.object({
        currentRoomId: z.string().min(1, 'La habitación es requerida'),
        estadiaId: z.string().min(1, 'La reserva es requerida'),
        newRoomId: z.string().min(1, 'La nueva habitación es requerida'),
    }))
    .action(async ({ parsedInput: { currentRoomId, estadiaId, newRoomId } }) => {
        try {
            //Obtener estadia id
            const estadiaExiste = await db.query.estadia.findMany({
                where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, currentRoomId), eq(estadia.checkOut, false)),
                with: {
                    huesped: true,
                }
            });

            if (!estadiaExiste) return { ok: false, msg: 'No existe el registro de estadia para la habitación seleccionada' };
            // TODO: calcular el tiempo de alojamiento actual
            const ahoraNormalizada = new Date().toLocaleDateString('pe-Pe', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
            });
            const fechaEntrada = estadiaExiste[0].fechaEntrada.toLocaleDateString('pe-Pe', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
            });

            //TODO: cambiar el estado de la habitacion a free
            // console.log(fechaEntrada);
            console.log(estadiaExiste);
            return { ok: true, msg: 'Todo bien' };
            //TODO: cambiar el estado de la estadia o estadias a transferido

            //TODO: obtener los adicionales de la habitacion

            //TODO: crear la nueva estadia con los mismos datos pero con la nueva habitacion

            //TODO: Cambiar el estado de la nueva habitacion a ocupado

        } catch (e) {
            return { ok: false, msg: 'No se pudo realizar el cambio de habitacion, pruebe su conexión' };
        }
    })
'use server';

import db from "@/server";
import { actionClient } from "@/types/safe-action";
import z from "zod";

export const cambiarHabitacionAction = actionClient
    .inputSchema(z.object({
        habitacionId: z.string().min(1, 'La habitación es requerida'),
    }))
    .action(async ({ parsedInput: { habitacionId } }) => {
        try {
            //Obtener estadia id
            const estadiaExiste = await db.query.estadia.findFirst({
                where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, habitacionId), eq(estadia.checkOut, false)),
                with: {
                    huesped: true,
                }
            });

            if (!estadiaExiste) return { ok: false, msg: 'No existe el registro de estadia para la habitación seleccionada' };
            //TODO: cambiar el estado de la habitacion a free
            console.log(estadiaExiste);

            //TODO: cambiar el estado de la estadia a transferido

            //TODO: obtener los adicionales de la habitacion

            //TODO: crear la nueva estadia con los mismos datos pero con la nueva habitacion

            //TODO: Cambiar el estado de la nueva habitacion a ocupado

        } catch (e) {
            return { ok: false, msg: 'No se pudo realizar el cambio de habitacion, pruebe su conexión' };
        }
    })
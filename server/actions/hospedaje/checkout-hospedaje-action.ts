'use server';

import db from "@/server";
import { actionClient } from "@/types/safe-action";
import z from "zod";

export const checkoutHospedajeAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
        habitacionId: z.string(),
    }))
    .action(async ({ parsedInput: { id, habitacionId } }) => {
        try {

            //obtener estadias de la habitacion
            const estadiasHabitacion = await db.query.estadia.findMany({
                where: (estadias, { eq, and }) => and(eq(estadias.habitacionId, habitacionId), eq(estadias.checkOut, false))
            })

            // TODO: Implement checkout hospedaje logic
            //TODO: cambiar el campo checkout de la estadia a true
            return { ok: true, msg: 'Hospedaje checkout correctamente' };
        } catch (e) {
            return { ok: false, msg: 'El checkout del hospedaje falló' }
        }
    })
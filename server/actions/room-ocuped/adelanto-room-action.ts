'use server';

import db from "@/server";
import { adelantoFormSchema } from "@/types/adelanto-form-schema";
import { actionClient } from "@/types/safe-action";

export const adelantoRoomAction = actionClient
    .inputSchema(adelantoFormSchema)
    .action(async ({ parsedInput: { id, cantidad } }) => {
        try {
            // verificar si la habitacion existe
            const roomExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, id),
            });

            if (!roomExiste) return {
                ok: false,
                msg: 'La habitacion no existe',
            };

        } catch (e) {
            return {
                ok: false,
                msg: 'Error al registrar adelanto',
            };
        }
    });

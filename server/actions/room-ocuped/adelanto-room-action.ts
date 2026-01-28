'use server';

import db from "@/server";
import { adelantoFormSchema } from "@/types/adelanto-form-schema";
import { actionClient } from "@/types/safe-action";

export const adelantoRoomAction = actionClient
    .inputSchema(adelantoFormSchema)
    .action(async ({ parsedInput: { id, cantidad } }) => {
        try {
            // verificar si la estadia existe
            const estadiaExiste = await db.query.estadia.findFirst({
                where: (estadia, { eq }) => eq(estadia.id, id),
            });

            if (!estadiaExiste) return {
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

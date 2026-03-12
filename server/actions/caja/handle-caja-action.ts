'use server';

import db from "@/server";
import { actionClient } from "@/types/safe-action";
import z from "zod";

export const handleCajaAction = actionClient
    .inputSchema(z.object({
        userId: z.string(),
        action: z.enum(['abierto', 'cerrado'])
    }))
    .action(async ({ parsedInput: { userId, action } }) => {
        try {
            //verificar si la caja esta cerrada
            const cajaAbierta = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto')
            })



        } catch (error) {

        }

    })
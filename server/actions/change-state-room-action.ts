'use server';

import { actionClient } from "@/types/safe-action";
import z from "zod";
import { auth } from "../auth";
import db from "..";
import { habitacion } from "../schema";
import { eq } from "drizzle-orm";

export const changeStateRoomAction = actionClient
    .inputSchema(z.object({
        idRoom: z.string(),
        estado: z.enum(['ocupado', 'libre', 'mantenimiento', 'reservado', 'limpieza'])
    }))
    .action(async ({ parsedInput: { idRoom, estado } }) => {
        // TODO: Implementar lógica para cambiar el estado de la habitación
        try {
            const session = await auth();
            if (!session?.user) return {
                success: false,
                message: 'Usuario no autenticado'
            };

            const userId = session.user.id;

            await db.update(habitacion).set({ estado }).where(eq(habitacion.id, idRoom));


            return {
                success: true,
                message: `El estado de la habitación cambio a: ${estado}`
            };
        } catch (e) {
            return {
                success: false,
                message: 'Error al cambiar el estado de la habitación'
            };
        }
    });
'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { users } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import z from "zod";

export const estadoUsuarioAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
        active: z.boolean(),
    }))
    .action(async ({ parsedInput: { id, active } }) => {
        // console.log(id);
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permisis para realizar esta operación' };
            // verficar si el usuario existe
            const user = await db.query.users.findFirst({
                where: (users, { eq }) => eq(users.id, id),
            })
            if (!user) return { ok: false, msg: 'Usuario no encontrado' };

            await db.update(users).set({
                is_active: active,
            }).where(eq(users.id, id));
            return { ok: true, msg: 'Usuario desactivado exitosamente' };
        } catch (e) {
            return { ok: false, msg: 'Error al desacxtivar al usuario' }
        }
    });
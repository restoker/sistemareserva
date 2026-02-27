'use server';

import { auth } from "@/server/auth";
import { actionClient } from "@/types/safe-action";
import z from "zod";

export const desactivarUsuarioAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
    }))
    .action(async ({ parsedInput: { id } }) => {
        console.log(id);
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permisis para realizar esta operación' };

            // TODO: Implementar lógica para desactivar usuario
            console.log('Desactivando usuario con id:', id);

            // Aquí iría la lógica para actualizar el usuario en la base de datos
            // Por ejemplo:
            // const user = await prisma.user.update({
            //   where: { id },
            //   data: { isActive: false }
            // });
            return { success: true, message: 'Usuario desactivado exitosamente' };
        } catch (e) {
            return { ok: false, msg: 'Error al desacxtivar al usuario' }
        }
    });
'use server';

import { auth } from "@/server/auth";
import { actionClient } from "@/types/safe-action";
import { z } from "zod";

export const deleteHospedajeAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
        habitacionId: z.string(),
    }))
    .action(async ({ parsedInput: { id, habitacionId } }) => {
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene autorización para esta operación' };
            const userId = session.user.id;
            // TODO: Implement delete hospedaje logic
            return { ok: true, msg: 'Hospedaje eliminado correctamente' };
        } catch (e) {
            return { ok: false, msg: 'El hospedaje fue cancelado' }
        }
    });

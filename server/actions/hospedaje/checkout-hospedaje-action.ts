'use server';

import { actionClient } from "@/types/safe-action";
import z from "zod";

export const checkoutHospedajeAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
        habitacionId: z.string(),
    }))
    .action(async ({ parsedInput: { id, habitacionId } }) => {
        try {

            // TODO: Implement checkout hospedaje logic
            return { ok: true, msg: 'Hospedaje checkout correctamente' };
        } catch (e) {
            return { ok: false, msg: 'El checkout del hospedaje falló' }
        }
    })
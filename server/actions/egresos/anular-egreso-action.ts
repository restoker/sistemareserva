'use server';

import db from "@/server";
import { egreso } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { revalidatePath } from "next/cache";
import z from "zod";

export const anularEgresoAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
    }))
    .action(async ({ parsedInput: { id } }) => {
        try {
            // revizar si el egreso existe
            const egresoExiste = db.query.egreso.findFirst({
                where: (egreso, { eq }) => eq(egreso.id, id)
            });

            if (!egresoExiste) return { ok: false, msg: 'El egreso no existe' }

            await db.update(egreso).set({
                estado: 'anulado'
            })
            revalidatePath('/dashboard/egresos');

            return { ok: true, msg: 'Egreso anulado correctamente' }
        } catch (error) {
            return { ok: false, msg: 'Error al anular el egreso' }
        }
    })
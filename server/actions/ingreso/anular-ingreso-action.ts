'use server';

import db from "@/server";
import { ingreso } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";

export const anularIngresoAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
    }))
    .action(async ({ parsedInput: { id } }) => {
        try {
            // verficar. si el ingreso existe
            const ingresoExiste = await db.query.ingreso.findFirst({
                where: (ingreso, { eq }) => eq(ingreso.id, id),
            });
            if (!ingresoExiste) return { ok: false, msg: 'El ingreso no existe' };
            // verificar si el ingreso esta anulado
            if (ingresoExiste.estado === 'anulado') return { ok: false, msg: 'El ingreso ya esta anulado' };
            await db.update(ingreso).set({
                estado: 'anulado',
            }).where(eq(ingreso.id, id));
            revalidatePath('/dashboard/ingresos');
            return { ok: true, msg: 'Ingreso anulado correctamente' };

        } catch (error) {
            return { ok: false, msg: 'No se pudo anular el ingreso' }
        }
    })

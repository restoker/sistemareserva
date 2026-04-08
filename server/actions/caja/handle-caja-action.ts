'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { caja } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";

export const handleCajaAction = actionClient
    .inputSchema(z.object({
        cajaId: z.string(),
        action: z.enum(['abierto', 'cerrado']),
        monto: z.number().optional(),
    }))
    .action(async ({ parsedInput: { cajaId, action, monto } }) => {
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permiso para esta operación' };
            //verificar si la caja esta cerrada
            const rol = session.user.role;
            const userId = session.user.id;
            if (rol !== 'admin') return { ok: false, msg: 'No tiene permiso para esta operación' };

            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq, and }) => and(eq(caja.estado, 'abierto'), eq(caja.id, cajaId))
            })

            if (!cajaExiste) return { ok: false, msg: 'La caja ingresada no existe' }

            // cerrar caja
            await db.update(caja).set({
                estado: 'cerrado',
                montoCierre: monto,
            }).where(eq(caja.id, cajaId));

            revalidatePath('/dashboard/caja');
            revalidatePath('/dashboard/ingresos');

            return { ok: true, msg: 'La caja fue cerrada' };

        } catch (error) {
            return { ok: false, msg: 'Error en el servidor' };
        }

    })
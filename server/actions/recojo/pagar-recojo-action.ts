'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { recojo } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import z from "zod";

export const pagarRecojoAction = actionClient
    .inputSchema(z.object({
        recojoId: z.string(),
    }))
    .action(async ({ parsedInput: { recojoId } }) => {

        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permiso para realizar esta operacion' };
            const userId = session.user.id;

            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, msg: 'La caja no existe' };

            const recojoExiste = await db.query.recojo.findFirst({
                where: (recojo, { eq }) => eq(recojo.id, recojoId),
            });

            if (!recojoExiste) return { ok: false, msg: 'El recojo no existe' };

            await db.update(recojo).set({
                cajaId: cajaExiste.id,
                isPaid: true,
            }).where(eq(recojo.id, recojoId));

            return { ok: true, msg: 'Recojo pagado' };

        } catch (e) {
            return { ok: false, msg: 'Error en el servidor' };
        }

    })


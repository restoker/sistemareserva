'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { estadia, habitacion } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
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

            const hospedajeExiste = await db.query.estadia.findFirst({
                where: (estadia, { eq }) => eq(estadia.id, id),
            });

            if (!hospedajeExiste) return { ok: false, msg: 'El hospedaje no existe' };

            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, habitacionId),
            });

            if (!habitacionExiste) return { ok: false, msg: 'La habitación no existe' };

            await db.update(estadia).set({
                estadia: 'cancelada',
            }).where(eq(estadia.id, id));

            await db.update(habitacion).set({
                estado: 'libre',
            }).where(eq(habitacion.id, habitacionId));
            // TODO: Implement delete hospedaje logic
            revalidatePath('/dashboard/recepcion');
            return { ok: true, msg: 'Hospedaje eliminado correctamente' };
        } catch (e) {
            return { ok: false, msg: 'El hospedaje fue cancelado' }
        }
    });

'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { estadia, habitacion, twoFactorTokens } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { object, z } from "zod";
import { generateTwoFactorToken, getTwoFactorTokenByEmail } from "../tokens";
import { sendTwoFactorTokenByEmail } from "../email";

export const deleteHospedajeAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
        habitacionId: z.string(),
        code: z.string().optional(),
    }))
    .action(async ({ parsedInput: { id, habitacionId, code = '' } }) => {
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene autorización para esta operación' };
            const userId = session.user.id;

            const hospedajeExiste = await db.query.estadia.findMany({
                where: (estadia, { eq }) => eq(estadia.habitacionId, habitacionId),
            });

            if (!hospedajeExiste) return { ok: false, msg: 'El hospedaje no existe' };

            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, habitacionId),
            });

            if (!habitacionExiste) return { ok: false, msg: 'La habitación no existe' };

            for await (const est of hospedajeExiste) {
                await db.update(estadia).set({
                    estadia: 'cancelada',
                    checkOut: true,
                }).where(eq(estadia.id, est.id));
            }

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

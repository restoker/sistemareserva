'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { caja } from "@/server/schema";
import { abrirCajaSchema } from "@/types/abrir-caja-schema";
import { actionClient } from "@/types/safe-action";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export const abrirCajaAction = actionClient
    .inputSchema(abrirCajaSchema)
    .action(async ({ parsedInput: { fecha, montoInicial } }) => {
        try {

            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permiso para realizar esta operación' };
            const userId = session.user.id;

            await db.insert(caja).values({
                montoApertura: montoInicial,
                userId: userId,
                estado: 'abierto' as 'abierto' | 'cerrado',
            });

            revalidatePath('/dashboard/caja');
            revalidatePath('/dashboard/market')

            return { ok: true, msg: 'La caja fue aperturada, correctamente' };

        } catch (error) {
            return { ok: false, msg: 'No se pudo aperturar la caja' }
        }
    })
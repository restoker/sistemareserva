'use server';

import { actionClient } from "@/types/safe-action";
import z from "zod";
import db from "..";
import { amenitiesHabitacion, habitacion } from "../schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const deleteHabitacionAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
    }))
    .action(async ({ parsedInput: { id } }) => {
        try {
            const existe = await db.query.habitacion.findFirst({ where: (habitacion, { eq }) => eq(habitacion.id, id) });
            if (!existe) return { ok: false, msg: 'La habitacion ingresada no existe' };
            await db.delete(amenitiesHabitacion).where(eq(amenitiesHabitacion.habitacionId, id));
            await db.delete(habitacion).where(eq(habitacion.id, id));
            revalidatePath('/dashboard/habitacion')
            return { ok: true, msg: 'Habitacion eliminada correctamente' };
        } catch (e) {
            console.log(e);
            return { ok: false, msg: 'Error al eliminar la habitacion' };
        }
    });
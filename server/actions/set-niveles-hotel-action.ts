'use server';

import { actionClient } from "@/types/safe-action";
import { setNivelHotelSchema } from "@/types/set-nivel-hotel-schema";
import db from "..";
import { nivelHotel } from "../schema";
import { revalidatePath } from "next/cache";

export const setNivelesHotelAction = actionClient
    .inputSchema(setNivelHotelSchema)
    .action(async ({ parsedInput: { nivel } }) => {
        try {
            if (nivel <= 0) return { ok: false, msg: 'El nivel de su hotel debe ser al menos de 1 piso' };
            if (isNaN(nivel)) return { ok: false, msg: 'El nivel de su hotel debe ser un número' };
            const nivelesHotel = await db.insert(nivelHotel).values({ nivel }).returning();
            revalidatePath("/dashboard/habitacion");
            return { ok: true, msg: 'Nivel guardado correctamente', data: nivelesHotel[0].id };
        } catch (e) {
            console.log(e);
            return { ok: false, msg: 'Error al guardar el nivel de su hotel' };
        }
    })
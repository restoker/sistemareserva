'use server';

import { crearTipoHabitacionSchema } from "@/types/crear-tipo-habitacion-schema";
import { actionClient } from "@/types/safe-action";
import db from "@/server";
import { tipoHabitacion } from "../schema";

export const crearTipoHabitacionAction = actionClient
    .inputSchema(crearTipoHabitacionSchema)
    .action(async ({ parsedInput: { nombre, imagen } }) => {

        if (nombre.trim().length === 0) return { ok: false, msg: 'Debe ingresar un nombre, sin espacios ni caracteres especiales' };

        try {
            const newTipoHabitacion = await db.insert(tipoHabitacion).values({
                nombre,
                imagenes: imagen,
            });
            return { ok: true, msg: 'Categoria de habitacion creada correctamente' }
        } catch (e) {
            // console.log(e);
            return { ok: false, msg: 'Error al crear la categoria de habitacion' }
        }

    })
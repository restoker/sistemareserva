'use server';

import { crearTipoHabitacionSchema } from "@/types/crear-tipo-habitacion-schema";
import { actionClient } from "@/types/safe-action";
import db from "@/server";
import { tipoHabitacion } from "../schema";
import { v2 as cloudinary } from 'cloudinary';
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
cloudinary.config(process.env.CLOUDINARY_URL ?? '');

export const crearTipoHabitacionAction = actionClient
    .inputSchema(crearTipoHabitacionSchema)
    .action(async ({ parsedInput: { nombre, imagen, id } }) => {
        if (nombre.trim().length === 0) return { ok: false, msg: 'Debe ingresar un nombre, sin espacios ni caracteres especiales' };

        try {
            if (!id) {
                const tipoHabitacionExistente = await db.query.tipoHabitacion.findFirst({ where: (tipoHabitacion, { eq }) => eq(tipoHabitacion.nombre, nombre) });
                if (tipoHabitacionExistente) return { ok: false, msg: 'La categoria de habitacion ya existe' };

                const nameSanitizer = nombre.trim().toLowerCase();
                if (imagen) {
                    const urlImage = await uploadImage(imagen[0]);
                    if (!urlImage) return { ok: false, msg: 'Error al subir la imagen' };
                    const newTipoHabitacion = await db.insert(tipoHabitacion).values({
                        nombre: nameSanitizer,
                        imagen: urlImage,
                    });
                } else {
                    const newTipoHabitacion = await db.insert(tipoHabitacion).values({
                        nombre: nameSanitizer,
                        imagen: '',
                    });
                }
                revalidatePath('/dashboard/habitacion');
                revalidatePath('/dashboard/categorias');
                return { ok: true, msg: 'Categoria de habitacion creada correctamente' }
            }

            // nombre: nombre.trim().toLowerCase(),
            // imagen: await uploadImage(imagen[0]),
            await db.update(tipoHabitacion).set({
                ...(nombre && { nombre: nombre.trim().toLowerCase() }),
                ...(imagen && { imagen: await uploadImage(imagen[0]) })
            }).where(eq(tipoHabitacion.id, id));
            revalidatePath('/dashboard/habitacion');
            revalidatePath('/dashboard/categorias');
            return { ok: true, msg: 'Categoria de habitacion actualizada correctamente' }
        } catch (e) {
            // console.log(e);
            return { ok: false, msg: 'Error al actualizar la categoria de habitacion' }
        }

    })


const uploadImage = async (image: File) => {
    try {
        const buffer = await image.arrayBuffer();
        const base64Image = Buffer.from(buffer).toString('base64');
        const result = await cloudinary.uploader.upload(`data:image/png;base64,${base64Image}`);
        return result.secure_url;
    } catch (e) {
        console.log(e);
        return null;
    }
}
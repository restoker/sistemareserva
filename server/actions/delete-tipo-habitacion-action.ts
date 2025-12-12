'use server';

import { actionClient } from "@/types/safe-action";
import z from "zod";
import db from "..";
import { tipoHabitacion } from "../schema";
import { eq } from "drizzle-orm";
import { v2 as cloudinary } from 'cloudinary';
import { revalidatePath } from "next/cache";
cloudinary.config(process.env.CLOUDINARY_URL ?? '');

// TODO, la imagen no se elimina en el cloudinary, hacer test

export const deleteTipoHabitacionAction = actionClient
    .inputSchema(z.object({
        id: z.uuid(),
    }))
    .action(async ({ parsedInput: { id } }) => {
        try {
            // verificar si el id de la categoria existe
            const categoriaExiste = await db.query.tipoHabitacion.findFirst({
                where: (tipoHabitacion, { eq }) => eq(tipoHabitacion.id, id),
            })
            if (!categoriaExiste) return { ok: false, msg: 'Categoria no encontrada' };
            if (categoriaExiste.imagen) await deleteImage(categoriaExiste.imagen);
            const roomDeleted = await db.delete(tipoHabitacion).where(eq(tipoHabitacion.id, id));
            revalidatePath('/dashboard/habitacion/categorias');
            return { ok: true, msg: 'Categoria eliminada correctamente' };
        } catch (error) {
            console.log(error);
            return { ok: false, msg: 'Error al eliminar la categoria' };
        }
    })

const deleteImage = async (publicId: string) => {
    try {
        const result = await cloudinary.uploader.destroy(publicId);
        console.log(result); // Expected result might show { result: 'ok' }
        return result;
    } catch (error) {
        console.error(error);
        throw new Error('Failed to delete image from Cloudinary');
    }
};
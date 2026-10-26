'use server';

import { actionClient } from "@/types/safe-action";
import { crearLugarSchema } from "@/types/crear-lugar-schema";
import db from "@/server";
import { lugarVenta } from "@/server/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { v2 as cloudinary } from 'cloudinary';
import { extractPublicId } from 'cloudinary-build-url';

cloudinary.config(process.env.CLOUDINARY_URL ?? '');

const getFileFromInput = (imgInput: unknown): File | null => {
    if (!imgInput) return null;
    if (typeof imgInput === 'object' && 'length' in imgInput && (imgInput as { length: number }).length > 0) {
        return (imgInput as unknown as File[])[0] as File;
    }
    if (typeof imgInput === 'object' && 'arrayBuffer' in imgInput) {
        return imgInput as File;
    }
    return null;
};

const uploadImage = async (image: File) => {
    try {
        const buffer = await image.arrayBuffer();
        const base64Image = Buffer.from(buffer).toString('base64');
        const result = await cloudinary.uploader.upload(`data:image/png;base64,${base64Image}`);
        return result.secure_url;
    } catch {
        return null;
    }
};

export const crearLugarAction = actionClient
    .inputSchema(crearLugarSchema)
    .action(async ({ parsedInput: { nombre, activo, id, imagen } }) => {
        try {
            if (id) {
                // verificar si el lugar existe
                const lugarExistente = await db.query.lugarVenta.findFirst({
                    where: (lugarVenta, { eq }) => eq(lugarVenta.id, id),
                });
                if (!lugarExistente) return { ok: false, msg: 'El lugar de venta no existe' };

                if (nombre) {
                    const lugarMismoNombre = await db.query.lugarVenta.findFirst({
                        where: (lugarVenta, { eq }) => eq(lugarVenta.nombre, nombre.toLowerCase()),
                    });
                    if (lugarMismoNombre && lugarMismoNombre.id !== id) {
                        return { ok: false, msg: 'El lugar de venta ya existe' };
                    }
                }

                let urlImage: string | undefined;
                const fileToUpload = getFileFromInput(imagen);
                if (fileToUpload) {
                    if (lugarExistente.imagen) {
                        try {
                            const publicIdImage = extractPublicId(lugarExistente.imagen);
                            await cloudinary.uploader.destroy(publicIdImage);
                        } catch {
                            // Ignorar si el publicId no es de cloudinary
                        }
                    }
                    const uploaded = await uploadImage(fileToUpload);
                    if (!uploaded) return { ok: false, msg: 'Error al subir la imagen' };
                    urlImage = uploaded;
                }

                await db.update(lugarVenta).set({
                    ...(nombre && { nombre: nombre.toLowerCase() }),
                    ...(activo !== undefined && { activo }),
                    ...(urlImage !== undefined && { imagen: urlImage }),
                }).where(eq(lugarVenta.id, id));
                revalidatePath('/dashboard/market/lugar');
                return { ok: true, msg: 'Lugar de venta actualizado correctamente' };
            }

            const lugar = await db.query.lugarVenta.findFirst({
                where: (lugarVenta, { eq }) => eq(lugarVenta.nombre, nombre.toLowerCase()),
            });

            if (lugar) return { ok: false, msg: 'El lugar de venta ya existe' };

            let urlImage = '';
            const fileToUpload = getFileFromInput(imagen);
            if (fileToUpload) {
                const uploaded = await uploadImage(fileToUpload);
                if (!uploaded) return { ok: false, msg: 'Error al subir la imagen' };
                urlImage = uploaded;
            }

            await db.insert(lugarVenta).values({
                nombre: nombre.toLowerCase(),
                activo: activo !== undefined ? activo : true,
                imagen: urlImage,
            });

            revalidatePath('/dashboard/market/lugar');

            return { ok: true, msg: 'Lugar de venta creado correctamente' };

        } catch {
            return { ok: false, msg: 'Error al crear el lugar de venta' };
        }
    });
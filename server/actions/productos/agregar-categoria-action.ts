'use server';

import db from "@/server";
import { categoriaProducto } from "@/server/schema";
import { agregarCategoriaSchema } from "@/types/agregar-categoria-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const agregarCategoriaProductAction = actionClient
    .inputSchema(agregarCategoriaSchema)
    .action(async ({ parsedInput: { nombre, activo, id } }) => {
        try {
            if (id) {
                const categoriaExiste = await db.query.categoriaProducto.findFirst({
                    where: (categoriaProducto, { eq }) => eq(categoriaProducto.id, id),
                });

                if (!categoriaExiste) return { ok: false, msg: 'Categoria no existe' };

                await db.update(categoriaProducto).set({
                    ...(nombre && { nombre: nombre.toLowerCase() }),
                    ...(typeof activo === 'boolean' && { activo }),
                }).where(eq(categoriaProducto.id, id));

                revalidatePath('/dashboard/market/categorias');
                return { ok: true, msg: 'Categoria actualizada correctamente' };
            }
            //verificar si el nombre de la categoria existe
            const categoriaExiste = await db.query.categoriaProducto.findFirst({
                where: (categoriaProducto, { eq }) => eq(categoriaProducto.nombre, nombre.toLowerCase()),
            });
            if (categoriaExiste) return { ok: false, msg: 'El nombre de la categoria ya existe' };
            await db.insert(categoriaProducto).values({
                nombre: nombre.toLowerCase(),
                activo: true,
            });
            revalidatePath('/dashboard/market/categorias');
            return { ok: true, msg: 'Categoria agregada correctamente' };
        } catch (e) {
            return { ok: false, msg: 'Error al agregar la categoria' }
        }
    })
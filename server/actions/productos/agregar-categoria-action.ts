'use server';

import db from "@/server";
import { categoriaProducto } from "@/server/schema";
import { agregarCategoriaSchema } from "@/types/agregar-categoria-schema";
import { actionClient } from "@/types/safe-action";
import { revalidatePath } from "next/cache";

export const agregarProducto = actionClient
    .inputSchema(agregarCategoriaSchema)
    .action(async ({ parsedInput: { nombre, activo, id } }) => {
        try {
            if (id) {
                const categoriaExiste = await db.query.categoriaProducto.findFirst({
                    where: (categoriaProducto, { eq }) => eq(categoriaProducto.id, id),
                });

                if (!categoriaExiste) return { ok: false, msg: 'Categoria no existe' };
            }
            //verificar si el nombre de la categoria existe
            const categoriaExiste = await db.query.categoriaProducto.findFirst({
                where: (categoriaProducto, { eq }) => eq(categoriaProducto.nombre, nombre.toLowerCase()),
            });

            if (categoriaExiste) return { ok: false, msg: 'El nombre de la categoria ya existe' };

            await db.insert(categoriaProducto).values({
                nombre,
                activo,
            });

            revalidatePath('/dashboard/market/categorias');

            return { ok: true, msg: 'Categoria agregada correctamente' };
        } catch (e) {
            return { ok: false, msg: 'Error al agregar la categoria' }
        }
    })
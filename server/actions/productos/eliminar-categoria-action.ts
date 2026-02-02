'use server';

import db from "@/server";
import { categoriaProducto } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";

export const eliminarCategoriaction = actionClient
    .inputSchema(z.object({
        id: z.uuid()
    }))
    .action(async ({ parsedInput: { id } }) => {
        try {
            const categoriaExiste = await db.query.categoriaProducto.findFirst({
                where: (categoriaProducto, { eq }) => eq(categoriaProducto.id, id),
            });

            if (!categoriaExiste) return { ok: false, msg: 'Ingrese datos validos para la eliminación' };

            await db.delete(categoriaProducto).where(eq(categoriaProducto.id, id))

            revalidatePath('/dashboard/market/categorias')
            return { ok: true, msg: 'La categoria fue eliminada' };
        } catch (e) {
            return { ok: false, msg: 'Error al eliminar la categoria' };
        }
    });
'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { producto } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";

export const eliminarProductoAction = actionClient
    .inputSchema(z.object({
        id: z.uuid(),
    }))
    .action(async ({ parsedInput: { id } }) => {
        // TODO: Implementar lógica para eliminar producto
        try {

            const session = await auth();
            const userId = session?.user.id;
            if (!session) return { ok: false, msg: 'No tiene autorización para realizar este tipo de operación' };

            const productoExiste = await db.query.producto.findFirst({
                where: (producto, { eq }) => eq(producto.id, id),
            });

            if (!productoExiste) return { ok: false, msg: 'El producto que desea eliminar no existe' };

            // await db.delete(producto).where(eq(producto.id, id));
            await db.update(producto).set({ activo: false }).where(eq(producto.id, id));

            revalidatePath('/dashboard/market/products');

            return { ok: true, msg: 'Producto eliminado correctamente' };

            // TODO: Implementar lógica para eliminar producto
        } catch (e) {
            return { ok: false, msg: 'Error al eliminar el producto' };
        }
    });
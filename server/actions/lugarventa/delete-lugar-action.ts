'use server';

import z from "zod";
import { actionClient } from "@/types/safe-action";
import db from "@/server";
import { lugarVenta } from "@/server/schema";
import { eq } from "drizzle-orm";
import { auth } from "@/server/auth";
import { revalidatePath } from "next/cache";


export const deleteLugarAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
    }))
    .action(async ({ parsedInput: { id } }) => {
        try {
            const session = await auth();
            if (!session?.user) return { ok: false, msg: 'No autenticado ❌' };
            const lugarExiste = await db.query.lugarVenta.findFirst({ where: (lugarVenta, { eq }) => eq(lugarVenta.id, id) });
            if (!lugarExiste) return { ok: false, msg: 'Lugar de venta no encontrado ❌' };
            // TODO: consultar esta aprte del codigo
            // if (session.user.role === 'admin' || session.user.role === 'superadmin') {
            //     const lugarEliminado = await db.delete(lugarVenta).where(eq(lugarVenta.id, id));
            //     return { ok: true, msg: 'Lugar de venta eliminado correctamente ✅' };
            // revalidatePath('/dashboard/market/lugar');
            // }
            await db.update(lugarVenta).set({
                activo: false,
            }).where(eq(lugarVenta.id, id));
            revalidatePath('/dashboard/market/lugar');
            return { ok: true, msg: 'Lugar de venta eliminado correctamente ✅' };
        } catch (e) {
            return { ok: false, msg: 'Error al eliminar el lugar de venta ❌' }
        }
    })
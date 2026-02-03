'use server';

import db from "@/server";
import { proveedores } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import z from "zod";

export const eliminarProveedorAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
    }))
    .action(async ({ parsedInput: { id } }) => {
        try {
            // verificar si el proveedor existe
            const proveedorEXiste = await db.query.proveedores.findFirst({
                where: (proveedores, { eq }) => eq(proveedores.id, id)
            })
            if (!proveedorEXiste) return { ok: false, msg: 'El proveedor no existe ❌' }

            await db.delete(proveedores).where(eq(proveedores.id, proveedorEXiste.id))
            return { ok: true, msg: 'Proveedor eliminado correctamente ✅' }


        } catch (e) {
            return { ok: false, msg: 'Error al eliminar el proveedor ❌' }
        }
    })
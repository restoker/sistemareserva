'use server';

import db from "@/server";
import { empresa } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";

export const deleteEmpresaAction = actionClient
    .inputSchema(z.object({
        id: z.string(),
    }))
    .action(async ({ parsedInput: { id } }) => {
        try {
            // verificar si la empresa existe
            const empresaExiste = await db.query.empresa.findFirst({
                where: (empresa, { eq }) => eq(empresa.id, id),
            });
            if (!empresaExiste) return { ok: false, msg: 'Empresa no existe ❌' };
            await db.update(empresa).set({
                isActive: false,
            }).where(eq(empresa.id, id));
            revalidatePath('/dashboard/empresa');
            return { ok: true, msg: 'Empresa eliminada correctamente ✅' };
        } catch (e) {
            return { ok: false, msg: 'Error al eliminar la empresa ❌' };
        }
    });
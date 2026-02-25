'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { ingreso } from "@/server/schema";
import { crearIngresoSchema } from "@/types/crear-ingreso-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const crearIngresoAction = actionClient
    .inputSchema(crearIngresoSchema)
    .action(async ({ parsedInput: { descripcion, monto, id, tipoPagoId } }) => {
        try {
            const session = await auth();
            const userId = session?.user.id;
            if (!session) return { ok: false, msg: "No puede realizar esta operación" };

            if (id) {
                await db.update(ingreso).set({
                    ...(descripcion && { descripcion }),
                    ...(monto && { monto }),
                    ...(tipoPagoId && { tipoPagoId }),
                }).where(eq(ingreso.id, id));
                revalidatePath('/dashboard/ingresos');
                return { ok: true, msg: "Ingreso actualizado exitosamente" };
            }

            await db.insert(ingreso).values({
                descripcion,
                monto,
                tipoPagoId,
                createdByUserId: userId,
                otros: true,
            });
            revalidatePath('/dashboard/ingresos');
            return { ok: true, msg: "Ingreso creado exitosamente" };
        } catch (e) {
            return { ok: false, msg: "Hubo un error al crear el ingreso" }
        }

    })
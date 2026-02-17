'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { egreso } from "@/server/schema";
import { crearEgresoSchema } from "@/types/crear-egreso-schema";
import { actionClient } from "@/types/safe-action";

export const crearEgresoAction = actionClient
    .inputSchema(crearEgresoSchema)
    .action(async ({ parsedInput: { id, descripcion, fecha, monto, motivo, numero, serie, tipo, fechaBoleta, estado } }) => {
        try {
            const session = await auth()
            if (!session) return { ok: false, msg: 'No puede realizar esta operacion :S' }
            if (id) {

            }
            const newEgreso = await db.insert(egreso).values({
                monto,
                motivo,
                descripcion,
            })

        } catch (e) {
            return { ok: false, msg: 'Error al crear el egreso' }
        }
    }) 
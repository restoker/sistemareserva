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
            const session = await auth();

            if (!session) return { ok: false, msg: 'No puede realizar esta operacion :S' };

            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, mag: 'No hay ninguna caja abierta' };

            if (id) {
                // verficar si el egreso existe
                const egresoExists = await db.query.egreso.findFirst({
                    where: (egreso, { eq }) => eq(egreso.id, id),
                });

                if (!egresoExists) return { ok: false, msg: 'El egreso no existe' }

                await db.update(egreso).set({
                    ...(monto && { monto }),
                    ...(motivo && { motivo }),
                    ...(descripcion && { descripcion }),
                    ...(fecha && { fecha }),
                    ...(numero && { numero }),
                    ...(serie && { serie }),
                    ...(tipo && { tipo }),
                    // ...(estado && { estado })
                });
            }

            await db.insert(egreso).values({
                monto,
                motivo,
                descripcion,
                cajaId: cajaExiste.id,
                ...(fecha && { fecha }),
                ...(numero && { numero }),
                ...(serie && { serie }),
                ...(tipo && { tipo: tipo.toLowerCase() }),
                createdByUserId: session.user.id,

            })

            return { ok: true, msg: 'Egreso creado correctamente' }

        } catch (e) {
            return { ok: false, msg: 'Error al crear el egreso' }
        }
    }) 
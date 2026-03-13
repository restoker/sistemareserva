'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { estadia, ingreso } from "@/server/schema";
import { adelantoFormSchema } from "@/types/adelanto-form-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const adelantoRoomAction = actionClient
    .inputSchema(adelantoFormSchema)
    .action(async ({ parsedInput: { id, monto, tipoPagoId, descripcion } }) => {
        // return { ok: true, msg: 'Todo bien 😎' };
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene autorización para esta operación' };
            const userId = session.user.id;
            // verificar si la estadia existe
            const estadiaExiste = await db.query.estadia.findFirst({
                where: (estadia, { eq }) => eq(estadia.id, id),
            });

            if (!estadiaExiste) return { ok: false, msg: 'La habitacion no existe' };
            //verificar si la caja existe
            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, mag: 'No hay ninguna caja abierta' };

            const adelantoActual = estadiaExiste.adelanto || 0;
            const nuevoAdelanto = Number(adelantoActual) + Number(monto);

            if (monto > (estadiaExiste.pago - estadiaExiste.adelanto!)) {
                return { ok: false, msg: 'No se puede registrar un adelanto mayor al pago restante' }
            }
            // const pago = estadiaExiste.pago;
            // const nuevoPago = Number(pago) - Number(cantidad);
            db.transaction(async (tx) => {
                await tx.update(estadia).set({
                    adelanto: nuevoAdelanto,
                    // pago: nuevoPago,
                }).where(eq(estadia.id, id));
                // crear ingreso
                await tx.insert(ingreso).values({
                    monto,
                    descripcion,
                    tipoPagoId,
                    cajaId: cajaExiste.id,
                    // createdAt: new Date(),
                    createdByUserId: userId,
                });
            })

            revalidatePath('/dashboard/recepcion/ocupado/');
            revalidatePath(`/dashboard/ingresos`);
            return { ok: true, msg: 'Adelanto registrado correctamente' }
        } catch (e) {
            return {
                ok: false,
                msg: 'Error al registrar adelanto',
            };
        }
    });

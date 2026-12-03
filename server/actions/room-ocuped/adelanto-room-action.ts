'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { adelantoHabitacion, comprobantePago, estadia, habitacionAlquiler, ingreso, tipoComprobantePago } from "@/server/schema";
import { adelantoFormSchema } from "@/types/adelanto-form-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const adelantoRoomAction = actionClient
    .inputSchema(adelantoFormSchema)
    .action(async ({ parsedInput: { id, monto, tipoPagoId, descripcion, tipoComprobanteId } }) => {
        // return { ok: true, msg: 'Todo bien 😎' };
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene autorización para esta operación' };
            const userId = session.user.id;
            // verificar si la estadia existe
            const estadiaExiste = await db.query.estadia.findFirst({
                where: (estadia, { eq }) => eq(estadia.id, id),
            });
            if (!estadiaExiste) return { ok: false, msg: 'La estancia no existe' };
            //verificar si la caja existe
            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, mag: 'No hay ninguna caja abierta' };

            const tipoComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                where: (tipoComprobante, { eq }) => eq(tipoComprobante.id, Number(tipoComprobanteId)),
            });

            if (!tipoComprobanteExiste) return { ok: false, mag: 'El tipo de comprobante no existe' };

            const estadiasHabitacion = await db.query.estadia.findFirst({
                where: (estadia, { eq, and }) => and(eq(estadia.id, estadiaExiste.id), eq(estadia.checkOut, false)),
            })

            const adelantoActual = estadiaExiste.adelanto;
            const nuevoAdelanto = Number(adelantoActual) + Number(monto);

            if (monto > (estadiaExiste.pago - estadiaExiste.adelanto!)) {
                return { ok: false, msg: 'No se puede registrar un adelanto mayor al pago restante' }
            }
            // const pago = estadiaExiste.pago;
            // const nuevoPago = Number(pago) - Number(cantidad);
            // db.transaction(async (tx) => {
            // for await (const est of estadiasHabitacion) {
            await db.update(estadia).set({
                adelanto: nuevoAdelanto,
                // pago: nuevoPago,
            }).where(eq(estadia.id, estadiaExiste.id));
            // }

            // crear ingreso
            await db.insert(ingreso).values({
                monto,
                descripcion,
                tipoPagoId,
                cajaId: cajaExiste.id,
                // createdAt: new Date(),
                createdByUserId: userId,
                isfromAdelanto: true,
            });

            // generar comprobante
            tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;

            await db.update(tipoComprobantePago).set({
                correlative: tipoComprobanteExiste.correlative,
            }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

            const newNumero = String(tipoComprobanteExiste.correlative).padStart(9, '0');

            const nuevoComprobante = await db.insert(comprobantePago).values({
                numero: newNumero,
                monto: Number(monto),
                estado: true,
                createdAt: new Date(),
                updateAt: new Date(),
                createdByUserId: userId,
                tipoComprobantePagoId: tipoComprobanteExiste.id,
            }).returning();

            await db.insert(adelantoHabitacion).values({
                monto,
                cajaId: cajaExiste.id,
                descripcion,
                tipoPagoId,
                roomId: estadiaExiste.habitacionId,
                estadiaId: estadiaExiste.id,
                createdByUserId: userId,
                comprobantePagoId: nuevoComprobante[0].id,
            })
            // })

            revalidatePath('/dashboard/recepcion/ocupado/');
            revalidatePath('dashboard/ingresos');
            return { ok: true, msg: 'Adelanto registrado correctamente' }
        } catch (e) {
            return {
                ok: false,
                msg: 'Error al registrar adelanto',
            };
        }
    });

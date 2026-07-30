'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { comprobantePago, recojo, tipoComprobantePago } from "@/server/schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";

export const pagarRecojoAction = actionClient
    .inputSchema(z.object({
        recojoId: z.string(),
        tipoPagoId: z.string(),
    }))
    .action(async ({ parsedInput: { recojoId, tipoPagoId } }) => {

        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permiso para realizar esta operacion' };
            const userId = session.user.id;

            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, msg: 'La caja no existe' };

            const recojoExiste = await db.query.recojo.findFirst({
                where: (recojo, { eq }) => eq(recojo.id, recojoId),
                with: {
                    reserva: {
                        with: {
                            habitacion: {
                                columns: {
                                    id: true,
                                }
                            }
                        }
                    }
                }
            });

            if (!recojoExiste) return { ok: false, msg: 'El recojo no existe' };

            const tipoComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                where: (tipoComprobante, { eq }) => eq(tipoComprobante.nombre, 'Ticket')
            });

            if (!tipoComprobanteExiste) return { ok: false, msg: 'El tipo de comprobante no existe' };

            const tipoPagoExiste = await db.query.tipoPago.findFirst({
                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoId)
            })

            if (!tipoPagoExiste) return { ok: false, msg: 'El tipo de pago no existe' };

            // generar el ticket de pago boleta de pago
            tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;

            await db.update(tipoComprobantePago).set({
                correlative: tipoComprobanteExiste.correlative,
            }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

            const newNumero = String(tipoComprobanteExiste.correlative).padStart(9, '0');

            const nuevoComprobante = await db.insert(comprobantePago).values({
                numero: newNumero,
                monto: recojoExiste.precio,
                estado: true,
                createdAt: new Date(),
                updateAt: new Date(),
                createdByUserId: userId,
                tipoComprobantePagoId: tipoComprobanteExiste.id,
            }).returning();

            await db.update(recojo).set({
                cajaId: cajaExiste.id,
                isPaid: true,
                comprobantePagoId: nuevoComprobante[0].id,
                roomId: recojoExiste.reserva!.habitacion.id,
            }).where(eq(recojo.id, recojoId));

            revalidatePath('/dashboard/reservas');

            return { ok: true, msg: 'Recojo pagado', ticketId: nuevoComprobante[0].id };

        } catch (e) {
            return { ok: false, msg: 'Error en el servidor' };
        }

    })


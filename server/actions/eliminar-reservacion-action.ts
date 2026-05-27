'use server';

import { actionClient } from "@/types/safe-action";
import z from "zod";
import db from "..";
import { auth } from "../auth";
import { adelantoHabitacion, comprobantePago, egreso, recojo, reserva, tipoComprobantePago } from "../schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const eliminarReservacionAction = actionClient
    .inputSchema(z.object({
        reservationId: z.string(),
        code: z.string().optional(),
    }))
    .action(async ({ parsedInput: { reservationId, code = '' } }) => {
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permiso para realizar esta operación' };

            // verificar si la reserva existe

            const reservaExiste = await db.query.reserva.findFirst({
                where: (reserva, { eq }) => eq(reserva.id, reservationId),
            });

            if (!reservaExiste) return { ok: false, msg: 'Reserva no encontrada' };

            const recivoExiste = await db.query.comprobantePago.findFirst({
                where: (comprobantePago, { eq }) => eq(comprobantePago.id, reservaExiste.comprobantePagoId!),
                with: {
                    tipoComprobantePago: {
                        columns: {
                            id: true,
                            nombre: true,
                            correlative: true,
                        }
                    }
                }
            });

            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, msg: 'No hay ninguna caja abierta' };
            // verificar si la reserva tien un recojo
            const recojoExiste = await db.query.recojo.findFirst({
                where: (recojo, { eq }) => eq(recojo.reservaId, reservaExiste.id)
            })

            // buscar si la reserva tiene adelanto
            const adelantoExiste = await db.query.adelantoHabitacion.findMany({
                where: (adelantoHabitacion, { eq }) => eq(adelantoHabitacion.reservaId, reservaExiste.id),
            });

            if (recojoExiste) {
                if (recojoExiste.isPaid) {
                    await db.insert(egreso).values({
                        monto: recojoExiste.precio,
                        cajaId: cajaExiste.id,
                        motivo: 'administrativo',
                        descripcion: 'Eliminación de reserva',
                    });
                    await db.delete(recojo).where(eq(recojo.id, recojoExiste.id));
                } else {
                    await db.delete(recojo).where(eq(recojo.id, recojoExiste.id));
                }
            }

            // TODO: eliminar los adelantos y restar a la caja
            if (adelantoExiste.length > 0) {
                for (const adelanto of adelantoExiste) {
                    // eliminar el adelanto
                    // await db.update(adelantoHabitacion).set({
                    //     activo: false,
                    // }).where(eq(adelantoHabitacion.reservaId, reservaExiste.id));
                    await db.delete(adelantoHabitacion).where(eq(adelantoHabitacion.id, adelanto.id));
                }
            }

            if (recojoExiste) {
                await db.delete(recojo).where(eq(recojo.id, recojoExiste.id));
            }

            //TODO: eliminar reserva
            if (session.user.role === 'admin' || session.user.role === 'encargado' || session.user.role === 'superadmin') {
                await db.delete(reserva).where(eq(reserva.id, reservaExiste.id));
                // eliminar el tipo de comprobante y rebertir el comprobange
                if (reservaExiste.comprobantePagoId) {
                    await db.delete(comprobantePago).where(eq(comprobantePago.id, reservaExiste.comprobantePagoId));
                    await db.update(tipoComprobantePago).set({
                        correlative: recivoExiste!.tipoComprobantePago.correlative - 1,
                    }).where(eq(tipoComprobantePago.id, recivoExiste!.tipoComprobantePagoId));
                }
            } else {
                return { ok: false, msg: 'No tiene permiso par realizar esta operación' };
            }

            revalidatePath('/dashboard/reservas/edit');
            revalidatePath('/dashboard/caja');
            return { ok: true, msg: 'La reserva se eliminó correctamente' };

        } catch (error) {
            // console.log(error);
            return { ok: false, msg: 'Error al eliminar la reserva' };
        }
    })
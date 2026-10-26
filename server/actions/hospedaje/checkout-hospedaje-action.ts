'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import {
    adelantoHabitacion,
    adicional,
    comprobantePago,
    estadia,
    habitacion,
    habitacionAlquiler,
    tipoComprobantePago,
    venta,
} from "@/server/schema";
import { checkoutSchema } from "@/types/checkout-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
// import z from "zod";

export const checkoutHospedajeAction = actionClient
    .inputSchema(checkoutSchema)
    .action(async ({ parsedInput: { extras, monto, metodoPagoId, nombreCompleto, numeroDocumento, telefono, tipoDocumentoId, direccion, discount = 0, roomId, isRoom, tipoComprobanteId } }) => {
        // console.log({ extras, monto, metodoPagoId, nombreCompleto, numeroDocumento, telefono, tipoDocumentoId, direccion, discount, roomId });
        // console.log(monto);
        // return { ok: true, msg: 'Todo bien' };
        try {
            if (monto < 0 || discount > monto) return { ok: false, msg: 'Data invalida' };
            const session = await auth();
            if (!session) return { ok: false, msg: 'No puede realizar esta operación' };
            const userId = session.user.id;
            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, msg: 'No hay ninguna caja abierta' };
            // verificar si la habitacion existe
            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, roomId!)
            });

            if (!habitacionExiste) return { ok: false, msg: 'La habitacion no existe' };

            const metodoPagoExiste = await db.query.tipoPago.findFirst({
                where: (tipoPago, { eq }) => eq(tipoPago.id, metodoPagoId)
            });
            if (!metodoPagoExiste) return { ok: false, msg: 'El metodo de pago no existe' };

            const isFaltaPagar = metodoPagoExiste.nombre.trim().toLowerCase() === 'falta pagar';

            let tipoComprobanteExiste = null;
            let tipoDocumentoExiste = null;

            if (!isFaltaPagar) {
                if (!tipoComprobanteId) {
                    return { ok: false, msg: 'El tipo de comprobante de pago es requerido' };
                }
                tipoComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                    where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.id, Number(tipoComprobanteId))
                });
                if (!tipoComprobanteExiste) return { ok: false, msg: 'El tipo de comprobante de pago no existe' };

                if (tipoDocumentoId) {
                    tipoDocumentoExiste = await db.query.tipoDocumento.findFirst({
                        where: (tipoDocumento, { eq }) => eq(tipoDocumento.id, tipoDocumentoId)
                    });
                    if (!tipoDocumentoExiste) return { ok: false, msg: 'El tipo de documento no existe' };
                }
            }

            const adelantosHabitacion = await db.query.adelantoHabitacion.findMany({
                where: (adelantoHabitacion, { eq, and }) => and(eq(adelantoHabitacion.roomId, roomId as string), eq(adelantoHabitacion.activo, true)),
            });

            const hospedajes = await db.query.estadia.findMany({
                where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, roomId as string), eq(estadia.checkOut, false)),
            });

            const currentEstadia = hospedajes[0];
            const totalAHabitacion = currentEstadia?.pago || 0;
            const deuda = totalAHabitacion - (currentEstadia?.adelanto || 0);

            const reservas = await db.query.reserva.findMany({
                where: (reserva, { ne, and, eq }) => and(ne(reserva.estado, 'cancelado'), ne(reserva.estado, 'tomado'), eq(reserva.habitacionId, roomId as string), and(eq(reserva.fechaEntrada, startOfToday), eq(reserva.fechaEntrada, endOfToday))),
            });

            const adicionalesRoom = await db.query.adicional.findMany({
                where: (adicional, { eq, and }) => and(eq(adicional.habitacionId, roomId as string), eq(adicional.isActive, true)),
            });

            // verificar si hay una reserva para le dia de hoy
            const startOfToday = new Date();
            startOfToday.setHours(0, 0, 0, 0);

            const endOfToday = new Date();
            endOfToday.setHours(23, 59, 59, 999);

            if (isRoom) {
                if (hospedajes.length > 0) {
                    for await (const hosp of hospedajes) {
                        await db.update(estadia).set({
                            checkOut: true,
                            estadoPago: isFaltaPagar ? 'pendiente' : 'pagado',
                            modifiedByUserId: userId,
                        }).where(eq(estadia.id, hosp.id));
                    }
                    for await (const adelanto of adelantosHabitacion) {
                        await db.update(adelantoHabitacion).set({
                            activo: false,
                        }).where(eq(adelantoHabitacion.id, adelanto.id));
                    }

                    if (adicionalesRoom.length === 0 || adicionalesRoom.length === extras.length) {
                        // cambiar el estado dela habitación
                        await db.update(habitacion).set({
                            estado: 'libre',
                        }).where(eq(habitacion.id, roomId as string));
                    }
                }
            }

            let totalExtras = 0;

            if (extras.length > 0) {
                for await (const extra of extras) {
                    if (!extra) continue;
                    const ext = await db.query.adicional.findFirst({
                        where: (adicional, { eq }) => eq(adicional.id, extra as string),
                        with: {
                            venta: {
                                columns: {
                                    id: true,
                                }
                            }
                        }
                    });
                    // actualizar el tipo de pago de los extras
                    if (!ext) return { ok: false, msg: 'Un adicional no existe' };
                    await db.update(venta).set({
                        tipoDePagoId: metodoPagoExiste.id,
                        ...(isFaltaPagar ? {} : { isTemporal: false }),
                    }).where(eq(venta.id, ext.venta.id));
                    totalExtras += Number(ext.total);
                }

                if (totalAHabitacion === 0 && adicionalesRoom.length === extras.length) {
                    await db.update(habitacion).set({
                        estado: 'limpieza',
                    }).where(eq(habitacion.id, roomId as string));
                }
            }

            let comprobanteId: number | null = null;

            if (!isFaltaPagar && tipoComprobanteExiste) {
                tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;

                await db.update(tipoComprobantePago).set({
                    correlative: tipoComprobanteExiste.correlative,
                }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

                const newNumero = String(tipoComprobanteExiste.correlative).padStart(9, '0');

                const totalHospedaje = isRoom ? totalAHabitacion : 0;
                const totalMontoComprobante = totalExtras + totalHospedaje;

                const nuevoComprobante = await db.insert(comprobantePago).values({
                    numero: newNumero,
                    monto: totalMontoComprobante,
                    estado: true,
                    createdAt: new Date(),
                    updateAt: new Date(),
                    createdByUserId: userId,
                    tipoComprobantePagoId: tipoComprobanteExiste.id,
                    ...(direccion && { direccion }),
                    ...(telefono && { telefono }),
                    ...(numeroDocumento && { numeroDocumento }),
                    ...(nombreCompleto && { nombre: nombreCompleto }),
                    ...(tipoDocumentoExiste && { tipoDocumentoId: tipoDocumentoExiste.id }),
                }).returning();

                comprobanteId = nuevoComprobante[0].id;

                const habitacionAlquilerId = await db.insert(habitacionAlquiler).values({
                    comprobantePagoId: nuevoComprobante[0].id,
                    createdAt: new Date(),
                    updateAt: new Date(),
                    createdByUserId: userId,
                    descuento: discount ?? 0,
                    habitacionId: habitacionExiste.id,
                    recivio: monto - discount,
                    tipoPagoId: metodoPagoExiste.id,
                    total: totalMontoComprobante,
                    cajaId: cajaExiste.id,
                }).returning();

                // cambiar el estado de los adicionales y agregar el id del habitacionAlquiler
                for await (const extra of extras) {
                    if (!extra) continue;
                    const ext = await db.query.adicional.findFirst({
                        where: (adicional, { eq }) => eq(adicional.id, extra as string),
                    });
                    if (!ext) return { ok: false, msg: 'Data corrupta' };
                    await db.update(adicional).set({
                        habitacionAlquilerId: habitacionAlquilerId[0].id,
                        isActive: false,
                        isPaid: true,
                        estadiaId: null,
                    }).where(eq(adicional.id, ext.id));
                }
            } else {
                // Cuando el método de pago es "Falta pagar", NO se genera ningún tipo de comprobante.
                // Se actualizan los adicionales marcándolos como pendientes de pago y asignando el estadiaId correspondiente.
                for await (const extra of extras) {
                    if (!extra) continue;
                    const ext = await db.query.adicional.findFirst({
                        where: (adicional, { eq }) => eq(adicional.id, extra as string),
                    });
                    if (!ext) return { ok: false, msg: 'Data corrupta' };
                    await db.update(adicional).set({
                        isActive: false,
                        isPaid: false,
                        estadiaId: currentEstadia?.id || null,
                    }).where(eq(adicional.id, ext.id));
                }
            }

            revalidatePath('/dashboard/reservas');
            revalidatePath('/dashboard/recepcion');
            revalidatePath('/dashboard/recepcion/ocupado', 'page');
            revalidatePath('/dashboard/porcobrar');

            return {
                ok: true,
                msg: 'El checkout se realizó correctamente',
                ...(comprobanteId ? { comprobanteId } : {}),
            };
        } catch (e) {
            console.error('Error en checkout hospedaje:', e);
            return { ok: false, msg: 'El checkout del hospedaje falló' };
        }
    })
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

            if (!cajaExiste) return { ok: false, mag: 'No hay ninguna caja abierta' };
            // verificar si la habitacion existe
            const habitacionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, roomId!)
            });

            if (!habitacionExiste) return { ok: false, msg: 'La habitacion no existe' };

            const tipoComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.id, Number(tipoComprobanteId))
            });
            if (!tipoComprobanteExiste) return { ok: false, msg: 'El tipo de comprobante de pago no existe' };

            const metodoPagoExiste = await db.query.tipoPago.findFirst({
                where: (tipoPago, { eq }) => eq(tipoPago.id, metodoPagoId)
            });
            if (!metodoPagoExiste) return { ok: false, msg: 'El metodo de pago no existe' };

            const tipoDocumentoExiste = await db.query.tipoDocumento.findFirst({
                where: (tipoDocumento, { eq }) => eq(tipoDocumento.id, tipoDocumentoId)
            });

            if (!tipoDocumentoExiste) return { ok: false, msg: 'El tipo de documento no existe' };

            const adelantosHabitacion = await db.query.adelantoHabitacion.findMany({
                where: (adelantoHabitacion, { eq, and }) => and(eq(adelantoHabitacion.id, roomId as string), eq(adelantoHabitacion.activo, true)),
            });

            const hospedajes = await db.query.estadia.findMany({
                where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, roomId as string), eq(estadia.checkOut, false)),
            });

            const totalAHabitacion = hospedajes[0].pago || 0;

            const deuda = totalAHabitacion - (hospedajes[0].adelanto || 0);

            const adicionalesRoom = await db.query.adicional.findMany({
                where: (adicional, { eq, and }) => and(eq(adicional.habitacionId, roomId as string), eq(adicional.isActive, true)),
            });

            // verificar si hay una reserva para le dia de hoy
            const startOfToday = new Date();
            startOfToday.setHours(0, 0, 0, 0);

            const endOfToday = new Date();
            endOfToday.setHours(23, 59, 59, 999);
            const reservas = await db.query.reserva.findMany({
                where: (reserva, { ne, and, eq }) => and(ne(reserva.estado, 'cancelado'), ne(reserva.estado, 'tomado'), eq(reserva.habitacionId, roomId as string), and(eq(reserva.fechaEntrada, startOfToday), eq(reserva.fechaEntrada, endOfToday))),

            });

            // console.log(totalAHabitacion);
            // console.log(adicionalesRoom);
            // console.log(monto);
            // console.log(discount);
            // return { ok: true, msg: 'Todo bien :D' };
            if (isRoom) {
                const total = hospedajes[0].pago - (hospedajes[0].adelanto || 0);
                if (hospedajes.length > 0 && total === monto) {
                    for await (const hosp of hospedajes) {
                        await db.update(estadia).set({
                            checkOut: true,
                            estadoPago: 'pagado',
                            modifiedByUserId: userId,
                        }).where(eq(estadia.id, hosp.id));
                    }
                    for await (const adelanto of adelantosHabitacion) {
                        await db.update(adelantoHabitacion).set({
                            activo: false,
                        }).where(eq(adelantoHabitacion.id, adelanto.id));
                    }

                    if (adicionalesRoom.length === 0) {
                        // cambiar el estado dela habitación
                        await db.update(habitacion).set({
                            estado: 'limpieza',
                        }).where(eq(habitacion.id, roomId as string));
                    }
                    // // crear ingreso
                    // await db.insert(ingreso).values({
                    //     monto: hospedajes[0].pago - hospedajes[0].adelanto! - Number(discount),
                    //     descripcion: 'Checkout de habitación',
                    //     tipoPagoId: metodoPagoId,
                    //     cajaId: cajaExiste.id,
                    //     createdByUserId: userId,
                    // });

                }
                // TODO: crear el recivo del pago
                // crear el ingreso
            }

            // let extrasArray = [];
            let totalExtras = 0;

            if (extras.length > 0) {
                // const extrasPromise = extras.map(extra => {
                //     return db.query.adicional.findFirst({
                //         where: (adicional, { eq }) => eq(adicional.id, extra as string),
                //         columns: {
                //             id: true
                //         }
                //     })
                // });
                // const extrasArray = await Promise.all(extrasPromise);
                for await (const extra of extras) {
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
                    }).where(eq(venta.id, ext.venta.id));
                    totalExtras += Number(ext.total);
                }

                if (totalAHabitacion === 0 && adicionalesRoom.length === extras.length) {
                    // crear el comprobante de pago
                    await db.update(habitacion).set({
                        estado: 'limpieza',
                    }).where(eq(habitacion.id, roomId as string));
                }
            }

            tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;

            await db.update(tipoComprobantePago).set({
                correlative: tipoComprobanteExiste.correlative,
            }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

            const newNumero = String(tipoComprobanteExiste.correlative).padStart(9, '0');

            const nuevoComprobante = await db.insert(comprobantePago).values({
                numero: newNumero,
                monto: totalExtras + totalAHabitacion,
                estado: true,
                createdAt: new Date(),
                updateAt: new Date(),
                createdByUserId: userId,
                tipoComprobantePagoId: tipoComprobanteExiste.id,
                ...(direccion && { direccion }),
                ...(telefono && { telefono }),
                ...(numeroDocumento && { numeroDocumento }),
                ...(nombreCompleto && { nombre: nombreCompleto }),
                ...(tipoDocumentoId && { tipoDocumentoId: tipoDocumentoExiste.id }),
            }).returning();

            const habitacionAlquilerId = await db.insert(habitacionAlquiler).values({
                comprobantePagoId: nuevoComprobante[0].id,
                createdAt: new Date(),
                updateAt: new Date(),
                createdByUserId: userId,
                descuento: discount ?? 0,
                habitacionId: habitacionExiste.id,
                recivio: monto - discount,
                tipoPagoId: metodoPagoExiste.id,
                total: (totalExtras + totalAHabitacion) as number,
                cajaId: cajaExiste.id,
            }).returning()
            // cambiar el estado de los adicionales y agregar el id del habitacionAlquiler
            for await (const extra of extras) {
                const ext = await db.query.adicional.findFirst({
                    where: (adicional, { eq }) => eq(adicional.id, extra as string),
                });
                if (!ext) return { ok: false, msg: 'Data corrupta' };
                await db.update(adicional).set({
                    habitacionAlquilerId: habitacionAlquilerId[0].id,
                    isActive: false,
                }).where(eq(adicional.id, ext.id));
            }
            // TODO: Implement checkout hospedaje logic
            revalidatePath('/dashboard/reservas')
            revalidatePath('/dashboard/recepcion')
            revalidatePath('/dashboard/recepcion/ocupado', 'page');
            //TODO: cambiar el campo checkout de la estadia a true
            return { ok: true, msg: 'El checkout se realizó correctamente', comprobanteId: nuevoComprobante[0].id };
        } catch (e) {
            return { ok: false, msg: 'El checkout del hospedaje falló' }
        }
    })
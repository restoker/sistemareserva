'use server';

import { crearReservaSchema } from "@/types/crear-reserva-schema";
import { actionClient } from "@/types/safe-action";
import db from "..";
import { adelantoHabitacion, caja, clienteReservante, comprobantePago, egreso, ingreso, recojo, reserva, tipoComprobantePago } from "../schema";
import { auth } from "../auth";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
//calcular la data mayor a las 4:59 am
//checkout 10 a.m
//checkin 11 a.m
// early de 5 a 11 a.m
// late de 12 a 19

export const crearReservaAction = actionClient
    .inputSchema(crearReservaSchema)
    .action(async ({ parsedInput: { nombreCompleto, tipoDocumentoId, numeroDocumento, telefono, email, precioRecojo, adelanto, direccion, horaRecojo, observation, total, habitacionId, dataRange, id, tipoPagoId, fechaEntrada, fechaSalida, horaRecojoNormlz, cancelado, indice, duracion, precioHabitacion, color, esConRecojo, recojoPagado, tipoPagoRecojoId } }) => {
        // console.log('Creating reservation with data:', { nombreCompleto, tipoDocumentoId, numeroDocumento, telefono, email, precioRecojo, adelanto, direccion, horaRecojo, observation });
        // console.log({recojoPagado});
        // console.log({esConRecojo});
        // agregar los ingresos a la caja
        // const date = new Date(horaRecojo!.hour, horaRecojo!.minute);
        // return { ok: true, msg: 'Reserva creada correctamente', formattedTime };
        // return { ok: true, msG: 'Todo bien :D' }
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'No tiene permiso para realizar esta operación' };
            const userReservanteId = session.user.id;

            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto')
            });
            if (!cajaExiste) return { ok: false, msg: 'La caja no existe' };

            const habitaionExiste = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, habitacionId)
            });

            if (!habitaionExiste) return { ok: false, msg: 'La habitación ingresada no existe' };

            const tipoPagoExiste = await db.query.tipoPago.findFirst({
                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoId),
            })

            if (!tipoPagoExiste) return { ok: false, msg: 'El tipo de pago seleccionado no existe' };

            const tipoComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.nombre, 'Boleta')
            });

            if (!tipoComprobanteExiste) return { ok: false, msg: 'El tipo de comprobante de pago no existe' };
            // return { ok: true, msg: 'Reserva creada correctamente' }
            // TODO: Implement reservation creation logic
            // return { ok: true, msg: 'Reserva creada correctamente' }
            // verficar si el usuario existe
            const usuarioExiste = await db.query.clienteReservante.findFirst({
                where: (clienteReservante, { eq }) => eq(clienteReservante.numeroDocumento, numeroDocumento),
            });
            // const { start, end } = dataRange;
            // const fechaEntradaNormalized = new Date(Number(start.year), Number(start.month), Number(start.day), Number(start.hour), Number(start.minute), 0);
            // const fechaSalidaNormalized = new Date(Number(end.year), Number(end.month), Number(end.day), Number(end.hour), Number(end.minute), 0);
            // const fechaRecojoNormalized = new Date(Number(start.year), Number(start.month), Number(start.day), Number(horaRecojo?.hour), Number(horaRecojo?.minute), 0);
            // return { ok: true, msg: 'Reserva creadad exitosdamente' }
            let estadoReserva: 'no-confirmado' | 'confirmado' | 'confirmado-recojo' | 'cancelado' = 'no-confirmado';

            if (id) {
                const reservaExiste = await db.query.reserva.findFirst({
                    where: (reserva, { eq }) => eq(reserva.id, id)
                })
                if (!reservaExiste) return { ok: false, msg: 'La reserva seleccionada no existe' };

                const recojoExiste = await db.query.recojo.findFirst({
                    where: (recojo, { eq }) => eq(recojo.reservaId, id)
                })

                if (!usuarioExiste) return { ok: false, msg: 'Usuario no encontrado' };
                if (cancelado) {
                    await db.delete(reserva).where(eq(reserva.id, id));
                    return { ok: true, msg: 'Reserva cancelada correctamente' };
                }
                if (adelanto > 0 && precioRecojo > 0) {
                    estadoReserva = 'confirmado-recojo';
                } else if (adelanto > 0 && precioRecojo === 0) {
                    estadoReserva = 'confirmado';
                }

                await db.update(clienteReservante).set({
                    ...(nombreCompleto && { nombreCompleto: nombreCompleto }),
                    ...(telefono && { telefono: telefono.toString() }),
                    ...(direccion && { direccion: direccion }),
                    ...(email && { email: email.toLowerCase() }),
                }).where(eq(clienteReservante.id, usuarioExiste.id));
                //actualizar la reserva
                await db.update(reserva).set({
                    ...(precioHabitacion && { precioAcordado: Number(precioHabitacion) }),
                    ...(duracion && { duracion: Number(duracion) }),
                    ...(color && { color: color }),
                    ...(indice && { indice: Number(indice) }),
                    ...(fechaEntrada && { fechaEntrada: fechaEntrada }),
                    ...(fechaSalida && { fechaSalida: fechaSalida }),
                    ...(horaRecojoNormlz && { horaRecojo: horaRecojoNormlz }),
                    ...(estadoReserva && { estado: estadoReserva }),
                    ...(total && { pago: total }),
                    // ...(total && { pago: (dataRange.end.hour >= 12 && dataRange.end.hour <= 18) || (dataRange.start.hour >= 5 && dataRange.start.hour < 10) ? Number(total) + precioHabitacion / 2 : (dataRange.end.hour >= 19 && dataRange.end.hour <= 23) || (dataRange.start.hour >= 1 && dataRange.start.hour <= 4) ? Number(total + precioHabitacion) : Number(total) }),
                    ...(adelanto && { adelanto: adelanto }),
                    ...(precioRecojo && { precioRecojo: precioRecojo }),
                }).where(eq(reserva.id, id));

                if (recojoExiste) {
                    if (esConRecojo) {
                        // if (recojoPagado === undefined) {
                        //     await db.update(recojo).set({
                        //         ...(precioRecojo && { precio: Number(precioRecojo) }),
                        //         ...(horaRecojoNormlz && { hora: horaRecojoNormlz }),
                        //     }).where(eq(recojo.id, recojoExiste.id));
                        // } else {

                        let tipoPagoRecojoExiste;
                        if (tipoPagoRecojoId && recojoPagado && tipoPagoRecojoId.trim().length > 0) {
                            tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId),
                            });
                        }

                        await db.update(recojo).set({
                            ...(precioRecojo && { precio: Number(precioRecojo) }),
                            ...(horaRecojoNormlz && { hora: horaRecojoNormlz }),
                            ...(recojoPagado !== undefined && { isPaid: recojoPagado }),
                            ...(recojoPagado !== undefined && { cajaId: recojoPagado ? cajaExiste.id : null }),
                            ...(recojoPagado !== undefined && { tipoPagoId: recojoPagado && tipoPagoRecojoExiste ? tipoPagoRecojoExiste.id : null }),
                        }).where(eq(recojo.id, recojoExiste.id));

                        if (recojoPagado !== undefined && !recojoPagado) {
                            // TODO: quitar del saldo actual de la caja, si el cliente pide que se le devuelva su pago por recojo
                            // crear egreso
                            await db.insert(egreso).values({
                                descripcion: "Reembolso de recojo",
                                monto: Number(precioRecojo),
                                cajaId: cajaExiste.id,
                                motivo: "caja-fuerte",

                            })
                        }
                        // TODO: quitar del saldo actual de la caja, si el cliente pide que se le devuelva su pago por recojo
                        // await db.update(caja).set({

                        // })

                        // }
                    } else {
                        await db.delete(recojo).where(eq(recojo.id, recojoExiste.id));
                    }
                }

                revalidatePath('/dashboard/reservas');
                return { ok: true, msg: 'Reserva actualizada correctamente' };
            }

            if (!usuarioExiste) {
                let estadoReserva: 'no-confirmado' | 'confirmado' | 'confirmado-recojo' | 'cancelado' = 'no-confirmado';
                if (adelanto > 0 && precioRecojo > 0) {
                    estadoReserva = 'confirmado-recojo';
                } else if (adelanto > 0) {
                    estadoReserva = 'confirmado';
                }

                if (adelanto > 0) {
                    tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;

                    await db.update(tipoComprobantePago).set({
                        correlative: tipoComprobanteExiste.correlative,
                    }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

                    const newNumero = String(tipoComprobanteExiste.correlative).padStart(9, '0');

                    const nuevoComprobante = await db.insert(comprobantePago).values({
                        numero: newNumero,
                        monto: adelanto,
                        estado: true,
                        createdAt: new Date(),
                        updateAt: new Date(),
                        createdByUserId: userReservanteId,
                        tipoComprobantePagoId: tipoComprobanteExiste.id,
                    }).returning();

                    const newClienteReservante = await db.insert(clienteReservante).values({
                        nombreCompleto: nombreCompleto,
                        telefono: telefono.toString(),
                        numeroDocumento: numeroDocumento,
                        tipoDocumentoId: tipoDocumentoId,
                        habitualidad: 1,
                        ...(direccion && { direccion }),
                        ...(email && { email: email.toLowerCase() }),
                        // habitacionId: habitacionId,
                    }).returning();

                    // TODO: crear la reserva
                    const newReserva = await db.insert(reserva).values({
                        habitacionId: habitacionId,
                        tipoPagoId: tipoPagoId,
                        userId: userReservanteId,
                        clienteReservanteId: newClienteReservante[0].id,
                        // pago: (dataRange.end.hour >= 12 && dataRange.end.hour <= 18) || (dataRange.start.hour >= 5 && dataRange.start.hour < 10) ? Number(total) + precioHabitacion / 2 : (dataRange.end.hour >= 19 && dataRange.end.hour <= 23) || (dataRange.start.hour >= 1 && dataRange.start.hour <= 4) ? Number(total + precioHabitacion) : Number(total),
                        pago: Number(total),
                        adelanto: Number(adelanto),
                        estado: estadoReserva,
                        fechaEntrada: fechaEntrada as Date,
                        fechaSalida: fechaSalida as Date,
                        indice: Number(indice),
                        precioAcordado: Number(precioHabitacion),
                        color: color,
                        duracion: Number(duracion),
                        comprobantePagoId: nuevoComprobante[0].id,
                        ...(precioRecojo > 0 && { precioRecojo: Number(precioRecojo) }),
                        ...(precioRecojo > 0 && { horaRecojo: horaRecojoNormlz }),
                        ...(observation && { observacion: observation }),
                        ...(direccion && { direccion: direccion }),
                    }).returning();

                    if (esConRecojo) {

                        let tipoPagoRecojoExiste;
                        if (tipoPagoRecojoId && recojoPagado && tipoPagoRecojoId.trim().length > 0) {
                            tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId),
                            });
                        }
                        // crear recojo
                        await db.insert(recojo).values({
                            precio: precioRecojo as number,
                            // cliente: '',
                            observacion: observation || 'Recojo sin ninguna observación',
                            reservaId: newReserva[0].id,
                            hora: horaRecojoNormlz!,
                            roomId: habitaionExiste.id,
                            isPaid: recojoPagado!,
                            ...(!!recojoPagado && { cajaId: cajaExiste.id }),
                            ...(!!recojoPagado && tipoPagoRecojoExiste && { tipoPagoId: tipoPagoRecojoExiste.id }),
                        });
                    }

                    await db.insert(ingreso).values({
                        monto: adelanto,
                        descripcion: `Adelanto de la ${habitaionExiste.nombre}`,
                        tipoPagoId: tipoPagoExiste.id,
                        createdByUserId: userReservanteId,
                        cajaId: cajaExiste.id,
                    });

                    // Crear adelanto
                    await db.insert(adelantoHabitacion).values({
                        roomId: habitacionId,
                        monto: Number(adelanto),
                        cajaId: cajaExiste.id,
                        descripcion: 'Adelanto por reservación',
                        tipoPagoId: tipoPagoExiste.id,
                        createdByUserId: userReservanteId,
                        reservaId: newReserva[0].id,
                    });

                    revalidatePath('/dashboard/reservas');
                    return { ok: true, msg: 'Reserva creada correctamente' };
                }
                // crear nuevo usuario
                const newClienteReservante = await db.insert(clienteReservante).values({
                    nombreCompleto: nombreCompleto,
                    telefono: telefono.toString(),
                    numeroDocumento: numeroDocumento,
                    tipoDocumentoId: tipoDocumentoId,
                    habitualidad: 1,
                    ...(direccion && { direccion }),
                    ...(email && { email: email.toLowerCase() }),
                    // habitacionId: habitacionId,
                }).returning();

                // TODO: crear la reserva
                const newReserva = await db.insert(reserva).values({
                    habitacionId: habitacionId,
                    tipoPagoId: tipoPagoId,
                    userId: userReservanteId,
                    clienteReservanteId: newClienteReservante[0].id,
                    // pago: (dataRange.end.hour >= 12 && dataRange.end.hour <= 18) || (dataRange.start.hour >= 5 && dataRange.start.hour < 10) ? Number(total) + precioHabitacion / 2 : (dataRange.end.hour >= 19 && dataRange.end.hour <= 23) || (dataRange.start.hour >= 1 && dataRange.start.hour <= 4) ? Number(total + precioHabitacion) : Number(total),
                    pago: Number(total),
                    adelanto: Number(adelanto),
                    estado: estadoReserva,
                    fechaEntrada: fechaEntrada as Date,
                    fechaSalida: fechaSalida as Date,
                    indice: Number(indice),
                    precioAcordado: Number(precioHabitacion),
                    color: color,
                    duracion: Number(duracion),
                    ...(precioRecojo > 0 && { precioRecojo: Number(precioRecojo) }),
                    ...(precioRecojo > 0 && { horaRecojo: horaRecojoNormlz }),
                    ...(observation && { observacion: observation }),
                    ...(direccion && { direccion: direccion }),
                }).returning();

                if (esConRecojo) {

                    let tipoPagoRecojoExiste;
                    if (tipoPagoRecojoId && recojoPagado && tipoPagoRecojoId.trim().length > 0) {
                        tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                            where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId),
                        });
                    }
                    // crear recojo
                    await db.insert(recojo).values({
                        precio: precioRecojo as number,
                        // cliente: '',
                        observacion: observation || 'Recojo sin ninguna observación',
                        reservaId: newReserva[0].id,
                        hora: horaRecojoNormlz!,
                        roomId: habitaionExiste.id,
                        isPaid: recojoPagado!,
                        ...(!!recojoPagado && { cajaId: cajaExiste.id }),
                        ...(!!recojoPagado && tipoPagoRecojoExiste && { tipoPagoId: tipoPagoRecojoExiste.id }),
                    });
                }
                // Crear adelanto
                // if (adelanto > 0) {
                //     await db.insert(adelantoHabitacion).values({
                //         roomId: habitacionId,
                //         monto: Number(adelanto),
                //         cajaId: cajaExiste.id,
                //         descripcion: 'Adelanto por reservación',
                //         tipoPagoId: tipoPagoExiste.id,
                //         createdByUserId: userReservanteId,
                //         reservaId: newReserva[0].id,
                //     });
                // }
                revalidatePath('/dashboard/reservas');
                return { ok: true, msg: 'Reserva creada correctamente' };
            } else {
                // TODO:actualizar el usuario
                await db.update(clienteReservante).set({
                    ...(telefono && { telefono: telefono.toString() }),
                    habitualidad: 1,
                    ...(direccion && { direccion }),
                    ...(email && { email: email.toLowerCase() }),
                }).where(eq(clienteReservante.id, usuarioExiste.id));

                if (adelanto > 0) {
                    tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;

                    await db.update(tipoComprobantePago).set({
                        correlative: tipoComprobanteExiste.correlative,
                    }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

                    const newNumero = String(tipoComprobanteExiste.correlative).padStart(9, '0');

                    const nuevoComprobante = await db.insert(comprobantePago).values({
                        numero: newNumero,
                        monto: adelanto,
                        estado: true,
                        createdAt: new Date(),
                        updateAt: new Date(),
                        createdByUserId: userReservanteId,
                        tipoComprobantePagoId: tipoComprobanteExiste.id,
                    }).returning();

                    const newReserva = await db.insert(reserva).values({
                        habitacionId: habitacionId,
                        tipoPagoId: tipoPagoId,
                        userId: userReservanteId,
                        clienteReservanteId: usuarioExiste.id,
                        // pago: Number(total),
                        // pago: (dataRange.end.hour >= 12 && dataRange.end.hour <= 18) || (dataRange.start.hour >= 5 && dataRange.start.hour < 10) ? Number(total) + precioHabitacion / 2 : (dataRange.end.hour >= 19 && dataRange.end.hour <= 23) || (dataRange.start.hour >= 1 && dataRange.start.hour <= 4) ? Number(total + precioHabitacion) : Number(total),
                        pago: Number(total),
                        adelanto: Number(adelanto),
                        estado: estadoReserva,
                        fechaEntrada: fechaEntrada as Date,
                        fechaSalida: fechaSalida as Date,
                        indice: Number(indice),
                        precioAcordado: Number(precioHabitacion),
                        color: color,
                        comprobantePagoId: nuevoComprobante[0].id,
                        duracion: Number(duracion),
                        ...(precioRecojo > 0 && { precioRecojo: Number(precioRecojo) }),
                        ...(horaRecojoNormlz && { horaRecojo: horaRecojoNormlz }),
                        ...(observation && { observacion: observation }),
                        ...(direccion && { direccion: direccion }),
                    }).returning();

                    if (esConRecojo) {
                        let tipoPagoRecojoExiste;
                        if (tipoPagoRecojoId && recojoPagado && tipoPagoRecojoId.trim().length > 0) {
                            tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId),
                            });
                        }
                        // crear recojo
                        await db.insert(recojo).values({
                            precio: precioRecojo as number,
                            // cliente: '',
                            observacion: observation || 'Recojo sin ninguna observación',
                            reservaId: newReserva[0].id,
                            hora: horaRecojoNormlz!,
                            roomId: habitaionExiste.id,
                            isPaid: recojoPagado!,
                            ...(!!recojoPagado && { cajaId: cajaExiste.id }),
                            ...(!!recojoPagado && tipoPagoRecojoExiste && { tipoPagoId: tipoPagoRecojoExiste.id }),
                        });
                    }

                    // Crear adelanto
                    // if (adelanto > 0) {
                    //     await db.insert(adelantoHabitacion).values({
                    //         roomId: habitacionId,
                    //         monto: Number(adelanto),
                    //         cajaId: cajaExiste.id,
                    //         descripcion: 'Adelanto por reservación',
                    //         tipoPagoId: tipoPagoExiste.id,
                    //         createdByUserId: userReservanteId,
                    //     });
                    // }

                    await db.insert(ingreso).values({
                        monto: adelanto,
                        descripcion: `Adelanto de la ${habitaionExiste.nombre}`,
                        tipoPagoId: tipoPagoExiste.id,
                        createdByUserId: userReservanteId,
                        cajaId: cajaExiste.id,
                    });
                    // TODO: genera comprobante al pagar la reservación
                    await db.insert(adelantoHabitacion).values({
                        roomId: habitacionId,
                        monto: Number(adelanto),
                        cajaId: cajaExiste.id,
                        descripcion: 'Adelanto por reservación',
                        tipoPagoId: tipoPagoExiste.id,
                        createdByUserId: userReservanteId,
                        reservaId: newReserva[0].id,
                    });

                    return { ok: true, msg: 'Reserva creada correctamente' };
                }
                // TODO: crear la reserva
                const newReserva = await db.insert(reserva).values({
                    habitacionId: habitacionId,
                    tipoPagoId: tipoPagoId,
                    userId: userReservanteId,
                    clienteReservanteId: usuarioExiste.id,
                    // pago: Number(total),
                    pago: (dataRange.end.hour >= 12 && dataRange.end.hour <= 18) || (dataRange.start.hour >= 5 && dataRange.start.hour < 10) ? Number(total) + precioHabitacion / 2 : (dataRange.end.hour >= 19 && dataRange.end.hour <= 23) || (dataRange.start.hour >= 1 && dataRange.start.hour <= 4) ? Number(total + precioHabitacion) : Number(total),
                    adelanto: Number(adelanto),
                    estado: estadoReserva,
                    fechaEntrada: fechaEntrada as Date,
                    fechaSalida: fechaSalida as Date,
                    indice: Number(indice),
                    precioAcordado: Number(precioHabitacion),
                    color: color,
                    duracion: Number(duracion),
                    ...(precioRecojo > 0 && { precioRecojo: Number(precioRecojo) }),
                    ...(horaRecojoNormlz && { horaRecojo: horaRecojoNormlz }),
                    ...(observation && { observacion: observation }),
                    ...(direccion && { direccion: direccion }),
                }).returning();

                if (esConRecojo) {
                    let tipoPagoRecojoExiste;
                    if (tipoPagoRecojoId && recojoPagado && tipoPagoRecojoId.trim().length > 0) {
                        tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                            where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId),
                        });
                    }
                    // crear recojo
                    await db.insert(recojo).values({
                        precio: precioRecojo as number,
                        // cliente: '',
                        observacion: observation || 'Recojo sin ninguna observación',
                        reservaId: newReserva[0].id,
                        hora: horaRecojoNormlz!,
                        roomId: habitaionExiste.id,
                        isPaid: recojoPagado!,
                        ...(!!recojoPagado && { cajaId: cajaExiste.id }),
                        ...(!!recojoPagado && tipoPagoRecojoExiste && { tipoPagoId: tipoPagoRecojoExiste.id }),
                    });
                }
                // TODO: genera comprobante al pagar la reservación
                // if (adelanto > 0) {
                //     await db.insert(adelantoHabitacion).values({
                //         roomId: habitacionId,
                //         monto: Number(adelanto),
                //         cajaId: cajaExiste.id,
                //         descripcion: 'Adelanto por reservación',
                //         tipoPagoId: tipoPagoExiste.id,
                //         createdByUserId: userReservanteId,
                //         reservaId: newReserva[0].id,
                //     });
                // }
                return { ok: true, msg: 'Reserva creada correctamente' };
            }
        } catch (e) {
            console.log(e);
            return { ok: false, msg: 'Error al crear la reserva' }
        }
    });
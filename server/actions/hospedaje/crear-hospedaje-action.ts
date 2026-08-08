'use server';

// import { Reserva } from "@/interfaces";
import db from "@/server";
import { auth } from "@/server/auth";
import { adelantoHabitacion, comprobantePago, estadia, habitacion, huesped, ingreso, recojo, reserva, tipoComprobantePago } from "@/server/schema";
import { hospedajeSchema } from "@/types/hospedaje-schema";
import { actionClient } from "@/types/safe-action";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export const crearHospedajeAction = actionClient
    .inputSchema(hospedajeSchema)
    .action(async ({ clientInput: { adelanto, tipoPagoId, id, total, numHuespedes, dataRange, fechaEntrada, fechaSalida, habitacionId, precioHabitacion, duracion, estadia: tipoEstadia, huespedes, fechaEntradaNormlz, fechaSalidaNormlz, clienteReservanteId, fromReserva, reservaId, incluyeTraslado, horaTrasladoNormlz, tipoPagoTraslado, precioTraslado, observacionesTraslado } }) => {
        // console.log({ adelanto, tipoPagoId, id, total, numHuespedes, dataRange, fechaEntrada, fechaSalida, habitacionId, precioHabitacion, duracion, estadia: tipoEstadia, huespedes, fechaEntradaNormlz, fechaSalidaNormlz, clienteReservanteId });
        // return { ok: true, msg: 'Todo bien' };
        // console.log(id);
        try {
            if (total === 0) return { ok: false, msg: 'No se pudo realizar la operación' };
            const session = await auth();
            if (!session?.user) return { ok: false, msg: 'No tiene autorización para esta operación' };
            const usuarioId = session.user.id;
            // if (!usuarioId) return { ok: false, msg: 'El usuario no existe' };
            // verificar si el id de la habitacion existe
            const hab = await db.query.habitacion.findFirst({
                where: (habitacion, { eq }) => eq(habitacion.id, habitacionId)
            });
            if (!hab) return { ok: false, msg: 'La habitación no existe' };

            // verificar si el tipo de pago existe
            const tipoPagoExist = await db.query.tipoPago.findFirst({
                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoId)
            });
            if (!tipoPagoExist) return { ok: false, msg: 'El tipo de pago no existe' };

            const cajaExiste = await db.query.caja.findFirst({
                where: (caja, { eq }) => eq(caja.estado, 'abierto'),
            });

            if (!cajaExiste) return { ok: false, mag: 'No hay ninguna caja abierta' };

            const ticketComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.nombre, 'Ticket')
            });

            if (!ticketComprobanteExiste) return { ok: false, msg: 'El tipo de comprobante de pago no existe' };

            const boletaComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.nombre, 'Boleta')
            });

            if (!boletaComprobanteExiste) return { ok: false, msg: 'El tipo de comprobante de pago no existe' };

            const reservaExist = await db.query.reserva.findFirst({
                where: (reserva, { eq }) => eq(reserva.id, reservaId as string)
            });

            // if (!reservaExist) return { ok: false, msg: 'La reserva ingresada no existe' };

            // const recojoExiste = await db.query.recojo.findFirst({
            //     where: (recojo, { eq, and }) => and(eq(recojo.reservaId, reservaExist.id), eq(recojo.isActive, true))
            // });

            // let estadiasCreadas: string[] = [];
            if (id) {
                // actualizar hospedaje
                const estadiaExist = await db.query.estadia.findFirst({
                    where: (estadia, { eq }) => eq(estadia.id, id),
                });
                if (!estadiaExist) return { ok: false, msg: 'El hospedaje no existe' };
                // actualizar hospedaje
                await db.update(estadia).set({
                    ...(fechaEntrada && { fechaEntrada: fechaEntradaNormlz as Date }),
                    ...(fechaSalida && { fechaSalida: fechaSalidaNormlz as Date }),
                    ...(tipoPagoId && { tipoPagoId }),
                    // estadoPago: ade4lanto === total ? 'pagado' : 'pendiente',
                    ...(habitacionId && { habitacionId }),
                    ...(clienteReservanteId && { clienteReservanteId }),
                    ...(precioHabitacion && { precioAcordado: precioHabitacion }),
                    ...(usuarioId && { modifiedByUserId: usuarioId }),//alamcena al usuario que modifica la estadia
                    // ...(estadiaExist.huespedId && { huespedId: estadiaExist.huespedId }),
                    ...(total && { pago: Number(total) }),
                    ...({ estadoPago: adelanto === total ? 'pagado' : 'pendiente' }),
                }).where(eq(estadia.id, id));
                // cambiar el estado de la habitación
                revalidatePath('/dashboard/recepcion');
                return { ok: true, msg: 'Hospedaje actualizado correctamente' };
            } else {
                //console.log(huespedes);
                // await db.transaction(async (tx) => {
                const result = await db.transaction(async (tx) => {
                    if (adelanto > 0) {
                        // crear ingreso

                        ticketComprobanteExiste.correlative = ticketComprobanteExiste.correlative + 1;

                        await db.update(tipoComprobantePago).set({
                            correlative: ticketComprobanteExiste.correlative,
                        }).where(eq(tipoComprobantePago.id, ticketComprobanteExiste.id));

                        const newNumero = String(ticketComprobanteExiste.correlative).padStart(9, '0');

                        const nuevoComprobante = await db.insert(comprobantePago).values({
                            numero: newNumero,
                            monto: incluyeTraslado ? adelanto + (precioTraslado || 0) : adelanto,
                            estado: true,
                            createdAt: new Date(),
                            updateAt: new Date(),
                            createdByUserId: usuarioId,
                            tipoComprobantePagoId: ticketComprobanteExiste.id,
                        }).returning();

                        await tx.insert(ingreso).values({
                            monto: adelanto,
                            descripcion: `Adelanto de la ${hab.nombre}`,
                            tipoPagoId: tipoPagoExist.id,
                            createdByUserId: usuarioId!,
                            cajaId: cajaExiste.id,
                            comprobantePagoId: nuevoComprobante[0].id,
                            isfromAdelanto: true,
                        });

                        // crear el hospedaje
                        const newEstadia = await tx.insert(estadia).values({
                            fechaEntrada: fechaEntradaNormlz as Date,
                            fechaSalida: fechaSalidaNormlz as Date,
                            tipoPagoId: tipoPagoId,
                            estadoPago: adelanto === total ? 'pagado' : 'pendiente',
                            habitacionId: hab.id,
                            clienteReservanteId: clienteReservanteId,
                            createdByUserId: usuarioId,
                            // huespedId: newHuesped[0].id,
                            pago: Number(total),
                            precioAcordado: precioHabitacion,
                            adelanto,
                            numeroPersonas: huespedes.length,
                            comprobantePagoId: nuevoComprobante[0].id,
                        }).returning();

                        await tx.insert(adelantoHabitacion).values({
                            descripcion: `Adelanto de la ${hab.nombre}`,
                            cajaId: cajaExiste.id,
                            roomId: hab.id,
                            createdByUserId: usuarioId,
                            tipoPagoId: tipoPagoExist.id,
                            monto: adelanto as number,
                            createdAt: new Date(),
                            estadiaId: newEstadia[0].id,
                            comprobantePagoId: nuevoComprobante[0].id,
                        });

                        for await (const [i, huesp] of huespedes.entries()) {
                            // return { ok: true, msg: 'Todo salio bien' };
                            const huespedExist = await tx.query.huesped.findFirst({
                                where: (huesped, { eq }) => eq(huesped.numeroDocumento, huesp.numeroDocumento),
                            });

                            // if (!huespedExist) {
                            //     tx.rollback();
                            //     return { ok: false, msg: 'Error al crear el hospedaje: huesped no encontrado' };
                            // }

                            // return { ok: true, msg: 'todo bien' };
                            if (!huespedExist) {
                                // crear huesped
                                const newHuesped = await tx.insert(huesped).values({
                                    nombreCompleto: huesp.nombreCompleto,
                                    tipoDocumentoId: huesp.tipoDocumentoId,
                                    telefono: huesp.telefono,
                                    ...(huesp.email && { email: huesp.email }),
                                    direccion: huesp.direccion ?? '',
                                    pais: huesp.pais,
                                    times: 1,
                                    // times: huespedExist ? huespedExist.times! + 1 : 1,
                                    numeroDocumento: huesp.numeroDocumento,
                                    tipoHuesped: huesp.tipoHuesped,
                                    habitacionId: hab.id,
                                    estadiaId: newEstadia[0].id,
                                    edad: huesp.edad ?? 18,
                                    genero: (huesp.genero as "M" | "F") ?? "M",
                                }).returning();

                                // if (!newHuesped) {
                                //     tx.rollback();
                                //     return { ok: false, msg: 'Error en transaccion' };
                                // }


                                // estadiasCreadas = [...estadiasCreadas, newEstadia[0].id];

                                // cambiar el estado de la habitación
                                // if (i === huespedes.length - 1) {
                                //     // actualizar el estado de la habitación
                                //     await db.update(habitacion).set({
                                //         estado: 'ocupado',
                                //     }).where(eq(habitacion.id, habitacionId));
                                //     revalidatePath('/dashboard/recepcion');
                                //     return { ok: true, msg: 'Hospedaje creado correctamente' };
                                // }
                            } else {
                                // actualizar huesped
                                const newHuesped = await tx.insert(huesped).values({
                                    nombreCompleto: huesp.nombreCompleto,
                                    tipoDocumentoId: huesp.tipoDocumentoId,
                                    telefono: huesp.telefono,
                                    ...(huesp.email && { email: huesp.email }),
                                    direccion: huesp.direccion ?? '',
                                    pais: huesp.pais,
                                    times: huespedExist.times! + 1,
                                    numeroDocumento: huesp.numeroDocumento,
                                    tipoHuesped: huesp.tipoHuesped,
                                    habitacionId: hab.id,
                                    estadiaId: newEstadia[0].id,
                                    edad: huesp.edad ?? 18,
                                    genero: (huesp.genero as "M" | "F") ?? "M",
                                }).returning();
                                // await tx.update(huesped).set({
                                //     // ...(huesp.tipoDocumentoId && { tipoDocumentoId: huesp.tipoDocumentoId }),
                                //     ...(huesp.telefono && { telefono: huesp.telefono }),
                                //     ...(huesp.email && { email: huesp.email }),
                                //     ...(huesp.direccion && { direccion: huesp.direccion }),
                                //     // ...(huesp.pais && { pais: huesp.pais }),
                                //     times: huespedExist.times || 0 + 1,
                                //     // ...(huesp.numeroDocumento && { numeroDocumento: huesp.numeroDocumento }),
                                //     ...(huesp.tipoHuesped && { tipoHuesped: huesp.tipoHuesped }),
                                // }).where(eq(huesped.id, huespedExist.id));
                                // crear el hospedaje
                                // const newEstadia = await tx.insert(estadia).values({
                                //     fechaEntrada: fechaEntradaNormlz as Date,
                                //     fechaSalida: fechaSalidaNormlz as Date,
                                //     tipoPagoId: tipoPagoId,
                                //     estadoPago: adelanto === total ? 'pagado' : 'pendiente',
                                //     habitacionId,
                                //     clienteReservanteId,
                                //     createdByUserId: usuarioId,
                                //     huespedId: huespedExist.id,
                                //     pago: Number(total),
                                //     precioAcordado: precioHabitacion,
                                //     adelanto,
                                //     comprobantePagoId: nuevoComprobante[0].id,
                                // }).returning();

                                // estadiasCreadas = [...estadiasCreadas, newEstadia[0].id];
                                // // cambiar el estado de la habitación
                                // if (i === huespedes.length - 1) {
                                //     // actualizar el estado de la habitación
                                //     await db.update(habitacion).set({
                                //         estado: 'ocupado',
                                //     }).where(eq(habitacion.id, habitacionId));
                                //     // todos los huespedes fueron procesados
                                //     revalidatePath('/dashboard/recepcion');
                                //     return { ok: true, msg: 'Hospedaje creado correctamente' };
                                // }
                            }
                        }


                        if (reservaExist) {
                            const recojoExiste = await db.query.recojo.findFirst({
                                where: (recojo, { eq, and }) => and(eq(recojo.reservaId, reservaExist.id), eq(recojo.isActive, true))
                            });

                            // si hay recojo asignar el recojo a la estadia
                            if (recojoExiste) {
                                await tx.update(recojo).set({
                                    estanciaId: newEstadia[0].id,
                                }).where(eq(recojo.id, recojoExiste.id));
                            } else {
                                // crear recojo
                                if (incluyeTraslado) {
                                    const tipoDePagoTrasladoExiste = await db.query.tipoPago.findFirst({
                                        where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoTraslado as string)
                                    });

                                    if (!tipoDePagoTrasladoExiste) {
                                        tx.rollback();
                                        return { ok: false, msg: 'Tipo de pago de traslado no encontrado' };
                                    }
                                    await tx.insert(recojo).values({
                                        hora: horaTrasladoNormlz as Date,
                                        precio: precioTraslado as number,
                                        observacion: observacionesTraslado as string,
                                        estanciaId: newEstadia[0].id,
                                        roomId: hab.id,
                                        cajaId: tipoDePagoTrasladoExiste.nombre !== 'Falta pagar' ? cajaExiste.id : null,
                                        esSoloTraslado: true,
                                        reservaId: tipoDePagoTrasladoExiste.nombre !== 'Falta pagar' ? reservaExist.id : null,
                                        comprobantePagoId: nuevoComprobante[0].id,
                                        tipoPagoRecojoId: tipoDePagoTrasladoExiste.id,
                                        isPaid: tipoDePagoTrasladoExiste.nombre !== 'Falta pagar' ? true : false,
                                    });
                                }
                            }
                        } else {
                            if (incluyeTraslado) {

                                const tipoDePagoTrasladoExiste = await db.query.tipoPago.findFirst({
                                    where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoTraslado as string)
                                });

                                if (!tipoDePagoTrasladoExiste) {
                                    tx.rollback();
                                    return { ok: false, msg: 'Tipo de pago de traslado no encontrado' };
                                }
                                // crear recojo
                                await tx.insert(recojo).values({
                                    hora: horaTrasladoNormlz as Date,
                                    precio: precioTraslado as number,
                                    observacion: observacionesTraslado as string,
                                    estanciaId: newEstadia[0].id,
                                    roomId: hab.id,
                                    esSoloTraslado: true,
                                    cajaId: tipoDePagoTrasladoExiste.nombre !== 'Falta pagar' ? cajaExiste.id : null,
                                    comprobantePagoId: nuevoComprobante[0].id,
                                    tipoPagoRecojoId: tipoDePagoTrasladoExiste.id,
                                    isPaid: tipoDePagoTrasladoExiste.nombre !== 'Falta pagar' ? true : false,
                                });
                            }
                        }


                    } else {
                        //validar data para crear 
                        // if (fromReserva && reservaExist) {
                        //     if (Number(reservaExist.precioRecojo) > 0) {
                        //         await tx.insert(ingreso).values({
                        //             descripcion: `Recojo de la reserva`,
                        //             tipoPagoId: reservaExist.tipoPagoId,
                        //             monto: Number(reservaExist.precioRecojo),
                        //             cajaId: cajaExiste.id,
                        //             createdByUserId: usuarioId,
                        //             createdAt: new Date(),
                        //         });

                        //         ticketComprobanteExiste.correlative = ticketComprobanteExiste.correlative + 1;

                        //         await tx.update(tipoComprobantePago).set({
                        //             correlative: ticketComprobanteExiste.correlative,
                        //         }).where(eq(tipoComprobantePago.id, ticketComprobanteExiste.id));

                        //         const newNumero = String(ticketComprobanteExiste.correlative).padStart(9, '0');

                        //         const nuevoComprobante = await tx.insert(comprobantePago).values({
                        //             numero: newNumero,
                        //             monto: Number(reservaExist.precioRecojo),
                        //             estado: true,
                        //             createdAt: new Date(),
                        //             updateAt: new Date(),
                        //             createdByUserId: usuarioId,
                        //             tipoComprobantePagoId: ticketComprobanteExiste.id,
                        //         }).returning();

                        //         await tx.insert(recojo).values({
                        //             hora: reservaExist.horaRecojo as Date,
                        //             roomId: hab.id,
                        //             cliente: reservaExist.clienteReservanteId,
                        //             tipoComprobantePagoId: nuevoComprobante[0].id,
                        //         });
                        //     }
                        // }

                        // crear el hospedaje
                        const newEstadia = await tx.insert(estadia).values({
                            fechaEntrada: fechaEntradaNormlz as Date,
                            fechaSalida: fechaSalidaNormlz as Date,
                            tipoPagoId: tipoPagoId,
                            estadoPago: adelanto === total ? 'pagado' : 'pendiente',
                            habitacionId: hab.id,
                            clienteReservanteId: clienteReservanteId,
                            createdByUserId: usuarioId,
                            numeroPersonas: huespedes.length,
                            // huespedId: newHuesped[0].id,
                            pago: Number(total),
                            precioAcordado: precioHabitacion,
                            adelanto,
                        }).returning();

                        for await (const [i, huesp] of huespedes.entries()) {
                            // return { ok: true, msg: 'Todo salio bien' };
                            const huespedExist = await tx.query.huesped.findFirst({
                                where: (huesped, { eq }) => eq(huesped.numeroDocumento, huesp.numeroDocumento),
                            });
                            // return { ok: true, msg: 'todo bien' };
                            if (!huespedExist) {
                                // crear huesped
                                const newHuesped = await tx.insert(huesped).values({
                                    nombreCompleto: huesp.nombreCompleto,
                                    tipoDocumentoId: huesp.tipoDocumentoId,
                                    telefono: huesp.telefono,
                                    ...(huesp.email && { email: huesp.email }),
                                    direccion: huesp.direccion ?? '',
                                    pais: huesp.pais,
                                    times: 1,
                                    numeroDocumento: huesp.numeroDocumento,
                                    tipoHuesped: huesp.tipoHuesped,
                                    habitacionId: hab.id,
                                    estadiaId: newEstadia[0].id,
                                    edad: huesp.edad ?? 18,
                                    genero: (huesp.genero as "M" | "F") ?? "M",
                                }).returning();
                                // if (!newHuesped) {
                                //     return { ok: false, msg: 'Error en transaccion' };
                                // }
                                // estadiasCreadas = [...estadiasCreadas, newEstadia[0].id];
                                // cambiar el estado de la habitación
                                // if (i === huespedes.length - 1) {
                                //     // actualizar el estado de la habitación
                                //     await db.update(habitacion).set({
                                //         estado: 'ocupado',
                                //     }).where(eq(habitacion.id, habitacionId));
                                //     revalidatePath('/dashboard/recepcion');
                                //     return { ok: true, msg: 'Hospedaje creado correctamente' };
                                // }
                            } else {
                                // actualizar huesped
                                const newHuesped = await tx.insert(huesped).values({
                                    nombreCompleto: huesp.nombreCompleto,
                                    tipoDocumentoId: huesp.tipoDocumentoId,
                                    telefono: huesp.telefono,
                                    ...(huesp.email && { email: huesp.email }),
                                    direccion: huesp.direccion ?? '',
                                    pais: huesp.pais,
                                    times: huespedExist.times! + 1,
                                    numeroDocumento: huesp.numeroDocumento,
                                    tipoHuesped: huesp.tipoHuesped,
                                    habitacionId: hab.id,
                                    estadiaId: newEstadia[0].id,
                                    edad: huesp.edad ?? 18,
                                    genero: (huesp.genero as "M" | "F") ?? "M",
                                }).returning();
                                // crear el hospedaje
                                // const newEstadia = await tx.insert(estadia).values({
                                //     fechaEntrada: fechaEntradaNormlz as Date,
                                //     fechaSalida: fechaSalidaNormlz as Date,
                                //     tipoPagoId: tipoPagoId,
                                //     estadoPago: adelanto === total ? 'pagado' : 'pendiente',
                                //     habitacionId,
                                //     clienteReservanteId,
                                //     createdByUserId: usuarioId,
                                //     huespedId: huespedExist.id,
                                //     pago: Number(total),
                                //     precioAcordado: precioHabitacion,
                                //     adelanto,
                                // }).returning();

                                // estadiasCreadas = [...estadiasCreadas, newEstadia[0].id];
                                // // cambiar el estado de la habitación
                                // if (i === huespedes.length - 1) {
                                //     // actualizar el estado de la habitación
                                //     await db.update(habitacion).set({
                                //         estado: 'ocupado',
                                //     }).where(eq(habitacion.id, habitacionId));
                                //     // todos los huespedes fueron procesados
                                //     revalidatePath('/dashboard/recepcion');
                                //     return { ok: true, msg: 'Hospedaje creado correctamente' };
                                // }
                            }
                        }

                        if (reservaExist) {
                            const recojoExiste = await db.query.recojo.findFirst({
                                where: (recojo, { eq, and }) => and(eq(recojo.reservaId, reservaExist.id), eq(recojo.isActive, true))
                            });

                            // si hay recojo asignar el recojo a la estadia
                            if (recojoExiste) {
                                await tx.update(recojo).set({
                                    estanciaId: newEstadia[0].id,
                                }).where(eq(recojo.id, recojoExiste.id));
                            } else {
                                if (incluyeTraslado) {
                                    const tipoDePagoTrasladoExiste = await db.query.tipoPago.findFirst({
                                        where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoTraslado as string)
                                    });

                                    if (!tipoDePagoTrasladoExiste) {
                                        tx.rollback();
                                        return { ok: false, msg: 'Tipo de pago de traslado no encontrado' };
                                    }
                                    // crear recojo
                                    await tx.insert(recojo).values({
                                        hora: horaTrasladoNormlz as Date,
                                        precio: precioTraslado as number,
                                        observacion: observacionesTraslado as string,
                                        estanciaId: newEstadia[0].id,
                                        roomId: hab.id,
                                        cajaId: tipoDePagoTrasladoExiste.nombre !== 'Falta pagar' ? cajaExiste.id : null,
                                        reservaId: reservaExist.id,
                                        esSoloTraslado: true,
                                        tipoPagoRecojoId: tipoDePagoTrasladoExiste.id,
                                        isPaid: tipoDePagoTrasladoExiste.nombre !== 'Falta pagar' ? true : false,
                                    });
                                }
                            }
                        } else {
                            if (incluyeTraslado) {

                                const tipoDePagoTrasladoExiste = await db.query.tipoPago.findFirst({
                                    where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoTraslado as string)
                                });

                                if (!tipoDePagoTrasladoExiste) {
                                    tx.rollback();
                                    return { ok: false, msg: 'Tipo de pago de traslado no encontrado' };
                                }
                                // crear recojo
                                await tx.insert(recojo).values({
                                    hora: horaTrasladoNormlz as Date,
                                    precio: precioTraslado as number,
                                    observacion: observacionesTraslado as string,
                                    estanciaId: newEstadia[0].id,
                                    roomId: hab.id,
                                    cajaId: tipoDePagoTrasladoExiste.nombre !== 'Falta pagar' ? cajaExiste.id : null,
                                    esSoloTraslado: true,
                                    tipoPagoRecojoId: tipoDePagoTrasladoExiste.id,
                                    isPaid: tipoDePagoTrasladoExiste.nombre !== 'Falta pagar' ? true : false,
                                });
                            }
                        }

                        // si hay recojo asignar el recojo a la estadia
                        // if (recojoExiste) {
                        //     await tx.update(recojo).set({
                        //         estanciaId: newEstadia[0].id,
                        //     }).where(eq(recojo.id, recojoExiste.id));
                        // }
                    }

                    // cambiar el estado de la habitacion a ocupada
                    // await tx.update(habitacion).set({
                    //     estado: 'ocupado',
                    // }).where(eq(habitacion.id, habitacionId));
                    // });
                    if (fromReserva) {
                        const reservaExist = await tx.query.reserva.findFirst({
                            where: (reserva, { eq }) => eq(reserva.id, reservaId!),
                        });
                        if (!reservaExist) return { ok: false, msg: 'La reserva no existe' };

                        // const recojoExiste = await tx.query.recojo.findFirst({
                        //     where: (recojo, { eq }) => eq(recojo.reservaId, reservaId!),
                        // });

                        // if (recojoExiste) {
                        //     await tx.update(recojo).set({
                        //         estanciaId: esta,
                        //     }).where(eq(recojo.id, recojoExiste.id));
                        // }

                        await tx.update(reserva).set({
                            estado: 'tomado',
                        }).where(eq(reserva.id, reservaId!));
                    }
                    await tx.update(habitacion).set({
                        estado: 'ocupado',
                    }).where(eq(habitacion.id, habitacionId));
                    return { ok: true, msg: 'Todo salio bien' }
                })
                if (result.ok) {
                    revalidatePath('/dashboard/recepcion');
                    return { ok: true, msg: 'Hospedaje creado correctamente' };
                } else {
                    return { ok: false, msg: result.msg }
                }

            }
            // revalidatePath('/dashboard/recepcion');
            // return { ok: true, msg: 'La reserva se creo exitosamente' };
        } catch (e) {
            console.log(e);
            return {
                ok: false,
                msg: 'Error la crear el hospedaje, revise su conexión a internet'
            }

        } finally {

        }

    })
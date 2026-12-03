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

const isFaltaPagarNombre = (nombre?: string | null) =>
    nombre?.trim().toLowerCase() === 'falta pagar';

async function validarDisponibilidadHabitacion({
    habitacionId,
    fechaEntrada,
    fechaSalida,
    excludeReservaId,
    label,
}: {
    habitacionId: string;
    fechaEntrada: Date;
    fechaSalida: Date;
    excludeReservaId?: string;
    label: string;
}): Promise<string | null> {
    const [reservaConflicto, estadiaConflicto] = await Promise.all([
        db.query.reserva.findFirst({
            where: (r, { and, eq, ne, lt, gt, or, isNull, notInArray }) =>
                and(
                    eq(r.habitacionId, habitacionId),
                    ...(excludeReservaId ? [ne(r.id, excludeReservaId)] : []),
                    or(isNull(r.estado), notInArray(r.estado, ['cancelado', 'tomado'])),
                    lt(r.fechaEntrada, fechaSalida),
                    gt(r.fechaSalida, fechaEntrada)
                ),
            columns: { id: true },
        }),
        db.query.estadia.findFirst({
            where: (e, { and, eq, lt, gt }) =>
                and(
                    eq(e.habitacionId, habitacionId),
                    eq(e.checkOut, false),
                    lt(e.fechaEntrada, fechaSalida),
                    gt(e.fechaSalida, fechaEntrada)
                ),
            columns: { id: true },
        }),
    ]);

    if (reservaConflicto) {
        return `Las fechas de ${label} se cruzan con otra reserva activa en esta habitación`;
    }
    if (estadiaConflicto) {
        return `Las fechas de ${label} se cruzan con una estadía en curso en esta habitación`;
    }
    return null;
}

export const crearReservaAction = actionClient
    .inputSchema(crearReservaSchema)
    .action(async ({ parsedInput: { nombreCompleto, tipoDocumentoId, numeroDocumento, telefono, email, precioRecojo, adelanto, direccion, horaRecojo, observation, total, habitacionId, dataRange, id, tipoPagoId, fechaEntrada, fechaSalida, horaRecojoNormlz, cancelado, indice, duracion, precioHabitacion, color, servicioMobilidad, dataRangeReingreso, precioHabitacionReingreso, adelantoReingreso, servicioMobilidadReingreso, precioRecojoReingreso, tipoPagoRecojoReingresoId, horaRecojoReingreso, observacionReingreso, esConRecojo, tipoPagoRecojoId, esConReingreso, fechaEntradaReingreso, fechaSalidaReingreso, duracionReingreso, horaRecojoReingresoNormlz, totalReingreso, recojoReingreso, habitacionIdReingreso, comprobantePagoId } }) => {
        const uniqueId = crypto.randomUUID();
        // console.log('Creating reservation with data:', { nombreCompleto, tipoDocumentoId, numeroDocumento, telefono, email, precioRecojo, adelanto, direccion, horaRecojo, observation });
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

            const isFaltaPagar = isFaltaPagarNombre(tipoPagoExiste.nombre);
            const adelantoEfectivo = isFaltaPagar ? 0 : Number(adelanto || 0);
            const adelantoReingresoEfectivo = isFaltaPagar ? 0 : Number(adelantoReingreso || 0);

            const debeEmitirComprobante = !isFaltaPagar && !id && adelantoEfectivo > 0;
            let tipoComprobanteExiste: typeof tipoComprobantePago.$inferSelect | undefined = undefined;
            if (debeEmitirComprobante) {
                const comprobanteIdNum = Number(comprobantePagoId);
                if (!comprobantePagoId || Number.isNaN(comprobanteIdNum)) {
                    return { ok: false, msg: 'El tipo de comprobante de pago no existe' };
                }
                tipoComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                    where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.id, comprobanteIdNum)
                });
                if (!tipoComprobanteExiste) return { ok: false, msg: 'El tipo de comprobante de pago no existe' };
            }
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
            // DETERMINAR EL ESTADO DE LA RESERVA (GLOBAL)
            const tieneRecojoOTraslado = Boolean(esConRecojo || (precioRecojo && precioRecojo > 0) || servicioMobilidad);
            const tieneAdelanto = adelantoEfectivo > 0;
            const estadoReserva: 'no-confirmado' | 'confirmado' | 'confirmado-recojo' | 'cancelado' =
                tieneAdelanto && tieneRecojoOTraslado
                    ? 'confirmado-recojo'
                    : tieneAdelanto
                        ? 'confirmado'
                        : 'no-confirmado';

            const tieneRecojoOTrasladoReingreso = Boolean(recojoReingreso || (precioRecojoReingreso && precioRecojoReingreso > 0) || servicioMobilidadReingreso);
            const tieneAdelantoReingreso = adelantoReingresoEfectivo > 0;
            const estadoReservaReingreso: 'no-confirmado' | 'confirmado' | 'confirmado-recojo' =
                tieneAdelantoReingreso && tieneRecojoOTrasladoReingreso
                    ? 'confirmado-recojo'
                    : tieneAdelantoReingreso
                        ? 'confirmado'
                        : 'no-confirmado';

            if (!id) {
                if (!fechaEntrada || !fechaSalida) {
                    return { ok: false, msg: 'Debe ingresar las fechas de entrada y salida de la reserva' };
                }

                const entradaPrincipal = new Date(fechaEntrada);
                const salidaPrincipal = new Date(fechaSalida);

                if (Number.isNaN(entradaPrincipal.getTime()) || Number.isNaN(salidaPrincipal.getTime())) {
                    return { ok: false, msg: 'Las fechas ingresadas no son válidas' };
                }
                if (salidaPrincipal <= entradaPrincipal) {
                    return { ok: false, msg: 'La fecha de salida debe ser posterior a la fecha de entrada' };
                }

                const conflictoPrincipal = await validarDisponibilidadHabitacion({
                    habitacionId,
                    fechaEntrada: entradaPrincipal,
                    fechaSalida: salidaPrincipal,
                    label: 'la reserva',
                });
                if (conflictoPrincipal) {
                    return { ok: false, msg: conflictoPrincipal };
                }

                if (esConReingreso) {
                    if (!habitacionIdReingreso) {
                        return { ok: false, msg: 'Debe seleccionar una habitación para el reingreso' };
                    }
                    const habReingresoValida = await db.query.habitacion.findFirst({
                        where: (h, { eq }) => eq(h.id, habitacionIdReingreso),
                        columns: { id: true },
                    });
                    if (!habReingresoValida) {
                        return { ok: false, msg: 'La habitación de reingreso no es válida' };
                    }

                    if (!fechaEntradaReingreso || !fechaSalidaReingreso) {
                        return { ok: false, msg: 'Debe ingresar las fechas de entrada y salida del reingreso' };
                    }
                    const entradaReingreso = new Date(fechaEntradaReingreso);
                    const salidaReingreso = new Date(fechaSalidaReingreso);

                    if (Number.isNaN(entradaReingreso.getTime()) || Number.isNaN(salidaReingreso.getTime())) {
                        return { ok: false, msg: 'Las fechas de reingreso no son válidas' };
                    }
                    if (entradaReingreso < entradaPrincipal) {
                        return {
                            ok: false,
                            msg: 'La fecha de reingreso no puede ser anterior a la fecha de ingreso de la reserva principal',
                        };
                    }
                    if (salidaReingreso <= entradaReingreso) {
                        return {
                            ok: false,
                            msg: 'La fecha de salida del reingreso debe ser posterior a su fecha de entrada',
                        };
                    }
                    if (
                        habitacionIdReingreso === habitacionId &&
                        entradaReingreso < salidaPrincipal &&
                        salidaReingreso > entradaPrincipal
                    ) {
                        return {
                            ok: false,
                            msg: 'Las fechas del reingreso se cruzan con la reserva principal en la misma habitación',
                        };
                    }

                    const conflictoReingreso = await validarDisponibilidadHabitacion({
                        habitacionId: habitacionIdReingreso,
                        fechaEntrada: entradaReingreso,
                        fechaSalida: salidaReingreso,
                        label: 'el reingreso',
                    });
                    if (conflictoReingreso) {
                        return { ok: false, msg: conflictoReingreso };
                    }
                }
            }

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

                // Validar fechas al actualizar una reserva existente
                const nuevaEntrada = fechaEntrada ? new Date(fechaEntrada) : new Date(reservaExiste.fechaEntrada);
                const nuevaSalida = fechaSalida ? new Date(fechaSalida) : new Date(reservaExiste.fechaSalida);

                if (Number.isNaN(nuevaEntrada.getTime()) || Number.isNaN(nuevaSalida.getTime())) {
                    return { ok: false, msg: 'Las fechas ingresadas no son válidas' };
                }
                if (nuevaSalida <= nuevaEntrada) {
                    return { ok: false, msg: 'La fecha de salida debe ser posterior a la fecha de entrada' };
                }

                const fechasCambiaron =
                    nuevaEntrada.getTime() !== new Date(reservaExiste.fechaEntrada).getTime() ||
                    nuevaSalida.getTime() !== new Date(reservaExiste.fechaSalida).getTime();

                if (
                    fechasCambiaron &&
                    (reservaExiste.estado === 'cancelado' ||
                        reservaExiste.estado === 'tomado')
                ) {
                    return {
                        ok: false,
                        msg: 'No se pueden modificar las fechas de una reserva cancelada o ya tomada',
                    };
                }

                const targetHabitacionId = habitacionId || reservaExiste.habitacionId;
                const conflictoEdicion = await validarDisponibilidadHabitacion({
                    habitacionId: targetHabitacionId,
                    fechaEntrada: nuevaEntrada,
                    fechaSalida: nuevaSalida,
                    excludeReservaId: id,
                    label: 'la reserva',
                });
                if (conflictoEdicion) {
                    return { ok: false, msg: conflictoEdicion };
                }

                const totalActualizado = Number(total || reservaExiste.pago);
                const adelantoActualizado = isFaltaPagar
                    ? 0
                    : adelantoEfectivo > 0
                        ? adelantoEfectivo
                        : Number(reservaExiste.adelanto || 0);
                if (totalActualizado < adelantoActualizado) {
                    return {
                        ok: false,
                        msg: 'El total de la reserva no puede ser menor al adelanto registrado',
                    };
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
                    ...(adelantoEfectivo > 0 ? { adelanto: adelantoEfectivo } : isFaltaPagar ? { adelanto: 0 } : {}),
                    ...(tipoPagoId && { tipoPagoId }),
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

                        const tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                            where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId ?? ''),
                        });

                        if (!tipoPagoRecojoExiste) {
                            return { ok: false, msg: 'El tipo de pago del recojo no existe' };
                        }

                        await db.update(recojo).set({
                            ...(precioRecojo && { precio: Number(precioRecojo) }),
                            ...(horaRecojoNormlz && { hora: horaRecojoNormlz }),
                            ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { isPaid: tipoPagoRecojoExiste.nombre !== 'Falta pagar' ? true : false }),
                            ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { cajaId: tipoPagoRecojoExiste.nombre !== 'Falta pagar' ? cajaExiste.id : null }),
                            ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { tipoPagoId: tipoPagoRecojoExiste.nombre !== 'Falta pagar' ? tipoPagoRecojoExiste.id : null }),
                        }).where(eq(recojo.id, recojoExiste.id));

                        if (tipoPagoRecojoExiste.nombre !== 'Falta pagar') {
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
                } else {
                    //  si no hay recojo crear recojo
                    if (esConRecojo) {
                        const tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                            where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId!),
                        });

                        if (!tipoPagoRecojoExiste) return { ok: false, msg: 'Tipo de pago no valido' };
                        // crear recojo
                        await db.insert(recojo).values({
                            precio: precioRecojo as number,
                            // cliente: '',
                            observacion: observation || 'Se agrego recojo a la reserva',
                            reservaId: reservaExiste.id,
                            hora: horaRecojoNormlz!,
                            roomId: habitaionExiste.id,
                            isPaid: tipoPagoRecojoExiste.nombre !== 'Falta pagar' ? true : false,
                            ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { cajaId: cajaExiste.id }),
                            ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { tipoPagoId: tipoPagoRecojoExiste.id }),
                        });
                    }

                }

                revalidatePath('/dashboard/reservas');
                return { ok: true, msg: 'Reserva actualizada correctamente' };
            }

            if (!usuarioExiste) {
                if (debeEmitirComprobante && tipoComprobanteExiste) {
                    tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;

                    await db.update(tipoComprobantePago).set({
                        correlative: tipoComprobanteExiste.correlative,
                    }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

                    const newNumero = String(tipoComprobanteExiste.correlative).padStart(8, '0');

                    const nuevoComprobante = await db.insert(comprobantePago).values({
                        numero: newNumero,
                        monto: adelanto + (precioRecojo > 0 ? precioRecojo : 0) + (adelantoReingreso && adelantoReingreso > 0 ? adelantoReingreso : 0) + (precioRecojoReingreso && precioRecojoReingreso > 0 ? precioRecojoReingreso : 0),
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
                        reingresoId: esConReingreso ? uniqueId : null,
                        adelanto: adelantoEfectivo,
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

                        const tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                            where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId!),
                        });

                        if (!tipoPagoRecojoExiste) return { ok: false, msg: 'Tipo de pago no valido' };
                        // crear recojo
                        await db.insert(recojo).values({
                            precio: precioRecojo as number,
                            // cliente: '',
                            observacion: observation || 'Recojo sin ninguna observación',
                            esSoloTraslado: servicioMobilidad === 'traslado' ? true : false,
                            traslado: servicioMobilidad === 'ambos' ? true : false,
                            reservaId: newReserva[0].id,
                            hora: horaRecojoNormlz!,
                            roomId: habitaionExiste.id,
                            isPaid: tipoPagoRecojoExiste.nombre !== 'Falta pagar' ? true : false,
                            ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { cajaId: cajaExiste.id }),
                            ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { tipoPagoId: tipoPagoRecojoExiste.id }),
                        });
                    }

                    await db.insert(ingreso).values({
                        monto: adelanto,
                        descripcion: `Adelanto de la ${habitaionExiste.nombre}`,
                        tipoPagoId: tipoPagoExiste.id,
                        createdByUserId: userReservanteId,
                        cajaId: cajaExiste.id,
                        comprobantePagoId: nuevoComprobante[0].id,
                        isfromAdelanto: true,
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

                    if (esConReingreso) {

                        const habitacionReingresoExiste = await db.query.habitacion.findFirst({
                            where: (habitacion, { eq }) => eq(habitacion.id, habitacionIdReingreso!),
                        });

                        if (!habitacionReingresoExiste) return { ok: false, msg: 'La habitacion de reingreso no es valida' };
                        // crear reserva de reingreso
                        const newReservaReingreso = await db.insert(reserva).values({
                            habitacionId: habitacionReingresoExiste.id,
                            tipoPagoId: tipoPagoId,
                            userId: userReservanteId,
                            clienteReservanteId: newClienteReservante[0].id,
                            // pago: (dataRange.end.hour >= 12 && dataRange.end.hour <= 18) || (dataRange.start.hour >= 5 && dataRange.start.hour < 10) ? Number(total) + precioHabitacion / 2 : (dataRange.end.hour >= 19 && dataRange.end.hour <= 23) || (dataRange.start.hour >= 1 && dataRange.start.hour <= 4) ? Number(total + precioHabitacion) : Number(total),
                            pago: Number(totalReingreso),
                            isReingreso: true,
                            reingresoId: uniqueId,
                            adelanto: adelantoReingresoEfectivo,
                            estado: estadoReservaReingreso,
                            fechaEntrada: fechaEntradaReingreso as Date,
                            fechaSalida: fechaSalidaReingreso as Date,
                            indice: Number(indice),
                            precioAcordado: Number(precioHabitacionReingreso),
                            color: color,
                            duracion: Number(duracionReingreso),
                            comprobantePagoId: nuevoComprobante[0].id,
                            ...(precioRecojoReingreso! > 0 && { precioRecojo: Number(precioRecojoReingreso) }),
                            ...(precioRecojoReingreso! > 0 && { horaRecojo: horaRecojoReingresoNormlz }),
                            ...(observacionReingreso && { observacion: observacionReingreso }),
                            ...(direccion && { direccion: direccion }),
                        }).returning();

                        if (recojoReingreso) {

                            const tipoPagoRecojoReingresoExiste = await db.query.tipoPago.findFirst({
                                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoReingresoId!),
                            });

                            if (!tipoPagoRecojoReingresoExiste) return { ok: false, msg: 'Tipo de pago no valido' };
                            // crear recojo
                            await db.insert(recojo).values({
                                precio: precioRecojoReingreso as number,
                                // cliente: '',
                                observacion: observacionReingreso || 'Recojo sin ninguna observación',
                                esSoloTraslado: servicioMobilidadReingreso === 'traslado' ? true : false,
                                traslado: servicioMobilidadReingreso === 'ambos' ? true : false,
                                reservaId: newReservaReingreso[0].id,
                                hora: horaRecojoReingresoNormlz!,
                                roomId: habitacionReingresoExiste.id,
                                isPaid: tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' ? true : false,
                                ...(tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' && { cajaId: cajaExiste.id }),
                                ...(tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' && { tipoPagoId: tipoPagoRecojoReingresoExiste.id }),
                            });
                        }

                        if (!isFaltaPagar && adelantoReingresoEfectivo > 0) {
                            await db.insert(ingreso).values({
                                monto: Number(adelantoReingreso),
                                descripcion: `Adelanto de reingreso a ${habitacionReingresoExiste.nombre}`,
                                tipoPagoId: tipoPagoExiste.id,
                                createdByUserId: userReservanteId,
                                cajaId: cajaExiste.id,
                                comprobantePagoId: nuevoComprobante[0].id,
                                isfromAdelanto: true,
                            });

                            // Crear adelanto
                            await db.insert(adelantoHabitacion).values({
                                roomId: habitacionReingresoExiste.id,
                                monto: Number(adelantoReingreso),
                                cajaId: cajaExiste.id,
                                descripcion: 'Adelanto por reservación de reingreso',
                                tipoPagoId: tipoPagoExiste.id,
                                createdByUserId: userReservanteId,
                                reservaId: newReservaReingreso[0].id,
                            });
                        }

                    }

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
                    reingresoId: esConReingreso ? uniqueId : null,
                    adelanto: adelantoEfectivo,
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

                    const tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                        where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId!),
                    });

                    if (!tipoPagoRecojoExiste) return { ok: false, msg: 'Tipo de pago no valido' };
                    // crear recojo
                    await db.insert(recojo).values({
                        precio: precioRecojo as number,
                        // cliente: '',
                        observacion: observation || 'Recojo sin ninguna observación',
                        reservaId: newReserva[0].id,
                        hora: horaRecojoNormlz!,
                        roomId: habitaionExiste.id,
                        isPaid: tipoPagoRecojoExiste.nombre !== 'Falta pagar' ? true : false,
                        ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { cajaId: cajaExiste.id }),
                        ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { tipoPagoId: tipoPagoRecojoExiste.id }),
                    });
                }

                if (esConReingreso) {
                    // crear reserva de reingreso

                    const habitacionReingresoExiste = await db.query.habitacion.findFirst({
                        where: (habitacion, { eq }) => eq(habitacion.id, habitacionIdReingreso!),
                    });

                    if (!habitacionReingresoExiste) return { ok: false, msg: 'La habitacion de reingreso no es valida' };
                    // crear reserva de reingreso
                    const newReservaReingreso = await db.insert(reserva).values({
                        habitacionId: habitacionReingresoExiste.id,
                        tipoPagoId: tipoPagoId,
                        userId: userReservanteId,
                        clienteReservanteId: newClienteReservante[0].id,
                        // pago: (dataRange.end.hour >= 12 && dataRange.end.hour <= 18) || (dataRange.start.hour >= 5 && dataRange.start.hour < 10) ? Number(total) + precioHabitacion / 2 : (dataRange.end.hour >= 19 && dataRange.end.hour <= 23) || (dataRange.start.hour >= 1 && dataRange.start.hour <= 4) ? Number(total + precioHabitacion) : Number(total),
                        pago: Number(totalReingreso),
                        isReingreso: true,
                        reingresoId: uniqueId,
                        adelanto: adelantoReingresoEfectivo,
                        estado: estadoReservaReingreso,
                        fechaEntrada: fechaEntradaReingreso as Date,
                        fechaSalida: fechaSalidaReingreso as Date,
                        indice: Number(indice),
                        precioAcordado: Number(precioHabitacionReingreso),
                        color: color,
                        duracion: Number(duracionReingreso),
                        ...(precioRecojoReingreso! > 0 && { precioRecojo: Number(precioRecojoReingreso) }),
                        ...(precioRecojoReingreso! > 0 && { horaRecojo: horaRecojoReingresoNormlz }),
                        ...(observacionReingreso && { observacion: observacionReingreso }),
                        ...(direccion && { direccion: direccion }),
                    }).returning();

                    if (recojoReingreso) {

                        const tipoPagoRecojoReingresoExiste = await db.query.tipoPago.findFirst({
                            where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoReingresoId!),
                        });

                        if (!tipoPagoRecojoReingresoExiste) return { ok: false, msg: 'Tipo de pago no valido' };
                        // crear recojo
                        await db.insert(recojo).values({
                            precio: precioRecojoReingreso as number,
                            // cliente: '',
                            observacion: observacionReingreso || 'Recojo sin ninguna observación',
                            esSoloTraslado: servicioMobilidadReingreso === 'traslado' ? true : false,
                            traslado: servicioMobilidadReingreso === 'ambos' ? true : false,
                            reservaId: newReservaReingreso[0].id,
                            hora: horaRecojoReingresoNormlz!,
                            roomId: habitacionReingresoExiste.id,
                            isPaid: tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' ? true : false,
                            ...(tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' && { cajaId: cajaExiste.id }),
                            ...(tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' && { tipoPagoId: tipoPagoRecojoReingresoExiste.id }),
                        });
                    }

                    if (!isFaltaPagar && adelantoReingresoEfectivo > 0) {
                        await db.insert(ingreso).values({
                            monto: Number(adelantoReingreso),
                            descripcion: `Adelanto de reingreso a ${habitacionReingresoExiste.nombre}`,
                            tipoPagoId: tipoPagoExiste.id,
                            createdByUserId: userReservanteId,
                            cajaId: cajaExiste.id,
                            isfromAdelanto: true,
                            // comprobantePagoId: nuevoComprobante[0].id,
                        });

                        // Crear adelanto
                        await db.insert(adelantoHabitacion).values({
                            roomId: habitacionReingresoExiste.id,
                            monto: Number(adelantoReingreso),
                            cajaId: cajaExiste.id,
                            descripcion: 'Adelanto por reservación de reingreso',
                            tipoPagoId: tipoPagoExiste.id,
                            createdByUserId: userReservanteId,
                            reservaId: newReservaReingreso[0].id,
                        });
                    }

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

                if (debeEmitirComprobante && tipoComprobanteExiste) {
                    tipoComprobanteExiste.correlative = tipoComprobanteExiste.correlative + 1;

                    await db.update(tipoComprobantePago).set({
                        correlative: tipoComprobanteExiste.correlative,
                    }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

                    const newNumero = String(tipoComprobanteExiste.correlative).padStart(8, '0');

                    const nuevoComprobante = await db.insert(comprobantePago).values({
                        numero: newNumero,
                        monto: adelanto + (precioRecojo > 0 ? precioRecojo : 0) + (adelantoReingreso && adelantoReingreso > 0 ? adelantoReingreso : 0) + (precioRecojoReingreso && precioRecojoReingreso > 0 ? precioRecojoReingreso : 0),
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
                        reingresoId: esConReingreso ? uniqueId : null,
                        adelanto: adelantoEfectivo,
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
                        const tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                            where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId!),
                        });

                        if (!tipoPagoRecojoExiste) return { ok: false, msg: 'Tipo de pago no valido' };
                        // crear recojo
                        await db.insert(recojo).values({
                            precio: precioRecojo as number,
                            // cliente: '',
                            observacion: observation || 'Recojo sin ninguna observación',
                            reservaId: newReserva[0].id,
                            hora: horaRecojoNormlz!,
                            roomId: habitaionExiste.id,
                            isPaid: tipoPagoRecojoExiste.nombre !== 'Falta pagar' ? true : false,
                            ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { cajaId: cajaExiste.id }),
                            ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { tipoPagoId: tipoPagoRecojoExiste.id }),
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
                        comprobantePagoId: nuevoComprobante[0].id,
                        isfromAdelanto: true,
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
                        comprobantePagoId: nuevoComprobante[0].id,
                    });

                    if (esConReingreso) {
                        // crear reserva de reingreso-
                        const habitacionReingresoExiste = await db.query.habitacion.findFirst({
                            where: (habitacion, { eq }) => eq(habitacion.id, habitacionIdReingreso!),
                        });

                        if (!habitacionReingresoExiste) return { ok: false, msg: 'La habitacion de reingreso no es valida' };
                        // crear reserva de reingreso
                        const newReservaReingreso = await db.insert(reserva).values({
                            habitacionId: habitacionReingresoExiste.id,
                            tipoPagoId: tipoPagoId,
                            userId: userReservanteId,
                            clienteReservanteId: usuarioExiste.id,
                            // pago: (dataRange.end.hour >= 12 && dataRange.end.hour <= 18) || (dataRange.start.hour >= 5 && dataRange.start.hour < 10) ? Number(total) + precioHabitacion / 2 : (dataRange.end.hour >= 19 && dataRange.end.hour <= 23) || (dataRange.start.hour >= 1 && dataRange.start.hour <= 4) ? Number(total + precioHabitacion) : Number(total),
                            pago: Number(totalReingreso),
                            isReingreso: true,
                            reingresoId: uniqueId,
                            adelanto: adelantoReingresoEfectivo,
                            estado: estadoReservaReingreso,
                            fechaEntrada: fechaEntradaReingreso as Date,
                            fechaSalida: fechaSalidaReingreso as Date,
                            indice: Number(indice),
                            precioAcordado: Number(precioHabitacionReingreso),
                            color: color,
                            duracion: Number(duracionReingreso),
                            comprobantePagoId: nuevoComprobante[0].id,
                            ...(precioRecojoReingreso! > 0 && { precioRecojo: Number(precioRecojoReingreso) }),
                            ...(precioRecojoReingreso! > 0 && { horaRecojo: horaRecojoReingresoNormlz }),
                            ...(observacionReingreso && { observacion: observacionReingreso }),
                            ...(direccion && { direccion: direccion }),
                        }).returning();

                        if (recojoReingreso) {

                            const tipoPagoRecojoReingresoExiste = await db.query.tipoPago.findFirst({
                                where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoReingresoId!),
                            });

                            if (!tipoPagoRecojoReingresoExiste) return { ok: false, msg: 'Tipo de pago no valido' };
                            // crear recojo
                            await db.insert(recojo).values({
                                precio: precioRecojoReingreso as number,
                                // cliente: '',
                                observacion: observacionReingreso || 'Recojo sin ninguna observación',
                                esSoloTraslado: servicioMobilidadReingreso === 'traslado' ? true : false,
                                traslado: servicioMobilidadReingreso === 'ambos' ? true : false,
                                reservaId: newReservaReingreso[0].id,
                                hora: horaRecojoReingresoNormlz!,
                                roomId: habitacionReingresoExiste.id,
                                isPaid: tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' ? true : false,
                                ...(tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' && { cajaId: cajaExiste.id }),
                                ...(tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' && { tipoPagoId: tipoPagoRecojoReingresoExiste.id }),
                            });
                        }

                        if (!isFaltaPagar && adelantoReingresoEfectivo > 0) {
                            await db.insert(ingreso).values({
                                monto: Number(adelantoReingreso),
                                descripcion: `Adelanto de reingreso a ${habitacionReingresoExiste.nombre}`,
                                tipoPagoId: tipoPagoExiste.id,
                                createdByUserId: userReservanteId,
                                cajaId: cajaExiste.id,
                                comprobantePagoId: nuevoComprobante[0].id,
                                isfromAdelanto: true,
                            });

                            // Crear adelanto
                            await db.insert(adelantoHabitacion).values({
                                roomId: habitacionReingresoExiste.id,
                                monto: Number(adelantoReingreso),
                                cajaId: cajaExiste.id,
                                descripcion: 'Adelanto por reservación de reingreso',
                                tipoPagoId: tipoPagoExiste.id,
                                createdByUserId: userReservanteId,
                                reservaId: newReservaReingreso[0].id,
                                comprobantePagoId: nuevoComprobante[0].id,
                            });
                        }

                    }

                    return { ok: true, msg: 'Reserva creada correctamente' };
                }
                // TODO: crear la reserva
                const newReserva = await db.insert(reserva).values({
                    habitacionId: habitacionId,
                    tipoPagoId: tipoPagoId,
                    userId: userReservanteId,
                    clienteReservanteId: usuarioExiste.id,
                    pago: Number(total),
                    reingresoId: esConReingreso ? uniqueId : null,
                    // pago: (dataRange.end.hour >= 12 && dataRange.end.hour <= 18) || (dataRange.start.hour >= 5 && dataRange.start.hour < 10) ? Number(total) + precioHabitacion / 2 : (dataRange.end.hour >= 19 && dataRange.end.hour <= 23) || (dataRange.start.hour >= 1 && dataRange.start.hour <= 4) ? Number(total + precioHabitacion) : Number(total),
                    adelanto: adelantoEfectivo,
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
                    const tipoPagoRecojoExiste = await db.query.tipoPago.findFirst({
                        where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoId!),
                    });

                    if (!tipoPagoRecojoExiste) return { ok: false, msg: 'Tipo de pago no valido' };
                    // crear recojo
                    await db.insert(recojo).values({
                        precio: precioRecojo as number,
                        // cliente: '',
                        observacion: observation || 'Recojo sin ninguna observación',
                        reservaId: newReserva[0].id,
                        hora: horaRecojoNormlz!,
                        roomId: habitaionExiste.id,
                        isPaid: tipoPagoRecojoExiste.nombre !== 'Falta pagar' ? true : false,
                        ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { cajaId: cajaExiste.id }),
                        ...(tipoPagoRecojoExiste.nombre !== 'Falta pagar' && { tipoPagoId: tipoPagoRecojoExiste.id }),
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

                if (esConReingreso) {
                    // crear reserva de reingreso
                    // crear reserva de reingreso

                    const habitacionReingresoExiste = await db.query.habitacion.findFirst({
                        where: (habitacion, { eq }) => eq(habitacion.id, habitacionIdReingreso!),
                    });

                    if (!habitacionReingresoExiste) return { ok: false, msg: 'La habitacion de reingreso no es valida' };
                    // crear reserva de reingreso
                    const newReservaReingreso = await db.insert(reserva).values({
                        habitacionId: habitacionReingresoExiste.id,
                        tipoPagoId: tipoPagoId,
                        userId: userReservanteId,
                        clienteReservanteId: usuarioExiste.id,
                        // pago: (dataRange.end.hour >= 12 && dataRange.end.hour <= 18) || (dataRange.start.hour >= 5 && dataRange.start.hour < 10) ? Number(total) + precioHabitacion / 2 : (dataRange.end.hour >= 19 && dataRange.end.hour <= 23) || (dataRange.start.hour >= 1 && dataRange.start.hour <= 4) ? Number(total + precioHabitacion) : Number(total),
                        pago: Number(totalReingreso),
                        isReingreso: true,
                        reingresoId: uniqueId,
                        adelanto: adelantoReingresoEfectivo,
                        estado: estadoReservaReingreso,
                        fechaEntrada: fechaEntradaReingreso as Date,
                        fechaSalida: fechaSalidaReingreso as Date,
                        indice: Number(indice),
                        precioAcordado: Number(precioHabitacionReingreso),
                        color: color,
                        duracion: Number(duracionReingreso),
                        ...(precioRecojoReingreso! > 0 && { precioRecojo: Number(precioRecojoReingreso) }),
                        ...(precioRecojoReingreso! > 0 && { horaRecojo: horaRecojoReingresoNormlz }),
                        ...(observacionReingreso && { observacion: observacionReingreso }),
                        ...(direccion && { direccion: direccion }),
                    }).returning();

                    if (recojoReingreso) {

                        const tipoPagoRecojoReingresoExiste = await db.query.tipoPago.findFirst({
                            where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoRecojoReingresoId!),
                        });

                        if (!tipoPagoRecojoReingresoExiste) return { ok: false, msg: 'Tipo de pago no valido' };
                        // crear recojo
                        await db.insert(recojo).values({
                            precio: precioRecojoReingreso as number,
                            // cliente: '',
                            observacion: observacionReingreso || 'Recojo sin ninguna observación',
                            esSoloTraslado: servicioMobilidadReingreso === 'traslado' ? true : false,
                            traslado: servicioMobilidadReingreso === 'ambos' ? true : false,
                            reservaId: newReservaReingreso[0].id,
                            hora: horaRecojoReingresoNormlz!,
                            roomId: habitacionReingresoExiste.id,
                            isPaid: tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' ? true : false,
                            ...(tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' && { cajaId: cajaExiste.id }),
                            ...(tipoPagoRecojoReingresoExiste.nombre !== 'Falta pagar' && { tipoPagoId: tipoPagoRecojoReingresoExiste.id }),
                        });
                    }

                    if (!isFaltaPagar && adelantoReingresoEfectivo > 0) {
                        await db.insert(ingreso).values({
                            monto: Number(adelantoReingreso),
                            descripcion: `Adelanto de reingreso a ${habitacionReingresoExiste.nombre}`,
                            tipoPagoId: tipoPagoExiste.id,
                            createdByUserId: userReservanteId,
                            cajaId: cajaExiste.id,
                            isfromAdelanto: true,
                        });

                        // Crear adelanto
                        await db.insert(adelantoHabitacion).values({
                            roomId: habitacionReingresoExiste.id,
                            monto: Number(adelantoReingreso),
                            cajaId: cajaExiste.id,
                            descripcion: 'Adelanto por reservación de reingreso',
                            tipoPagoId: tipoPagoExiste.id,
                            createdByUserId: userReservanteId,
                            reservaId: newReservaReingreso[0].id,
                            // comprobantePagoId: nuevoComprobante[0].id,
                        });
                    }

                }

                return { ok: true, msg: 'Reserva creada correctamente' };
            }
        } catch (e) {
            console.log(e);
            return { ok: false, msg: 'Error al crear la reserva' }
        }
    });
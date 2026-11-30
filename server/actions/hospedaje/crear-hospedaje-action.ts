'use server';

// import { Reserva } from "@/interfaces";
import db from "@/server";
import { auth } from "@/server/auth";
import { adelantoHabitacion, comprobantePago, estadia, habitacion, huesped, ingreso, recojo, reserva, tipoComprobantePago } from "@/server/schema";
import { hospedajeSchema } from "@/types/hospedaje-schema";
import { actionClient } from "@/types/safe-action";
import { saveDocumentoAdjunto } from "@/lib/save-document";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

function parseOptionalDate(value?: Date | string | null): Date | undefined {
    if (!value) return undefined;
    if (value instanceof Date) {
        return Number.isNaN(value.getTime()) ? undefined : value;
    }
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value.trim()) ? `${value.trim()}T00:00:00` : value;
    const parsed = new Date(normalized);
    return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function isFaltaPagarNombre(nombre?: string | null): boolean {
    return nombre?.trim().toLowerCase() === 'falta pagar';
}

export const crearHospedajeAction = actionClient
    .inputSchema(hospedajeSchema)
    .action(async ({ clientInput: { adelanto, tipoPagoId, id, total, numHuespedes, dataRange, fechaEntrada, fechaSalida, habitacionId, precioHabitacion, duracion, estadia: tipoEstadia, huespedes, fechaEntradaNormlz, fechaSalidaNormlz, clienteReservanteId, fromReserva, reservaId, incluyeTraslado, horaTrasladoNormlz, tipoPagoTraslado, precioTraslado, observacionesTraslado, incluyeRuc, ruc, razonSocial, tipoComprobantePagoId } }) => {
        try {
            if (total === 0) return { ok: false, msg: 'No se pudo realizar la operación' };
            const session = await auth();
            if (!session?.user) return { ok: false, msg: 'No tiene autorización para esta operación' };
            const usuarioId = session.user.id;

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

            if (!cajaExiste) return { ok: false, msg: 'No hay ninguna caja abierta' };

            const reservaExist = reservaId
                ? await db.query.reserva.findFirst({
                    where: (reserva, { eq }) => eq(reserva.id, reservaId)
                })
                : undefined;

            const isHospedajeFaltaPagar = isFaltaPagarNombre(tipoPagoExist.nombre);
            const adelantoEfectivo = isHospedajeFaltaPagar ? 0 : adelanto;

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
                    ...(habitacionId && { habitacionId }),
                    ...(clienteReservanteId && { clienteReservanteId }),
                    ...(precioHabitacion && { precioAcordado: precioHabitacion }),
                    ...(usuarioId && { modifiedByUserId: usuarioId }),
                    ...(total && { pago: Number(total) }),
                    ...({ estadoPago: adelantoEfectivo === total ? 'pagado' : 'pendiente' }),
                }).where(eq(estadia.id, id));
                revalidatePath('/dashboard/recepcion');
                return { ok: true, msg: 'Hospedaje actualizado correctamente' };
            } else {
                const recojoReservaExist = reservaExist
                    ? await db.query.recojo.findFirst({
                        where: (recojo, { eq, and }) => and(eq(recojo.reservaId, reservaExist.id), eq(recojo.isActive, true))
                    })
                    : undefined;

                const debeCrearTraslado = Boolean(incluyeTraslado && !recojoReservaExist);
                let tipoDePagoTrasladoExiste: typeof tipoPagoExist | undefined = undefined;

                if (debeCrearTraslado) {
                    if (!tipoPagoTraslado) {
                        return { ok: false, msg: 'Tipo de pago de traslado no encontrado' };
                    }
                    tipoDePagoTrasladoExiste = await db.query.tipoPago.findFirst({
                        where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoTraslado)
                    });
                    if (!tipoDePagoTrasladoExiste) {
                        return { ok: false, msg: 'Tipo de pago de traslado no encontrado' };
                    }
                }

                const isTrasladoPagado = Boolean(
                    debeCrearTraslado &&
                    tipoDePagoTrasladoExiste &&
                    !isFaltaPagarNombre(tipoDePagoTrasladoExiste.nombre)
                );

                // Solo se genera comprobante si hay un pago efectivo (adelanto de hospedaje distinto a "Falta pagar"
                // o traslado con método de pago distinto a "Falta pagar").
                // Si en ambos casos el método de pago es "Falta pagar", no se genera ningún comprobante.
                const debeGenerarComprobanteHospedaje = !isHospedajeFaltaPagar && adelantoEfectivo > 0;
                const debeGenerarComprobante = debeGenerarComprobanteHospedaje || isTrasladoPagado;

                let tipoComprobanteExiste: typeof tipoComprobantePago.$inferSelect | undefined = undefined;
                if (debeGenerarComprobante) {
                    const comprobanteIdNum = Number(tipoComprobantePagoId);
                    if (!tipoComprobantePagoId || Number.isNaN(comprobanteIdNum)) {
                        return { ok: false, msg: 'El tipo de comprobante de pago no existe' };
                    }
                    tipoComprobanteExiste = await db.query.tipoComprobantePago.findFirst({
                        where: (tipoComprobantePago, { eq }) => eq(tipoComprobantePago.id, comprobanteIdNum)
                    });
                    if (!tipoComprobanteExiste) {
                        return { ok: false, msg: 'El tipo de comprobante de pago no existe' };
                    }
                }

                const result = await db.transaction(async (tx) => {
                    let comprobanteId: number | undefined = undefined;

                    if (debeGenerarComprobante && tipoComprobanteExiste) {
                        const nuevoCorrelative = tipoComprobanteExiste.correlative + 1;

                        await tx.update(tipoComprobantePago).set({
                            correlative: nuevoCorrelative,
                        }).where(eq(tipoComprobantePago.id, tipoComprobanteExiste.id));

                        const newNumero = String(nuevoCorrelative).padStart(9, '0');
                        const montoComprobante =
                            (debeGenerarComprobanteHospedaje ? adelantoEfectivo : 0) +
                            (isTrasladoPagado ? Number(precioTraslado || 0) : 0);

                        const nuevoComprobante = await tx.insert(comprobantePago).values({
                            numero: newNumero,
                            monto: montoComprobante,
                            estado: true,
                            createdAt: new Date(),
                            updateAt: new Date(),
                            createdByUserId: usuarioId,
                            tipoComprobantePagoId: tipoComprobanteExiste.id,
                        }).returning();

                        comprobanteId = nuevoComprobante[0].id;
                    }

                    if (debeGenerarComprobanteHospedaje && comprobanteId) {
                        await tx.insert(ingreso).values({
                            monto: adelantoEfectivo,
                            descripcion: `Adelanto de la ${hab.nombre}`,
                            tipoPagoId: tipoPagoExist.id,
                            createdByUserId: usuarioId!,
                            cajaId: cajaExiste.id,
                            comprobantePagoId: comprobanteId,
                            isfromAdelanto: true,
                        });
                    }

                    // crear el hospedaje
                    const newEstadia = await tx.insert(estadia).values({
                        fechaEntrada: fechaEntradaNormlz as Date,
                        fechaSalida: fechaSalidaNormlz as Date,
                        tipoPagoId: tipoPagoId,
                        estadoPago: adelantoEfectivo === total ? 'pagado' : 'pendiente',
                        habitacionId: hab.id,
                        clienteReservanteId: clienteReservanteId,
                        createdByUserId: usuarioId,
                        pago: Number(total),
                        precioAcordado: precioHabitacion,
                        adelanto: adelantoEfectivo,
                        numeroPersonas: huespedes.length,
                        ...(debeGenerarComprobanteHospedaje && comprobanteId ? { comprobantePagoId: comprobanteId } : {}),
                    }).returning();

                    if (debeGenerarComprobanteHospedaje && comprobanteId) {
                        await tx.insert(adelantoHabitacion).values({
                            descripcion: `Adelanto de la ${hab.nombre}`,
                            cajaId: cajaExiste.id,
                            roomId: hab.id,
                            createdByUserId: usuarioId,
                            tipoPagoId: tipoPagoExist.id,
                            monto: adelantoEfectivo,
                            createdAt: new Date(),
                            estadiaId: newEstadia[0].id,
                            comprobantePagoId: comprobanteId,
                        });
                    }

                    const aplicarRuc = Boolean(incluyeRuc && !isHospedajeFaltaPagar);

                    for await (const [, huesp] of huespedes.entries()) {
                        const huespedExist = await tx.query.huesped.findFirst({
                            where: (huesped, { eq }) => eq(huesped.numeroDocumento, huesp.numeroDocumento),
                            orderBy: (huesped, { desc }) => [desc(huesped.times), desc(huesped.id)],
                        });

                        // Procesar y guardar documento adjunto de forma única en carpeta local
                        const docToSave = huesp.documentoAdjunto;
                        const docPath = docToSave ? await saveDocumentoAdjunto(docToSave, huesp.numeroDocumento) : null;
                        const fechaIngresoPais = parseOptionalDate(huesp.fechaIngresoPais);

                        await tx.insert(huesped).values({
                            nombreCompleto: huesp.nombreCompleto,
                            tipoDocumentoId: huesp.tipoDocumentoId,
                            telefono: huesp.telefono,
                            ...(huesp.email && { email: huesp.email }),
                            direccion: huesp.direccion ?? '',
                            pais: huesp.pais,
                            paisResidencia: huesp.paisResidencia || huesp.pais,
                            times: huespedExist ? huespedExist.times! + 1 : 1,
                            numeroDocumento: huesp.numeroDocumento,
                            tipoHuesped: huesp.tipoHuesped,
                            habitacionId: hab.id,
                            estadiaId: newEstadia[0].id,
                            edad: huesp.edad ?? 18,
                            genero: (huesp.genero as "M" | "F") ?? "M",
                            ciudad: huesp.ciudad ?? '',
                            procedencia: huesp.procedencia ?? '',
                            destino: huesp.destino ?? '',
                            motivoViaje: huesp.motivoViaje as 'turismo' | 'negocios' | 'otro' ?? 'otro',
                            medioTransporte: huesp.medioTransporte ?? '',
                            ...(aplicarRuc && {
                                facurarNumeroDocumento: ruc,
                                facurarRazonSocial: razonSocial
                            }),
                            ...(docPath && { documentoEscaneado: docPath }),
                            ...(fechaIngresoPais && { fechaIngresoPais }),
                        }).returning();
                    }

                    if (recojoReservaExist) {
                        // si hay recojo previo de reserva, asignarlo a la estadia
                        await tx.update(recojo).set({
                            estanciaId: newEstadia[0].id,
                        }).where(eq(recojo.id, recojoReservaExist.id));
                    } else if (debeCrearTraslado && tipoDePagoTrasladoExiste) {
                        await tx.insert(recojo).values({
                            hora: horaTrasladoNormlz as Date,
                            precio: Number(precioTraslado || 0),
                            observacion: observacionesTraslado ?? '',
                            estanciaId: newEstadia[0].id,
                            roomId: hab.id,
                            cajaId: isTrasladoPagado ? cajaExiste.id : null,
                            esSoloTraslado: true,
                            ...(reservaExist && { reservaId: isTrasladoPagado ? reservaExist.id : null }),
                            ...(isTrasladoPagado && comprobanteId ? { comprobantePagoId: comprobanteId } : {}),
                            tipoPagoRecojoId: tipoDePagoTrasladoExiste.id,
                            isPaid: isTrasladoPagado,
                        });
                    }

                    if (fromReserva) {
                        const reservaTxExist = await tx.query.reserva.findFirst({
                            where: (reserva, { eq }) => eq(reserva.id, reservaId!),
                        });
                        if (!reservaTxExist) return { ok: false, msg: 'La reserva no existe' };

                        await tx.update(reserva).set({
                            estado: 'tomado',
                        }).where(eq(reserva.id, reservaId!));
                    }

                    await tx.update(habitacion).set({
                        estado: 'ocupado',
                    }).where(eq(habitacion.id, habitacionId));

                    return { ok: true, msg: 'Todo salio bien' };
                });

                if (result.ok) {
                    revalidatePath('/dashboard/recepcion');
                    return { ok: true, msg: 'Hospedaje creado correctamente' };
                } else {
                    return { ok: false, msg: result.msg };
                }
            }
        } catch (e) {
            return {
                ok: false,
                msg: 'Error la crear el hospedaje, revise su conexión a internet'
            };
        } finally {
            revalidatePath('/dashboard/recepcion');
        }
    })
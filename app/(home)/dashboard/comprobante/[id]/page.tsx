import db from "@/server";
import { notFound } from "next/navigation";
import { ComprobanteDetalle } from "./_ui/ComprobanteDetalle";

export default async function ComprobanteIdPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const comprobanteId = id ? Number(id) : undefined;

    if (!comprobanteId || isNaN(comprobanteId)) {
        notFound();
    }

    const comprobante = await db.query.comprobantePago.findFirst({
        where: (comprobantePago, { eq }) => eq(comprobantePago.id, comprobanteId),
        with: {
            tipoComprobantePago: true,
        },
    });

    if (!comprobante) {
        notFound();
    }

    const [
        empresa,
        emisorUser,
        reservas,
        venta,
        habitacionAlquiler,
        estadiasDirectas,
        adelantoDirecto,
        recojoDirecto,
    ] = await Promise.all([
        db.query.empresa.findFirst(),
        comprobante.createdByUserId
            ? db.query.users.findFirst({
                  where: (users, { eq }) => eq(users.id, comprobante.createdByUserId!),
                  columns: { name: true, lastname: true, username: true },
              })
            : Promise.resolve(null),
        db.query.reserva.findMany({
            where: (reserva, { eq }) => eq(reserva.comprobantePagoId, comprobanteId),
            with: {
                clienteReservante: true,
                habitacion: true,
                tipoPago: true,
                userReservante: true,
                recojo: {
                    with: {
                        tipoPagoRecojo: true,
                    },
                },
            },
            orderBy: (reserva, { asc }) => [asc(reserva.isReingreso), asc(reserva.fechaEntrada)],
        }),
        db.query.venta.findFirst({
            where: (venta, { eq }) => eq(venta.comprobantePagoId, comprobanteId),
            with: {
                productoVenta: {
                    with: {
                        producto: true,
                    },
                },
                adicional: {
                    with: {
                        producto: true,
                    },
                },
                tipoDePago: true,
                user: true,
            },
        }),
        db.query.habitacionAlquiler.findFirst({
            where: (habitacionAlquiler, { eq }) =>
                eq(habitacionAlquiler.comprobantePagoId, comprobanteId),
            with: {
                tipoPago: true,
            },
        }),
        db.query.estadia.findMany({
            where: (estadia, { eq }) => eq(estadia.comprobantePagoId, comprobanteId),
            with: {
                habitacion: true,
                huespedes: true,
            },
        }),
        db.query.adelantoHabitacion.findFirst({
            where: (adelantoHabitacion, { eq }) =>
                eq(adelantoHabitacion.comprobantePagoId, comprobanteId),
            with: {
                habitacion: true,
            },
        }),
        db.query.recojo.findFirst({
            where: (recojo, { eq }) => eq(recojo.comprobantePagoId, comprobanteId),
            with: {
                habitacion: true,
                tipoPagoRecojo: true,
                reserva: {
                    with: {
                        clienteReservante: true,
                    },
                },
            },
        }),
    ]);

    const emisorNombre = emisorUser
        ? [emisorUser.name, emisorUser.lastname].filter(Boolean).join(" ").trim() ||
          emisorUser.username
        : null;

    // 1. Checkout (habitacionAlquiler)
    let alquilerData = null;
    if (habitacionAlquiler) {
        const [alquilerHabitacion, alquilerAdicionales] = await Promise.all([
            estadiasDirectas[0]?.habitacion
                ? Promise.resolve(estadiasDirectas[0].habitacion)
                : db.query.habitacion.findFirst({
                      where: (habitacion, { eq }) =>
                          eq(habitacion.id, habitacionAlquiler.habitacionId),
                  }),
            db.query.adicional.findMany({
                where: (adicional, { eq }) =>
                    eq(adicional.habitacionAlquilerId, habitacionAlquiler.id),
                with: {
                    producto: true,
                },
            }),
        ]);

        alquilerData = {
            id: habitacionAlquiler.id,
            total: habitacionAlquiler.total,
            recivio: habitacionAlquiler.recivio,
            descuento: habitacionAlquiler.descuento,
            tipoPagoNombre: habitacionAlquiler.tipoPago?.nombre ?? null,
            habitacion: alquilerHabitacion
                ? { nombre: alquilerHabitacion.nombre, numero: alquilerHabitacion.numero }
                : null,
            estadias: estadiasDirectas.map((est) => ({
                id: est.id,
                pago: est.pago,
                adelanto: est.adelanto,
                precioAcordado: est.precioAcordado,
                estadoPago: est.estadoPago,
                fechaEntrada: est.fechaEntrada,
                fechaSalida: est.fechaSalida,
                habitacion: est.habitacion
                    ? { nombre: est.habitacion.nombre, numero: est.habitacion.numero }
                    : null,
                huespedPrincipal: est.huespedes?.[0]
                    ? {
                          nombreCompleto: est.huespedes[0].nombreCompleto,
                          numeroDocumento: est.huespedes[0].numeroDocumento,
                          telefono: est.huespedes[0].telefono,
                          direccion: est.huespedes[0].direccion,
                      }
                    : null,
            })),
            adicionales: alquilerAdicionales.map((ad) => ({
                cantidad: ad.cantidad,
                precio: ad.precio,
                total: ad.total,
                observacion: ad.observacion,
                productoNombre: ad.producto?.nombre ?? null,
            })),
        };
    }

    // 2. Check-in (estadia) o Adelanto de habitación ocupada (adelantoHabitacion)
    let hospedajeData = null;
    if (
        !alquilerData &&
        reservas.length === 0 &&
        !venta &&
        (estadiasDirectas.length > 0 || adelantoDirecto)
    ) {
        let targetEstadia: (typeof estadiasDirectas)[number] | null = estadiasDirectas[0] ?? null;

        if (!targetEstadia && adelantoDirecto?.estadiaId) {
            targetEstadia =
                (await db.query.estadia.findFirst({
                    where: (estadia, { eq }) => eq(estadia.id, adelantoDirecto.estadiaId!),
                    with: {
                        habitacion: true,
                        huespedes: true,
                    },
                })) ?? null;
        }

        // Respaldo para adelantos antiguos que no guardaron estadiaId
        if (!targetEstadia && adelantoDirecto) {
            if (adelantoDirecto.activo) {
                targetEstadia =
                    (await db.query.estadia.findFirst({
                        where: (estadia, { and, eq }) =>
                            and(
                                eq(estadia.habitacionId, adelantoDirecto.roomId),
                                eq(estadia.checkOut, false)
                            ),
                        with: {
                            habitacion: true,
                            huespedes: true,
                        },
                        orderBy: (estadia, { desc }) => [desc(estadia.fechaEntrada)],
                    })) ?? null;
            }

            if (!targetEstadia && adelantoDirecto.createdAt) {
                const candidateEstadia = await db.query.estadia.findFirst({
                    where: (estadia, { and, eq, lte }) =>
                        and(
                            eq(estadia.habitacionId, adelantoDirecto.roomId),
                            lte(estadia.fechaEntrada, adelantoDirecto.createdAt!)
                        ),
                    with: {
                        habitacion: true,
                        huespedes: true,
                    },
                    orderBy: (estadia, { desc }) => [desc(estadia.fechaEntrada)],
                });

                if (candidateEstadia) {
                    const salidaLimite = new Date(candidateEstadia.fechaSalida);
                    salidaLimite.setDate(salidaLimite.getDate() + 2);
                    if (new Date(adelantoDirecto.createdAt) <= salidaLimite) {
                        targetEstadia = candidateEstadia;
                    }
                }
            }
        }

        const tipoPagoId = adelantoDirecto?.tipoPagoId ?? targetEstadia?.tipoPagoId ?? null;
        const [tipoPagoHospedaje, clienteReservante, recojosEstadia] = await Promise.all([
            tipoPagoId
                ? db.query.tipoPago.findFirst({
                      where: (tipoPago, { eq }) => eq(tipoPago.id, tipoPagoId),
                  })
                : Promise.resolve(null),
            targetEstadia?.clienteReservanteId
                ? db.query.clienteReservante.findFirst({
                      where: (clienteReservante, { eq }) =>
                          eq(clienteReservante.id, targetEstadia!.clienteReservanteId!),
                  })
                : Promise.resolve(null),
            targetEstadia
                ? db.query.recojo.findMany({
                      where: (recojo, { eq }) => eq(recojo.estanciaId, targetEstadia!.id),
                  })
                : Promise.resolve([]),
        ]);

        if (targetEstadia) {
            hospedajeData = {
                id: targetEstadia.id,
                pago: targetEstadia.pago,
                adelanto: targetEstadia.adelanto,
                precioAcordado: targetEstadia.precioAcordado,
                estadoPago: targetEstadia.estadoPago,
                checkOut: targetEstadia.checkOut,
                fechaEntrada: targetEstadia.fechaEntrada,
                fechaSalida: targetEstadia.fechaSalida,
                habitacion: targetEstadia.habitacion
                    ? {
                          nombre: targetEstadia.habitacion.nombre,
                          numero: targetEstadia.habitacion.numero,
                      }
                    : adelantoDirecto?.habitacion
                      ? {
                            nombre: adelantoDirecto.habitacion.nombre,
                            numero: adelantoDirecto.habitacion.numero,
                        }
                      : null,
                huespedPrincipal: targetEstadia.huespedes?.[0]
                    ? {
                          nombreCompleto: targetEstadia.huespedes[0].nombreCompleto,
                          numeroDocumento: targetEstadia.huespedes[0].numeroDocumento,
                          telefono: targetEstadia.huespedes[0].telefono,
                          direccion: targetEstadia.huespedes[0].direccion,
                      }
                    : null,
                clienteReservante: clienteReservante
                    ? {
                          nombreCompleto: clienteReservante.nombreCompleto,
                          numeroDocumento: clienteReservante.numeroDocumento,
                          telefono: clienteReservante.telefono,
                          direccion: clienteReservante.direccion,
                      }
                    : null,
                tipoPagoNombre: tipoPagoHospedaje?.nombre ?? null,
                adelantoComprobante: adelantoDirecto
                    ? {
                          monto: adelantoDirecto.monto,
                          descripcion: adelantoDirecto.descripcion,
                      }
                    : null,
                recojos: recojosEstadia.map((rc) => ({
                    precio: rc.precio,
                    isPaid: rc.isPaid,
                    esSoloTraslado: rc.esSoloTraslado,
                    traslado: rc.traslado,
                    comprobantePagoId: rc.comprobantePagoId,
                })),
            };
        }
    }

    // 3. Pago independiente de recojo / traslado
    let recojoData = null;
    if (!alquilerData && !hospedajeData && reservas.length === 0 && !venta && recojoDirecto) {
        let clienteRecojo: {
            nombreCompleto: string;
            numeroDocumento: string;
            telefono: string | null;
            direccion: string | null;
        } | null = recojoDirecto.reserva?.clienteReservante
            ? {
                  nombreCompleto: recojoDirecto.reserva.clienteReservante.nombreCompleto,
                  numeroDocumento: recojoDirecto.reserva.clienteReservante.numeroDocumento,
                  telefono: recojoDirecto.reserva.clienteReservante.telefono,
                  direccion: recojoDirecto.reserva.clienteReservante.direccion,
              }
            : null;

        if (!clienteRecojo && recojoDirecto.estanciaId) {
            const estRecojo = await db.query.estadia.findFirst({
                where: (estadia, { eq }) => eq(estadia.id, recojoDirecto.estanciaId!),
                with: {
                    huespedes: true,
                },
            });
            if (estRecojo?.huespedes?.[0]) {
                clienteRecojo = {
                    nombreCompleto: estRecojo.huespedes[0].nombreCompleto,
                    numeroDocumento: estRecojo.huespedes[0].numeroDocumento,
                    telefono: estRecojo.huespedes[0].telefono,
                    direccion: estRecojo.huespedes[0].direccion,
                };
            }
        }

        recojoData = {
            id: recojoDirecto.id,
            precio: recojoDirecto.precio,
            isPaid: recojoDirecto.isPaid,
            esSoloTraslado: recojoDirecto.esSoloTraslado,
            traslado: recojoDirecto.traslado,
            observacion: recojoDirecto.observacion,
            tipoPagoNombre: recojoDirecto.tipoPagoRecojo?.nombre ?? null,
            habitacion: recojoDirecto.habitacion
                ? {
                      nombre: recojoDirecto.habitacion.nombre,
                      numero: recojoDirecto.habitacion.numero,
                  }
                : null,
            cliente: clienteRecojo,
        };
    }

    return (
        <ComprobanteDetalle
            comprobante={comprobante}
            empresa={empresa ?? null}
            emisorNombre={emisorNombre}
            reservas={reservas}
            venta={venta ?? null}
            alquiler={alquilerData}
            hospedaje={hospedajeData}
            recojo={recojoData}
        />
    );
}

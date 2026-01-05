'use server';

import { crearReservaSchema } from "@/types/crear-reserva-schema";
import { actionClient } from "@/types/safe-action";
import db from "..";
import { clienteReservante, reserva, tipoDocumento } from "../schema";
import { auth } from "../auth";
import { eq } from "drizzle-orm";

export const crearReservaAction = actionClient
    .inputSchema(crearReservaSchema)
    .action(async ({ parsedInput: { nombreCompleto, tipoDocumentoId, numeroDocumento, telefono, email, precioRecojo, adelanto, direccion, horaRecojo, observation, total, habitacionId, dataRange, id, tipoPagoId } }) => {
        // console.log('Creating reservation with data:', { nombreCompleto, tipoDocumentoId, numeroDocumento, telefono, email, precioRecojo, adelanto, direccion, horaRecojo, observation });
        // agregar los ingresos a la caja
        // console.log(nombreCompleto);
        // console.log(tipoDocumentoId);
        // console.log(numeroDocumento);
        // console.log(telefono);
        // console.log(email);
        // console.log(precioRecojo);
        // console.log(adelanto);
        // console.log(direccion);
        // console.log(horaRecojo);
        // console.log(observation);
        // console.log(total);
        // console.log(habitacionId);
        // console.log({ dataRange });
        // console.log({ horaRecojo });
        // const date = new Date(horaRecojo!.hour, horaRecojo!.minute);

        // const formattedTime = new Intl.DateTimeFormat('es-PE', {
        //     hour: 'numeric',
        //     minute: '2-digit',
        //     hour12: true // Explicitly use 12-hour clock
        // }).format(date);

        // return { ok: true, msg: 'Reserva creada correctamente', formattedTime };
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'Please Sign in' };

            const userReservante = session.user.id;
            // return { ok: true, msg: 'Reserva creada correctamente' }
            // TODO: Implement reservation creation logic
            // return { ok: true, msg: 'Reserva creada correctamente' }
            // verficar si el usuario existe
            const usuarioExiste = await db.query.clienteReservante.findFirst({
                where: (clienteReservante, { eq }) => eq(clienteReservante.numeroDocumento, numeroDocumento),
            });

            const { start, end } = dataRange;
            const fechaEntradaNormalized = new Date(Number(start.year), Number(start.month), Number(start.day), Number(start.hour), Number(start.minute), 0);
            const fechaSalidaNormalized = new Date(Number(end.year), Number(end.month), Number(end.day), Number(end.hour), Number(end.minute), 0);
            const fechaRecojoNormalized = new Date(Number(start.year), Number(start.month), Number(start.day), Number(horaRecojo?.hour), Number(horaRecojo?.minute), 0);

            if (id) {
                let estadoReserva: 'no-confirmado' | 'confirmado' | 'confirmado-recojo' | 'cancelado' = 'no-confirmado';
                if (adelanto > 0 && precioRecojo > 0) {
                    estadoReserva = 'confirmado-recojo';
                } else if (adelanto > 0) {
                    estadoReserva = 'confirmado';
                }
                //actualizar la reserva
                // console.log('Actualizar reserva con ID:', id);
                await db.update(reserva).set({
                    ...(dataRange && { fechaEntrada: fechaEntradaNormalized.toISOString() }),
                    ...(dataRange && { fechaSalida: fechaSalidaNormalized.toISOString() }),
                    ...(horaRecojo && { horaRecojo: fechaRecojoNormalized.toISOString() }),
                    ...(estadoReserva && { estado: estadoReserva }),
                    ...(total && { pago: total }),
                    ...(adelanto && { adelanto: adelanto }),
                    ...(precioRecojo && { precioRecojo: precioRecojo }),
                }).where(eq(reserva.id, id));
            }

            if (!usuarioExiste) {
                let estadoReserva: 'no-confirmado' | 'confirmado' | 'confirmado-recojo' | 'cancelado' = 'no-confirmado';
                if (adelanto > 0 && precioRecojo > 0) {
                    estadoReserva = 'confirmado-recojo';
                } else if (adelanto > 0) {
                    estadoReserva = 'confirmado';
                }
                // crear nuevo usuario
                const newClienteReservante = await db.insert(clienteReservante).values({
                    nombreCompleto: nombreCompleto,
                    telefono: telefono.toString(),
                    numeroDocumento: numeroDocumento,
                    tipoDocumentoId: tipoDocumentoId,
                    habitualidad: 1,
                    ...(direccion && { direccion }),
                    ...(email && { email }),
                    // habitacionId: habitacionId,
                }).returning();
                // TODO: crear la reserva
                const newReserva = await db.insert(reserva).values({
                    habitacionId: habitacionId,
                    tipoPagoId: tipoPagoId,
                    userId: userReservante,
                    clienteReservanteId: newClienteReservante[0].id,
                    pago: Number(total),
                    adelanto: Number(adelanto),
                    estado: estadoReserva,
                    fechaEntrada: fechaEntradaNormalized.toISOString(),
                    fechaSalida: fechaSalidaNormalized.toISOString(),
                    ...(precioRecojo && { precioRecojo: Number(precioRecojo) }),
                    ...(horaRecojo && { horaRecojo: fechaRecojoNormalized.toISOString() }),
                    ...(observation && { observacion: observation }),
                    ...(direccion && { direccion: direccion }),
                });
                return { ok: true, msg: 'Reserva creada correctamente' };
            } else {
                // TODO:actualizar el usuario
                // TODO: crear la reserva
                // const newReserva = await db.insert(reserva).values({
                // })
            }
            // const nreReserva = await db.insert(reserva).values({
            //     fechaEntrada: 
            // });
            return { ok: true, msg: 'Reserva creada correctamente' }

        } catch (e) {
            return { ok: false, msg: 'Error al crear la reserva' }
        }
    });
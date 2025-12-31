'use server';

import { crearReservaSchema } from "@/types/crear-reserva-schema";
import { actionClient } from "@/types/safe-action";
import db from "..";
import { clienteReservante, reserva } from "../schema";
import { auth } from "../auth";

export const crearReservaAction = actionClient
    .inputSchema(crearReservaSchema)
    .action(async ({ parsedInput: { nombreCompleto, tipoDocumentoId, numeroDocumento, telefono, email, precioRecojo, adelanto, direccion, horaRecojo, observation, total, habitacionId, fechaEntrada, fechaSalida, horaSalida, horaEntrada } }) => {
        // console.log('Creating reservation with data:', { nombreCompleto, tipoDocumentoId, numeroDocumento, telefono, email, precioRecojo, adelanto, direccion, horaRecojo, observation });
        // agregar los ingresos a la caja
        // return { ok: true, msg: 'Reserva creada correctamente' }
        console.log(fechaEntrada);
        console.log(fechaSalida);
        console.log(horaEntrada);
        console.log(horaSalida);
        try {
            const session = await auth();
            if (!session) return { ok: false, msg: 'Please Sign in' };
            const userReserve = session.user.id;
            // TODO: Implement reservation creation logic
            if (adelanto === total) {
                // si el adelanto es igual al total, se debe establecer el estado de la reserva como pagada
            }
            // verfiicar si el usuario existe
            const usuarioExiste = await db.query.clienteReservante.findFirst({
                where: (clienteReservante, { eq }) => eq(clienteReservante.numeroDocumento, numeroDocumento),
            })

            if (!usuarioExiste) {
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
                // const newReserva = await db.insert(reserva).values({
                //     habitacionId: habitacionId,
                //     clienteReservanteId: newClienteReservante[0].id,
                //     fechaEntrada: 
                // })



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
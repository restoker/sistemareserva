'use server';

import db from "@/server";
// import { parseAbsoluteToLocal } from "@internationalized/date";
import console from "console";


export const getReservasByRoomAction = async (roomId: string) => {
    try {

        const reservas = await db.query.reserva.findMany({
            where: (reserva, { eq, ne, and }) => and(ne(reserva.estado, 'cancelado'), ne(reserva.estado, 'tomado'), eq(reserva.habitacionId, roomId)),
            with: {
                habitacion: true,
                clienteReservante: true,
                recojo: true,
            }
        });

        const estadiaUsuario = await db.query.estadia.findMany({
            where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, roomId), eq(estadia.checkOut, false)),
            columns: {
                fechaEntrada: true,
                fechaSalida: true,
                habitacionId: true,
            }
        });

        const estadiaUnica = estadiaUsuario[0];

        const dataEstadia = estadiaUnica ? [
            { fechaEntrada: estadiaUnica.fechaEntrada, fechaSalida: estadiaUnica.fechaSalida }
        ] : [];
        // const dataEstadia = estadiaUnica ? [
        //     parseAbsoluteToLocal(new Date(estadiaUnica.fechaEntrada).toISOString()),
        //     parseAbsoluteToLocal(new Date(estadiaUnica.fechaSalida).toISOString()).add({ days: -1 })
        // ] : [];

        // const dataUnAvailable = reservas.map((reserva) => {
        //     const fechaEntrada = parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString());
        //     const fechaSalida = parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()).add({ days: -1 });
        //     return [fechaEntrada, fechaSalida]
        // })

        const dataUnAvailable = reservas.map((reserva) => {
            return ({ fechaEntrada: reserva.fechaEntrada, fechaSalida: reserva.fechaSalida })
        })

        // console.log(dataEstadia);
        // console.log(dataUnAvailable);

        if (!reservas) return { ok: false, msg: 'Reservas no encontradas' };
        return { ok: true, data: [...dataUnAvailable, ...dataEstadia] }
        // return { ok: true, data: [...dataUnAvailable, ...dataEstadia] };
    } catch (e) {
        console.log(e);
        return { ok: false, msg: 'Error al obtener las reservas' };
    }
};
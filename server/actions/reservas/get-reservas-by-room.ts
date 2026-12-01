'use server';

import db from "@/server";
import { auth } from "@/server/auth";

export interface RangoOcupado {
    fechaEntrada: Date;
    fechaSalida: Date;
}

export const getReservasByRoomAction = async (roomId: string) => {
    try {
        const session = await auth();
        if (!session?.user) {
            return { ok: false, msg: 'No tiene autorización para esta operación', data: [] as RangoOcupado[] };
        }

        if (!roomId || roomId.trim() === '') {
            return { ok: false, msg: 'Habitación no válida', data: [] as RangoOcupado[] };
        }

        const [reservas, estadiasActivas] = await Promise.all([
            db.query.reserva.findMany({
                where: (reserva, { eq, and, or, isNull, notInArray }) =>
                    and(
                        eq(reserva.habitacionId, roomId),
                        or(isNull(reserva.estado), notInArray(reserva.estado, ['cancelado', 'tomado']))
                    ),
                columns: {
                    fechaEntrada: true,
                    fechaSalida: true,
                },
            }),
            db.query.estadia.findMany({
                where: (estadia, { eq, and }) =>
                    and(eq(estadia.habitacionId, roomId), eq(estadia.checkOut, false)),
                columns: {
                    fechaEntrada: true,
                    fechaSalida: true,
                },
            }),
        ]);

        const dataUnAvailable: RangoOcupado[] = [
            ...reservas.map((r) => ({ fechaEntrada: r.fechaEntrada, fechaSalida: r.fechaSalida })),
            ...estadiasActivas.map((e) => ({ fechaEntrada: e.fechaEntrada, fechaSalida: e.fechaSalida })),
        ];

        return { ok: true, data: dataUnAvailable };
    } catch (e) {
        console.error('Error en getReservasByRoomAction:', e);
        return { ok: false, msg: 'Error al obtener las reservas', data: [] as RangoOcupado[] };
    }
};

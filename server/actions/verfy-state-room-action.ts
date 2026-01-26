'use server';

import db from "..";

export const verfyStateRoomAction = async (roomId: string) => {
    try {
        // verificar si la habitacion existe
        const room = await db.query.habitacion.findFirst({
            where: (habitacion, { eq }) => eq(habitacion.id, roomId),
        });
        if (!room) return { ok: false, msg: 'Habitacion no encontrada' };





    } catch (e) {
        return { ok: false, msg: 'Error al verificar el estado de la habitacion' };
    }
}
'use server';

import db from "..";

export const getHabitacionAction = async (id: string) => {
    try {
        // verfiicar si la habitacion existe

        const existe = await db.query.habitacion.findFirst({
            where: (habitacion, { eq }) => eq(habitacion.id, id),
        })
        if (!existe) return { ok: false, msg: 'Habitacion no encontrada' };
        const amenities = await db.query.amenitiesHabitacion.findMany({
            where: (amenitiesHabitacion, { eq }) => eq(amenitiesHabitacion.habitacionId, id),
        })
        const dataToSend = {
            ...existe,
            amenities: amenities.map((amenitiesHabitacion) => amenitiesHabitacion.amenitiesId),
        }
        return { ok: true, msg: 'Habitacion encontrada', data: dataToSend };
    } catch (e) {
        return {
            ok: false,
            msg: 'Error al obtener la habitacion',
        }
    }
} 
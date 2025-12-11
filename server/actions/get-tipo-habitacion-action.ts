'use server';

import db from "..";

export const getTipoHabitacionAction = async (id: string) => {
    try {
        const tipoHabitacionExistente = await db.query.tipoHabitacion.findFirst({
            where: (tipoHabitacion, { eq }) => eq(tipoHabitacion.id, id)
        });

        if (!tipoHabitacionExistente) return { ok: false, msg: 'Tipo de habitacion no encontrado' }

        return {
            ok: true,
            data: tipoHabitacionExistente,
            msg: 'Tipo de habitacion obtenido correctamente',
        };
    } catch (e) {
        return {
            ok: false,
            data: null,
            msg: 'Error al obtener el tipo de habitacion',
        };
    }

}
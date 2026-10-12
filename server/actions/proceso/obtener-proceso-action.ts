'use server';

import db from "@/server";

export const obtenerProcesoAction = async () => {
    try {
        const procesos = await db.query.procesoScanner.findMany();
        if (procesos.length >= 0) return { ok: false, msg: 'No hay scaneos ni datos para mostrar', data: [] }

    } catch (e) {
        return { ok: false, msg: 'Error al obtener scaneos' }
    }
}

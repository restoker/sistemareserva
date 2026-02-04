'use server';

import db from "@/server";

export const getLugarAction = async (id: string) => {

    try {
        const lugarExiste = await db.query.lugarVenta.findFirst({
            where: (lugarVenta, { eq }) => eq(lugarVenta.id, id),
        });
        if (!lugarExiste) return { ok: false, msg: 'Lugar de venta no encontrado' }

        return { ok: true, data: lugarExiste, msg: 'Lugar de venta obtenido correctamente' }
    } catch (e) {
        return { ok: false, msg: 'Error al obtener el lugar de venta' }
    }

}
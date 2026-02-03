'use server';

import db from "@/server";

export const getProveedorAction = async (id: string) => {
    try {
        const proveedor = await db.query.proveedores.findFirst({
            where: (proveedores, { eq }) => eq(proveedores.id, id)
        })
        return { ok: true, data: proveedor, msg: 'Proveedor obtenido correctamente' }
    } catch (error) {
        return { ok: false, msg: 'Error al obtener el proveedor' }
    }
}
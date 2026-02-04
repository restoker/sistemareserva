'use server';

import db from "@/server";
import { auth } from "@/server/auth";

export const getProductAction = async (id: string) => {
    try {
        const session = await auth();
        if (!session?.user) return { ok: false, data: null, msg: 'Usuario no autenticado' };
        // verficar si el producto existe
        const productoExiste = await db.query.producto.findFirst({
            where: (producto, { eq }) => eq(producto.id, id),
        });
        if (!productoExiste) return { ok: false, msg: 'Producto no encontrado' };

        return { ok: true, data: productoExiste, msg: 'Producto encontrado' };

    } catch (e) {
        return { ok: false, msg: 'Error al obtener el producto' };
    }
}
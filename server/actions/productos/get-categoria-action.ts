'use server';

import db from "@/server";

export const getCategoriaAction = async (id: string) => {
    try {
        const categoriaExiste = await db.query.categoriaProducto.findFirst({ where: (categoriaProducto, { eq }) => eq(categoriaProducto.id, id) })
        if (!categoriaExiste) {
            return { ok: false, msg: 'Categoria no encontrada' };
        }
        return { ok: true, data: categoriaExiste };
    } catch (e) {
        return { ok: false, msg: 'Error al obtener la categoria' };
    }
}
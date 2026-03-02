'use server';

import db from "@/server";
import { auth } from "@/server/auth";

export const getUserAction = async ({ id }: { id: string }) => {
    try {

        const session = await auth();
        if (!session?.user) return { ok: false, msg: 'No hay usuario autenticado' };

        if (session.user.role !== 'admin' && session.user.role !== 'superadmin') return { ok: false, msg: 'No tienes permiso para obtener usuarios' };
        // verficiar si el usuario existe
        const usuario = await db.query.users.findFirst({
            where: (usuario, { eq }) => eq(usuario.id, id),
        });

        if (!usuario) return { ok: false, msg: 'Usuario no encontrado' };

        return { ok: true, msg: 'Usuario obtenido correctamente', usuario };
    } catch (e) {
        return { ok: false, msg: 'Error al obtener usuario, intente más tarde' }
    }
}
'use server';

import db from "@/server";
import { auth } from "@/server/auth";
import { adicional } from "@/server/schema";
import { eq } from "drizzle-orm";

export const eliminarExtraAction = async (idExtra: string) => {
    try {
        //
        const session = await auth();
        if (!session) return { ok: false, msg: 'No se tiene permiso para realizar este tipo de operaciones' };
        const rol = session.user.role;
        if (rol !== 'admin' && rol !== 'superadmin') return { ok: false, mag: 'No tiene permiso para realizar este tipo de operaciones' };

        //verificar si el extra existe
        const extraExiste = await db.query.adicional.findFirst({
            where: (adicional, { eq }) => eq(adicional.id, idExtra),
        })

        if (!extraExiste) return { ok: false, msg: 'El extra no existe' };

        //eliminar el extra
        await db.delete(adicional).where(eq(adicional.id, idExtra));


        return { ok: true, msg: 'Extra eliminado correctamente' };
    } catch (e) {
        return { ok: false, msg: 'Error en el servidor, intente mas tarde' };
    }
}
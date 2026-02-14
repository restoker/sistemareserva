'use server';

import { Empresa } from "@/interfaces";
import db from "@/server";

export const getEmpresaAction = async (id: string): Promise<{ ok: boolean, data: Empresa | undefined, msg: string }> => {
    try {
        const empresa = await db.query.empresa.findFirst({
            where: (empresa, { eq }) => eq(empresa.id, id)
        });
        if (!empresa) return { ok: false, data: undefined, msg: 'Empresa no encontrada' }
        return { ok: true, data: empresa, msg: 'Empresa obtenida correctamente' };
    } catch (e) {
        return { ok: false, data: undefined, msg: 'Error al obtener la empresa' };
    }
}
'use server';

import db from "@/server";
import { revalidatePath } from "next/cache";

export const getReporteFechaAction = async ({ fechaInicial, fechaFinal }: { fechaInicial: Date, fechaFinal: Date }) => {
    try {
        const comprasByDate = await db.query.compras.findMany({
            where: (compras, { and, lte, gte }) => and(
                lte(compras.createdAt, fechaFinal),
                gte(compras.createdAt, fechaInicial)
            ),
            with: {
                proveedor: {
                    columns: {
                        nombre: true,
                        telefono: true,
                        direccion: true,
                    }
                },
                tipoComprobantePago: {
                    columns: {
                        nombre: true,
                    }
                },
                usuario: {
                    columns: {
                        name: true,
                        id: true,
                    }
                }
            }
        });
        // console.log(ingresosByDate); 
        revalidatePath('/dashboard/inventario/reportes');
        return { ok: true, msg: 'Compras obtenidas correctamente', data: comprasByDate };
    } catch (e) {
        // console.log(e);
        return { ok: false, msg: 'Error al obtener las compras', data: null };
    }
}
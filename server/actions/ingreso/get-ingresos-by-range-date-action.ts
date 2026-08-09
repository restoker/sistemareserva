'use server';

import db from "@/server";
import { revalidatePath } from "next/cache";

export const getIngresosByRangeDateAction = async ({ fechaInicial, fechaFinal }: { fechaInicial: Date, fechaFinal: Date }) => {
    try {
        const inicio = new Date(fechaInicial);
        inicio.setHours(0, 0, 0, 0);

        const fin = new Date(fechaFinal);
        fin.setHours(23, 59, 59, 999);

        const ingresosByDate = await db.query.ingreso.findMany({
            where: (ingreso, { and, lte, gte }) => and(
                lte(ingreso.createdAt, fin),
                gte(ingreso.createdAt, inicio)
            ),
            with: {
                createdByUser: {
                    columns: {
                        name: true,
                    }
                },
                tipoPago: {
                    columns: {
                        id: true,
                        nombre: true,
                    }
                }
            }
        });
        
        revalidatePath('/dashboard/ingresos/reportes');
        return { ok: true, msg: 'Ingresos obtenidos correctamente', data: ingresosByDate };
    } catch (e) {
        console.log(e);
        return { ok: false, msg: 'Error al obtener los ingresos', data: null };
    }
}
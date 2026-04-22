'use server';

import db from "@/server";
import { revalidatePath } from "next/cache";

export const getIngresosByRangeDateAction = async ({ fechaInicial, fechaFinal }: { fechaInicial: Date, fechaFinal: Date }) => {
    try {
        const ingresosByDate = await db.query.ingreso.findMany({
            where: (ingreso, { and, lte, gte }) => and(
                lte(ingreso.createdAt, fechaFinal),
                gte(ingreso.createdAt, fechaInicial)
            ),
            with: {
                createdByUser: {
                    columns: {
                        name: true,
                    }
                }
            }
        });
        // console.log(ingresosByDate); 
        revalidatePath('/dashboard/ingresos/reportes');
        return { ok: true, msg: 'Ingresos obtenidos correctamente', data: ingresosByDate };
    } catch (e) {
        console.log(e);
        return { ok: false, msg: 'Error al obtener los ingresos', data: null };
    }
}
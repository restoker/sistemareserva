'use server';

import db from "@/server";

export const getEgresosByRangeDateAction = async ({ fechaInicial, fechaFinal }: { fechaInicial: Date, fechaFinal: Date }) => {
    try {
        // Ajustar fechaInicial al inicio del día y fechaFinal al final del día
        const inicio = new Date(fechaInicial);
        inicio.setHours(0, 0, 0, 0);

        const fin = new Date(fechaFinal);
        fin.setHours(23, 59, 59, 999);

        const egresosByDate = await db.query.egreso.findMany({
            where: (egreso, { and, lte, gte }) => and(
                lte(egreso.createdAt, fin),
                gte(egreso.createdAt, inicio)
            ),
            with: {
                createdByUser: {
                    columns: {
                        name: true,
                    }
                }
            }
        })
        // console.log(egresosByDate);
        // return { ok: true, msg: 'todo bien :D' }
        return { ok: true, msg: 'Egresos obtenidos correctamente', data: egresosByDate };
    } catch (e) {
        console.log(e);
        return { ok: false, msg: 'Error al obtener los egresos', data: null };
    }
}
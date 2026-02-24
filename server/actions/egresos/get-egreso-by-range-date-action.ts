'use server';

import db from "@/server";

export const getEgresosByRangeDateAction = async ({ fechaInicial, fechaFinal }: { fechaInicial: Date, fechaFinal: Date }) => {
    try {
        const egresosByDate = await db.query.egreso.findMany({
            where: (egreso, { and, lte, gte }) => and(
                lte(egreso.createdAt, fechaFinal),
                gte(egreso.createdAt, fechaInicial)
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
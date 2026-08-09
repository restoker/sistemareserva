'use server';

import db from "@/server";

export const getReporteFechaAction = async ({ fechaInicial, fechaFinal }: { fechaInicial: Date, fechaFinal: Date }) => {
    try {
        // Set fechaInicial to start of day (00:00:00.000)
        const startOfDay = new Date(fechaInicial);
        startOfDay.setHours(0, 0, 0, 0);

        // Set fechaFinal to end of day (23:59:59.999) so the full day is included
        const endOfDay = new Date(fechaFinal);
        endOfDay.setHours(23, 59, 59, 999);

        const comprasByDate = await db.query.compras.findMany({
            where: (compras, { and, lte, gte }) => and(
                gte(compras.createdAt, startOfDay),
                lte(compras.createdAt, endOfDay),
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
        return { ok: true, msg: 'Compras obtenidas correctamente', data: comprasByDate };
    } catch (e) {
        // console.log(e);
        return { ok: false, msg: 'Error al obtener las compras', data: null };
    }
}
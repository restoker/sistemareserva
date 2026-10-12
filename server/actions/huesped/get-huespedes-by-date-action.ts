'use server';

import db from "@/server";

export interface FilterHuespedesParams {
    fechaInicial: Date | string;
    fechaFinal: Date | string;
    mode?: 'checkin' | 'stay';
}

export const getHuespedesByDateAction = async ({
    fechaInicial,
    fechaFinal,
    mode = 'checkin',
}: FilterHuespedesParams) => {
    try {
        const inicio = new Date(fechaInicial);
        inicio.setHours(0, 0, 0, 0);

        const fin = new Date(fechaFinal);
        fin.setHours(23, 59, 59, 999);

        const estadias = await db.query.estadia.findMany({
            where: (estadia, { and, gte, lte }) =>
                mode === 'checkin'
                    ? and(
                        gte(estadia.fechaEntrada, inicio),
                        lte(estadia.fechaEntrada, fin)
                    )
                    : and(
                        lte(estadia.fechaEntrada, fin),
                        gte(estadia.fechaSalida, inicio)
                    ),
            with: {
                habitacion: {
                    with: {
                        tipoHabitacion: true,
                    },
                },
                huespedes: {
                    with: {
                        tipoDocumento: {
                            columns: {
                                nombre: true,
                                id: true,
                            },
                        },
                    },
                },
            },
            orderBy: (estadia, { desc }) => [desc(estadia.fechaEntrada)],
        });

        const huespedes = estadias.flatMap((estadia) =>
            (estadia.huespedes || []).map((h) => ({
                ...h,
                habitacion: estadia.habitacion,
                estadias: {
                    id: estadia.id,
                    fechaEntrada: estadia.fechaEntrada,
                    fechaSalida: estadia.fechaSalida,
                    precioAcordado: estadia.precioAcordado,
                    estadoPago: estadia.estadoPago,
                    checkOut: estadia.checkOut,
                    estadia: estadia.estadia,
                    adelanto: estadia.adelanto,
                    pago: estadia.pago,
                },
            }))
        );

        return {
            ok: true,
            msg: "Huéspedes obtenidos correctamente",
            data: huespedes,
            totalEstadias: estadias.length,
        };
    } catch (error) {
        console.error("Error al filtrar huéspedes por fecha:", error);
        return {
            ok: false,
            msg: "Error al obtener los huéspedes en el rango seleccionado",
            data: [],
            totalEstadias: 0,
        };
    }
};

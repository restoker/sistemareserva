'use server';

import db from "@/server";

export interface GetCajaDiarioParams {
    fecha: string; // ISO date string (YYYY-MM-DD or full ISO)
}

const isFaltaPagarNombre = (nombre?: string | null) =>
    nombre?.trim().toLowerCase() === 'falta pagar';

export const getCajaDiarioAction = async ({ fecha }: GetCajaDiarioParams) => {
    try {
        // Parse date carefully handling local/UTC day boundaries
        const [yearStr, monthStr, dayStr] = fecha.split('T')[0].split('-');
        const year = parseInt(yearStr, 10);
        const month = parseInt(monthStr, 10) - 1;
        const day = parseInt(dayStr, 10);

        const inicio = new Date(year, month, day, 0, 0, 0, 0);
        const fin = new Date(year, month, day, 23, 59, 59, 999);

        // 1. Ingresos del dia
        const ingresos = await db.query.ingreso.findMany({
            where: (ingreso, { and, gte, lte }) => and(
                gte(ingreso.createdAt, inicio),
                lte(ingreso.createdAt, fin)
            ),
            with: {
                tipoPago: {
                    columns: {
                        id: true,
                        nombre: true,
                    }
                },
                createdByUser: {
                    columns: {
                        id: true,
                        name: true,
                        lastname: true,
                    }
                }
            },
            orderBy: (ingreso, { desc }) => [desc(ingreso.createdAt)],
        });

        // 2. Egresos del dia
        const egresos = await db.query.egreso.findMany({
            where: (egreso, { and, gte, lte }) => and(
                gte(egreso.createdAt, inicio),
                lte(egreso.createdAt, fin)
            ),
            with: {
                createdByUser: {
                    columns: {
                        id: true,
                        name: true,
                        lastname: true,
                    }
                }
            },
            orderBy: (egreso, { desc }) => [desc(egreso.createdAt)],
        });

        // 3. Alquileres / Habitacion checkout del dia
        const alquileres = await db.query.habitacionAlquiler.findMany({
            where: (alq, { and, gte, lte }) => and(
                gte(alq.createdAt, inicio),
                lte(alq.createdAt, fin)
            ),
            with: {
                tipoPago: {
                    columns: {
                        id: true,
                        nombre: true,
                    }
                },
                comprobantePago: {
                    columns: {
                        id: true,
                        monto: true,
                    }
                }
            },
            orderBy: (alq, { desc }) => [desc(alq.createdAt)],
        });

        // 4. Ventas del dia
        const ventas = await db.query.venta.findMany({
            where: (venta, { and, gte, lte, eq }) => and(
                gte(venta.createdAt, inicio),
                lte(venta.createdAt, fin),
                eq(venta.isTemporal, false)
            ),
            with: {
                tipoDePago: {
                    columns: {
                        id: true,
                        nombre: true,
                    }
                },
                user: {
                    columns: {
                        id: true,
                        name: true,
                        lastname: true,
                    }
                },
                comprobantePago: {
                    columns: {
                        id: true,
                        monto: true,
                    }
                },
                productoVenta: {
                    columns: {
                        precio: true,
                        cantidad: true,
                    },
                    with: {
                        producto: {
                            columns: {
                                nombre: true,
                            }
                        }
                    }
                }
            },
            orderBy: (venta, { desc }) => [desc(venta.createdAt)],
        });

        // 5. Recojos del dia
        const recojos = await db.query.recojo.findMany({
            where: (rec, { and, gte, lte }) => and(
                gte(rec.createdAt, inicio),
                lte(rec.createdAt, fin)
            ),
            with: {
                tipoPagoRecojo: {
                    columns: {
                        id: true,
                        nombre: true,
                    }
                },
                habitacion: {
                    columns: {
                        id: true,
                        numero: true,
                    }
                }
            },
            orderBy: (rec, { desc }) => [desc(rec.createdAt)],
        });

        // 6. Caja del dia (o caja activa si existe)
        const cajaDia = await db.query.caja.findFirst({
            where: (caja, { and, gte, lte }) => and(
                gte(caja.fechaApertura, inicio),
                lte(caja.fechaApertura, fin)
            ),
            with: {
                usuario: {
                    columns: {
                        name: true,
                        lastname: true,
                    }
                }
            }
        });

        // 7. Todos los Ingresos Activos (para la segunda pestaña)
        const ingresosActivos = await db.query.ingreso.findMany({
            where: (ingreso, { eq }) => eq(ingreso.estado, 'activo'),
            with: {
                tipoPago: {
                    columns: {
                        id: true,
                        nombre: true,
                    }
                },
                createdByUser: {
                    columns: {
                        id: true,
                        name: true,
                        lastname: true,
                    }
                }
            },
            orderBy: (ingreso, { desc }) => [desc(ingreso.createdAt)],
        });

        const alquileresPagados = alquileres.filter(
            (alq) => !isFaltaPagarNombre(alq.tipoPago?.nombre)
        );
        const alquileresFaltaPagar = alquileres.filter((alq) =>
            isFaltaPagarNombre(alq.tipoPago?.nombre)
        );

        const ventasPagadas = ventas.filter(
            (v) => !isFaltaPagarNombre(v.tipoDePago?.nombre)
        );
        const ventasFaltaPagar = ventas.filter((v) =>
            isFaltaPagarNombre(v.tipoDePago?.nombre)
        );

        const ingresosPagados = ingresos.filter(
            (ing) => !isFaltaPagarNombre(ing.tipoPago?.nombre)
        );

        const recojosPagados = recojos.filter(
            (rec) => !isFaltaPagarNombre(rec.tipoPagoRecojo?.nombre)
        );

        return {
            ok: true,
            msg: 'Datos obtenidos exitosamente',
            data: {
                fecha: `${yearStr}-${monthStr}-${dayStr}`,
                ingresos: ingresosPagados,
                egresos,
                alquileres: alquileresPagados,
                ventas: ventasPagadas,
                alquileresFaltaPagar,
                ventasFaltaPagar,
                recojos: recojosPagados,
                cajaDia: cajaDia || null,
                ingresosActivos,
            }
        };

    } catch (e) {
        // console.error('Error in getCajaDiarioAction:', error);
        return {
            ok: false,
            msg: 'Error al obtener los datos del reporte diario de caja',
            data: null
        };
    }
};

import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormAbrirCaja from "../../caja/_ui/FormAbrirCaja";
import FormReabastecer from "./_ui/FormReabastecer";

export default async function ReabastecerPage() {

    const caja = await db.query.caja.findFirst({
        where: (caja, { eq }) => eq(caja.estado, 'abierto'),
        with: {
            usuario: {
                columns: {
                    name: true,
                    lastname: true,
                }
            }
        }
    });

    if (!caja) {
        return (
            <Dashboard>
                <div className="flex min-h-full flex-col justify-center py-12 sm:px-6 lg:px-8">
                    <div className="sm:mx-auto sm:w-full sm:max-w-md">

                        <h2 className="mt-6 text-center text-2xl/9 font-bold tracking-tight text-gray-900 dark:text-lime-400">
                            Abrir caja
                        </h2>
                    </div>

                    <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-[480px]">
                        <div className="bg-white/5 backdrop-blur-md px-6 py-12 shadow-sm sm:rounded-lg sm:px-12 dark:bg-zinc-800/50 dark:shadow-none dark:outline dark:-outline-offset-1 dark:outline-white/10">
                            <FormAbrirCaja />
                        </div>
                    </div>
                </div>
            </Dashboard>
        )
    }

    // const ventas = await db.query.venta.findMany({
    //     where: (venta, { eq, and }) => and(eq(venta.cajaId, caja.id), eq(venta.isTemporal, false)),
    //     with: {
    //         tipoDePago: {
    //             columns: {
    //                 nombre: true,
    //                 id: true,
    //             }
    //         },
    //         comprobantePago: {
    //             columns: {
    //                 monto: true,
    //             },
    //             with: {
    //                 tipoComprobantePago: {
    //                     columns: {
    //                         nombre: true,
    //                         serie: true,
    //                     }
    //                 }
    //             }
    //         },
    //         productoVenta: {
    //             columns: {
    //                 precio: true,
    //                 cantidad: true,
    //             }
    //         },
    //         user: {

    //         }
    //     }
    // })
    // TODO: obtener habitacion alquiler, hace referencia a los alquileres q se pagarón a esta caja, no a la reserva ni al alojamiento.
    // const alquileres = await db.query.habitacionAlquiler.findMany({
    //     where: (habitacionAlquiler, { eq }) => eq(habitacionAlquiler.cajaId, caja.id),
    //     with: {
    //         tipoPago: {
    //             columns: {
    //                 id: true,
    //                 nombre: true,
    //             }
    //         }
    //     }
    // });

    // const otrosIngresos = await db.query.ingreso.findMany({
    //     where: (ingreso, { eq, and }) => and(eq(ingreso.cajaId, caja.id), eq(ingreso.otros, true)),
    //     with: {
    //         tipoPago: {
    //             columns: {
    //                 id: true,
    //                 nombre: true,
    //             }
    //         }
    //     }
    // });

    // const ingresos = await db.query.ingreso.findMany({
    //     where: (ingreso, { eq, and }) => and(eq(ingreso.cajaId, caja.id), eq(ingreso.otros, false)),
    //     with: {
    //         tipoPago: {
    //             columns: {
    //                 id: true,
    //                 nombre: true,
    //             }
    //         }
    //     }
    // });

    // const egresosCaja = await db.query.egreso.findMany({
    //     where: (egreso, { eq }) => eq(egreso.cajaId, caja.id),
    // });

    const tipoDocumentos = await db.query.tipoDocumento.findMany();

    const tiposComprobantes = await db.query.tipoComprobantePago.findMany();
    // console.log(tiposComprobantes);
    const proveedores = await db.query.proveedores.findMany();

    const productos = await db.query.producto.findMany({
        with: {
            lugarVenta: {
                columns: {
                    nombre: true,
                }
            },
            productoVenta: true,
            kardex: true,
        }
    });

    return (
        <Dashboard>
            <FormReabastecer
                caja={caja}
                // egresos={egresosCaja}
                // otrosIngresos={otrosIngresos}
                // ingresosVenta={ingresos}
                // alquileres={alquileres}
                // ventas={ventas}
                tipoDocumentos={tipoDocumentos}
                tiposComprobantes={tiposComprobantes}
                proveedores={proveedores}
                productos={productos}
            />
        </Dashboard>
    )
}
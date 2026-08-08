import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import FormAbrirCaja from "./_ui/FormAbrirCaja";
import CurrentCajaState from "./_ui/CurrentCajaState";

export default async function CajaPage() {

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
    // TODO: obtener las ventas
    const ventas = await db.query.venta.findMany({
        where: (venta, { eq, and }) => and(eq(venta.cajaId, caja.id), eq(venta.isTemporal, false)),
        with: {
            tipoDePago: {
                columns: {
                    nombre: true,
                    id: true,
                }
            },
            comprobantePago: {
                columns: {
                    monto: true,
                },
                with: {
                    tipoComprobantePago: {
                        columns: {
                            nombre: true,
                            serie: true,
                        }
                    }
                }
            },
            productoVenta: {
                columns: {
                    precio: true,
                    cantidad: true,
                }
            },
            user: {

            }
        }
    })
    // TODO: obtener habitacion alquiler
    const alquileres = await db.query.habitacionAlquiler.findMany({
        where: (habitacionAlquiler, { eq }) => eq(habitacionAlquiler.cajaId, caja.id),
        with: {
            tipoPago: {
                columns: {
                    id: true,
                    nombre: true,
                }
            }
        }
    });

    const otrosIngresos = await db.query.ingreso.findMany({
        where: (ingreso, { eq, and }) => and(eq(ingreso.cajaId, caja.id), eq(ingreso.otros, true), eq(ingreso.isfromAdelanto, false)),
        with: {
            tipoPago: {
                columns: {
                    id: true,
                    nombre: true,
                }
            }
        }
    });

    const ingresosVentas = await db.query.ingreso.findMany({
        where: (ingreso, { eq, and }) => and(eq(ingreso.cajaId, caja.id), eq(ingreso.otros, false), eq(ingreso.isfromAdelanto, false)),
        with: {
            tipoPago: {
                columns: {
                    id: true,
                    nombre: true,
                }
            }
        }
    });

    const ingresosAdelantosAlquiler = await db.query.ingreso.findMany({
        where: (ingreso, { eq, and }) => and(eq(ingreso.cajaId, caja.id), eq(ingreso.isfromAdelanto, true)),
        with: {
            tipoPago: {
                columns: {
                    id: true,
                    nombre: true,
                }
            }
        }
    });

    const egresosCaja = await db.query.egreso.findMany({
        where: (egreso, { eq }) => eq(egreso.cajaId, caja.id),
    });

    const recojos = await db.query.recojo.findMany({
        where: (recojo, { eq }) => eq(recojo.cajaId, caja.id),
        with: {
            tipoPagoRecojo: {
                columns: {
                    id: true,
                    nombre: true,
                }
            }
        }
    })
    // console.log(ingresos);
    return (
        <Dashboard>
            {/* <h1 className="text-white">Caja Page</h1> */}
            <CurrentCajaState
                caja={caja}
                egresos={egresosCaja}
                otrosIngresos={otrosIngresos}
                ingresosVenta={ingresosVentas}
                alquileres={alquileres}
                ventas={ventas}
                recojos={recojos}
                ingresosAdelantosAlquiler={ingresosAdelantosAlquiler}
            />
        </Dashboard>
    )
}
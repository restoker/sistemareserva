import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import FormAbrirCaja from "./_ui/FormAbrirCaja";
import CurrentCajaState from "./_ui/CurrentCajaState";
import { LockClosedIcon } from "@heroicons/react/24/outline";

const isFaltaPagarNombre = (nombre?: string | null) =>
    nombre?.trim().toLowerCase() === 'falta pagar';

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
            <Dashboard theme="light">
                <div className="w-full max-w-6xl mx-auto py-12 sm:py-16 flex flex-col items-center justify-center">
                    <div className="w-full max-w-md space-y-6">
                        <header className="space-y-2 text-center">
                            <LockClosedIcon
                                className="size-6 text-zinc-600 mx-auto"
                                aria-hidden="true"
                            />
                            <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                                Abrir caja
                            </h1>
                            <p className="text-sm text-zinc-600 leading-relaxed">
                                Registra el monto inicial en gaveta para iniciar el turno y habilitar cobros, ventas y egresos.
                            </p>
                        </header>

                        <div className="rounded-lg border border-zinc-200 bg-white p-6 sm:p-7">
                            <FormAbrirCaja theme="light" />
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
    });

    const ventasPagadas = ventas.filter((v) => !isFaltaPagarNombre(v.tipoDePago?.nombre));
    const ventasFaltaPagar = ventas.filter((v) => isFaltaPagarNombre(v.tipoDePago?.nombre));

    const alquileresPagados = alquileres.filter((a) => !isFaltaPagarNombre(a.tipoPago?.nombre));
    const alquileresFaltaPagar = alquileres.filter((a) => isFaltaPagarNombre(a.tipoPago?.nombre));

    const ingresosVentasPagados = ingresosVentas.filter((i) => !isFaltaPagarNombre(i.tipoPago?.nombre));

    return (
        <Dashboard theme="light">
            <CurrentCajaState
                caja={caja}
                egresos={egresosCaja}
                otrosIngresos={otrosIngresos}
                ingresosVenta={ingresosVentasPagados}
                alquileres={alquileresPagados}
                ventas={ventasPagadas}
                alquileresFaltaPagar={alquileresFaltaPagar}
                ventasFaltaPagar={ventasFaltaPagar}
                recojos={recojos}
                ingresosAdelantosAlquiler={ingresosAdelantosAlquiler}
            />
        </Dashboard>
    )
}
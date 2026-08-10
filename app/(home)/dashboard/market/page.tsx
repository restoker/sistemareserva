import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaListaDeVentas from "./_ui/TablaListaDeVentas";
// import Link from "next/link";

export default async function MarketPage() {

    const ventas = await db.query.venta.findMany({
        with: {
            productoVenta: {
                columns: {
                    cantidad: true,
                    precio: true,
                }
            },
            comprobantePago: {
                columns: {
                    monto: true,
                },
                with: {
                    tipoComprobantePago: {
                        columns: {
                            serie: true,
                            nombre: true,
                        }
                    }
                }
            },
            tipoDePago: {
                columns: {
                    nombre: true,
                    id: true,
                }
            },
            user: {
                columns: {
                    name: true,
                }
            }
        }
    });

    // const caja = await db.query.caja.findFirst({
    //     where: (caja, { eq }) => eq(caja.estado, 'abierto')
    // });
    // console.log(caja);
    // if (!caja) {
    //     return (
    //         <Dashboard>
    //             <div className="h-screen w-screen flex flex-col mx-auto max-w-lg mt-32 text-center">
    //                 <p className="text-white text-xl">No hay caja abierta en este momento</p>
    //                 <p className="text-white text-md mt-3">Por favor, abre una caja para Iniciar</p>
    //                 <Link
    //                     href={'/dashboard/caja'}
    //                     className="text-zinc-950 bg-lime-400 py-2 px-4  mx-auto mt-5 rounded-lg cursor-pointer font-bold "
    //                 >
    //                     Abrir caja
    //                 </Link>
    //             </div>
    //         </Dashboard>
    //     )
    // }
    // console.log(ventas);
    return (
        <Dashboard>
            <div className="px-2 py-6 space-y-6">
                <div className="flex items-center gap-4">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/10 ring-1 ring-white/10">
                        <svg className="h-5 w-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a1.897 1.897 0 0 1-.61-1.276c-.022-.49.156-.974.514-1.323L10.59 0l6.936 6.75c.357.349.536.833.514 1.323a1.897 1.897 0 0 1-.61 1.276" />
                        </svg>
                    </div>
                    <div>
                        <h1 className="text-lg font-semibold text-white/90 tracking-tight">Ventas</h1>
                        <p className="text-xs text-white/35">Registro completo de ventas realizadas</p>
                    </div>
                </div>
                <TablaListaDeVentas ventas={ventas} />
            </div>
        </Dashboard>
    )
}
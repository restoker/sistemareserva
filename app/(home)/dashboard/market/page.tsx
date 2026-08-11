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
            <main className="overflow-x-hidden w-full max-w-full min-h-screen p-4 sm:p-6 lg:p-8 space-y-6">
                <TablaListaDeVentas ventas={ventas} />
            </main>
        </Dashboard>
    );
}
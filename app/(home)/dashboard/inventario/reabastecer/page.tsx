import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormAbrirCaja from "../../caja/_ui/FormAbrirCaja";
import FormReabastecer from "./_ui/FormReabastecer";
import { LockClosedIcon } from "@heroicons/react/24/outline";

export const dynamic = 'force-dynamic';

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
                <div className="w-full min-w-0 max-w-full flex-1 flex flex-col justify-center items-center px-4 py-16 font-sans">
                    <div className="w-full max-w-md space-y-6">
                        <div className="text-center space-y-2">
                            <div className="size-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-amber-400">
                                <LockClosedIcon className="size-6" />
                            </div>
                            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-100">
                                Caja no aperturada
                            </h1>
                            <p className="text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto leading-relaxed">
                                Para registrar órdenes de compra e ingresar stock al inventario, es necesario tener una caja abierta en el turno actual.
                            </p>
                        </div>

                        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 sm:p-8">
                            <FormAbrirCaja />
                        </div>
                    </div>
                </div>
            </Dashboard>
        );
    }

    const tipoDocumentos = await db.query.tipoDocumento.findMany();
    const tiposComprobantes = await db.query.tipoComprobantePago.findMany();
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
        },
        orderBy: (producto, { asc }) => [asc(producto.nombre)],
    });

    return (
        <Dashboard>
            <div className="w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                <FormReabastecer
                    caja={caja}
                    tipoDocumentos={tipoDocumentos}
                    tiposComprobantes={tiposComprobantes}
                    proveedores={proveedores}
                    productos={productos}
                />
            </div>
        </Dashboard>
    );
}

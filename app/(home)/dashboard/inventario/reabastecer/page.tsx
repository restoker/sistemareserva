import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormAbrirCaja from "../../caja/_ui/FormAbrirCaja";
import FormReabastecer from "./_ui/FormReabastecer";
import { LockClosedIcon } from "@heroicons/react/24/outline";

export const dynamic = "force-dynamic";

export default async function ReabastecerPage() {
    const caja = await db.query.caja.findFirst({
        where: (caja, { eq }) => eq(caja.estado, "abierto"),
        with: {
            usuario: {
                columns: {
                    name: true,
                    lastname: true,
                },
            },
        },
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
                                Caja no aperturada
                            </h1>
                            <p className="text-sm text-zinc-600 leading-relaxed">
                                Para registrar órdenes de compra e ingresar stock al inventario, primero apertura la caja del turno actual.
                            </p>
                        </header>

                        <div className="rounded-lg border border-zinc-200 bg-white p-6 sm:p-7">
                            <FormAbrirCaja theme="light" />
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
                },
            },
            productoVenta: true,
            kardex: true,
        },
        orderBy: (producto, { asc }) => [asc(producto.nombre)],
    });

    return (
        <Dashboard theme="light">
            <div className="w-full max-w-6xl mx-auto pb-10">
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

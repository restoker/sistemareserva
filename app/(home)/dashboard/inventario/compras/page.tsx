import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TablaComprasCredito from "./_ui/TablaComprasCredito";

export default async function ComprasPage() {
    const compras = await db.query.compras.findMany({
        where: (compras, { eq }) => eq(compras.isACredito, true),
        with: {
            proveedor: {
                columns: {
                    nombre: true,
                }
            },
            usuario: {
                columns: {
                    name: true,
                    lastname: true,
                    username: true,
                }
            },
            caja: {
                columns: {
                    userId: true,
                }
            },
        },
    });

    const tiposDePago = await db.query.tipoPago.findMany();
    // console.log(compras);
    return (
        <Dashboard>
            <div className="py-6 px-2 sm:px-6 max-w-7xl mx-auto space-y-6">
                {/* Hero Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-6">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-lime-400 uppercase tracking-widest">
                            <span>Inventario</span>
                            <span className="text-zinc-600">/</span>
                            <span>Compras a Crédito</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white max-w-4xl">
                            Gestión de Compras a Crédito
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
                            Supervisa los créditos pendientes por proveedor, plazos de pago y estados de liquidación en tiempo real.
                        </p>
                    </div>
                </div>

                <TablaComprasCredito compras={compras} tiposDePago={tiposDePago} />
            </div>
        </Dashboard>
    );
}
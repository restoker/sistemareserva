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
        <Dashboard theme="light">
            <div className="light-form py-6 px-2 sm:px-6 max-w-7xl mx-auto space-y-6">
                {/* Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-6">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600">
                            <span>Inventario</span>
                            <span className="text-zinc-400">/</span>
                            <span className="text-zinc-900">Compras a Crédito</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-zinc-950 max-w-4xl">
                            Gestión de Compras a Crédito
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-600 max-w-2xl">
                            Supervisa los créditos pendientes por proveedor, plazos de pago y estados de liquidación en tiempo real.
                        </p>
                    </div>
                </div>

                <TablaComprasCredito compras={compras} tiposDePago={tiposDePago} />
            </div>
        </Dashboard>
    );
}
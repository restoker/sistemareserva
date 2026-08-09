import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TablaResumen from "./_ui/TablaResumen";

export default async function KardexPage() {
    const productos = await db.query.producto.findMany({
        with: {
            productoVenta: true,
            kardex: true,
        }
    });

    return (
        <Dashboard>
            <div className="py-6 px-2 sm:px-6 max-w-7xl mx-auto space-y-6">
                {/* Hero Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-6">
                    <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-xs font-semibold text-lime-400 uppercase tracking-widest">
                            <span>Inventario</span>
                            <span className="text-zinc-600">/</span>
                            <span>Control Kardex</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white max-w-4xl">
                            Resumen de Inventario y Movimientos Kardex
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-400 max-w-2xl">
                            Supervisa en tiempo real las entradas, salidas, niveles de stock y valorización general del inventario.
                        </p>
                    </div>
                </div>

                <TablaResumen productos={productos} />
            </div>
        </Dashboard>
    );
}
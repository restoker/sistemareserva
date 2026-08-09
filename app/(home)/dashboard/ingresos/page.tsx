import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaIngresos from "./_ui/TablaIngresos";

export default async function IngresosPage() {
    const ingresos = await db.query.ingreso.findMany({
        where: (ingreso, { eq, and }) => and(eq(ingreso.otros, true), eq(ingreso.isfromAdelanto, false)),
        with: {
            tipoPago: {
                columns: {
                    id: true,
                    nombre: true,
                }
            }
        }
    });

    return (
        <Dashboard>
            <div className="w-full space-y-6 max-w-[1600px] mx-auto">
                {/* Cinematic Hero Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-zinc-950 via-zinc-900 to-emerald-950/40 border border-zinc-800/80 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-2 max-w-3xl">
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-lime-500/10 text-lime-400 border border-lime-500/30 backdrop-blur-md">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-400" />
                                </span>
                                Módulo de Gestión Financiera
                            </div>
                            <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight">
                                Control de <span className="text-transparent bg-clip-text bg-linear-to-r from-lime-400 via-emerald-400 to-teal-300">Ingresos</span>
                            </h1>
                            <p className="text-sm md:text-base text-zinc-400 max-w-2xl leading-relaxed">
                                Monitorea, analiza y gestiona las entradas de capital registradas en el sistema con trazabilidad de tipo de pago y estado de operaciones.
                            </p>
                        </div>
                    </div>
                </div>

                <TablaIngresos ingresos={ingresos as any} />
            </div>
        </Dashboard>
    );
}
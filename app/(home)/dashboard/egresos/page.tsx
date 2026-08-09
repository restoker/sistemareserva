import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaEgresos from "./_ui/TablaEgresos";
import Link from "next/link";
import { PlusIcon, ChartBarIcon } from "@heroicons/react/24/outline";

export default async function EgresosPage() {
    const egresos = await db.query.egreso.findMany();

    return (
        <Dashboard>
            <div className="w-full space-y-6 max-w-[1600px] mx-auto">
                {/* Cinematic Hero Banner (GPT-Taste Engineering) */}
                <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-zinc-950 via-zinc-900 to-rose-950/40 border border-zinc-800/80 p-6 md:p-8 lg:p-10 backdrop-blur-xl shadow-2xl">
                    {/* Ambient Radial Wash & Glowing Orbs */}
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-red-600/5 rounded-full blur-[120px] pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-3 max-w-3xl">
                            {/* Live Module Badge */}
                            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 backdrop-blur-md">
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-400" />
                                </span>
                                Módulo de Salidas & Gastos Operativos
                            </div>

                            {/* Headline */}
                            <h1 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
                                Control de <span className="text-transparent bg-clip-text bg-linear-to-r from-rose-400 via-amber-400 to-orange-400">Egresos</span>
                            </h1>

                            {/* Subtitle */}
                            <p className="text-sm md:text-base text-zinc-400 max-w-2xl leading-relaxed">
                                Monitorea, categoriza y audita las salidas de capital registradas en el sistema con trazabilidad contable y reportes analíticos.
                            </p>
                        </div>

                        {/* Hero Quick Action CTAs */}
                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                href="/dashboard/egresos/reportes"
                                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-700/60 transition-all text-xs font-semibold backdrop-blur-md shadow-md hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <ChartBarIcon className="w-4 h-4 text-amber-400" />
                                Ver Reportes
                            </Link>

                        </div>
                    </div>
                </div>

                {/* Main Table */}
                <TablaEgresos egresos={egresos} />
            </div>
        </Dashboard>
    );
}
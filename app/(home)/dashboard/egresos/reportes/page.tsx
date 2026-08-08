import Link from "next/link";
import { ArrowLeftIcon, ChartBarIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import Dashboard from "../../_ui/Dashboard";
import FilterForDate from "./_ui/FilterForDate";

export default function ReportesEgresos() {
    return (
        <Dashboard>
            <main className="overflow-x-hidden w-full max-w-full py-4 md:py-6 space-y-8">
                {/* Hero Header & Breadcrumb */}
                <div className="relative overflow-hidden rounded-3xl bg-zinc-900/80 border border-zinc-800/80 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
                    <div className="absolute top-0 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-10 w-72 h-72 bg-amber-600/5 rounded-full blur-2xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-3 max-w-3xl">
                            {/* Breadcrumb Navigation */}
                            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
                                <Link href="/dashboard" className="hover:text-amber-400 transition-colors">
                                    Dashboard
                                </Link>
                                <ChevronRightIcon className="w-3.5 h-3.5 text-zinc-600" />
                                <Link href="/dashboard/egresos" className="hover:text-amber-400 transition-colors">
                                    Egresos
                                </Link>
                                <ChevronRightIcon className="w-3.5 h-3.5 text-zinc-600" />
                                <span className="text-amber-400 font-bold">Reportes por Fecha</span>
                            </div>

                            {/* Iron Rule H1 Title */}
                            <div>
                                <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
                                    Reportes & Análisis de Egresos
                                </h1>
                                <p className="text-zinc-400 text-sm md:text-base mt-2 leading-relaxed">
                                    Consulta el historial de salidas financieras, filtra por rangos de fecha personalizados y examina métricas clave en tiempo real.
                                </p>
                            </div>
                        </div>

                        {/* Action CTA Button */}
                        <div className="flex items-center gap-3">
                            <Link
                                href="/dashboard/egresos"
                                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-zinc-800/90 text-zinc-200 hover:text-white hover:bg-zinc-700/80 border border-zinc-700/60 hover:border-amber-500/40 text-sm font-bold transition-all duration-200 shadow-md active:scale-95"
                            >
                                <ArrowLeftIcon className="w-4 h-4 stroke-[2.5]" />
                                <span>Volver a Egresos</span>
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Filter & Data Section */}
                <FilterForDate />
            </main>
        </Dashboard>
    );
}
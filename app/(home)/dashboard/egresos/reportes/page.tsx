import Link from "next/link";
import { ArrowLeftIcon, PlusIcon } from "@heroicons/react/24/outline";
import Dashboard from "../../_ui/Dashboard";
import FilterForDate from "./_ui/FilterForDate";

export const dynamic = 'force-dynamic';

export default function ReportesEgresosPage() {
    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-7xl mx-auto space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                {/* 1. Header: Page Title, Scope & Navigation Hierarchy */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                    <div>
                        {/* Eyebrow Navigation */}
                        <div className="flex items-center gap-2 text-xs font-medium text-zinc-600 mb-2">
                            <Link href="/dashboard" className="hover:text-zinc-950 transition-colors">
                                Dashboard
                            </Link>
                            <span className="text-zinc-400">/</span>
                            <Link href="/dashboard/egresos" className="hover:text-zinc-950 transition-colors">
                                Egresos
                            </Link>
                            <span className="text-zinc-400">/</span>
                            <span className="text-zinc-900">Reportes Financieros</span>
                        </div>

                        {/* Title & Explanatory Subtitle */}
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
                            Reportes & Auditoría de Egresos
                        </h1>
                        <p className="mt-1.5 text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed">
                            Consulta analítica y consolidado de desembolsos de caja chica, trazabilidad tributaria y desglose contable por rangos de fecha.
                        </p>
                    </div>

                    {/* Header Actions */}
                    <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
                        <Link
                            href="/dashboard/egresos"
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                        >
                            <ArrowLeftIcon className="w-3.5 h-3.5" />
                            <span>Volver a Egresos</span>
                        </Link>
                        <Link
                            href="/dashboard/egresos/new"
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                            <PlusIcon className="w-3.5 h-3.5 stroke-2" />
                            <span>Nuevo Egreso</span>
                        </Link>
                    </div>
                </div>

                {/* 2. Filter & Analytical Reporting Engine */}
                <FilterForDate />
            </div>
        </Dashboard>
    );
}

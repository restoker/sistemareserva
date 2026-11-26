import Dashboard from "../../_ui/Dashboard";
import FilterForDate from "./_ui/FilterForDate";
import Link from "next/link";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";

export const dynamic = 'force-dynamic';

export default function ReportePorFecha() {
    return (
        <Dashboard theme="light">
            <div className="w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                {/* Header & Breadcrumb Navigation */}
                <div className="border-b border-zinc-200 pb-5 space-y-3">
                    <Link
                        href="/dashboard/ingresos"
                        className="inline-flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-950 transition-colors group cursor-pointer"
                    >
                        <ArrowLeftIcon className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
                        <span>Volver a ingresos</span>
                    </Link>

                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
                            Reportes de Ingresos
                        </h1>
                        <p className="mt-1.5 text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed">
                            Consulta consolidada y auditoría de ingresos por rango de fechas para arqueo y conciliación de caja.
                        </p>
                    </div>
                </div>

                {/* Filter & Results View */}
                <FilterForDate />
            </div>
        </Dashboard>
    );
}

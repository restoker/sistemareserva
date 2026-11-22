import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TableClientes from "./_ui/TableClientes";
import Link from "next/link";
import { CalendarDaysIcon } from "@heroicons/react/24/outline";
import {
    getHuespedesPaginatedAction,
    HuespedSegmentFilter,
    HuespedSortColumn,
} from "@/server/actions/huesped/get-huespedes-paginated-action";

interface ClientesPageSearchParams {
    page?: string;
    pageSize?: string;
    segment?: string;
    docType?: string;
    q?: string;
    sort?: string;
    dir?: string;
}

export default async function ClientesPage({
    searchParams,
}: {
    searchParams: Promise<ClientesPageSearchParams>;
}) {
    const resolvedParams = await searchParams;

    const page = resolvedParams.page ? parseInt(resolvedParams.page, 10) : 1;
    const pageSize = resolvedParams.pageSize
        ? parseInt(resolvedParams.pageSize, 10)
        : 10;

    const segment: HuespedSegmentFilter =
        resolvedParams.segment === "nacionales" ||
            resolvedParams.segment === "extranjeros" ||
            resolvedParams.segment === "empresas" ||
            resolvedParams.segment === "observaciones"
            ? resolvedParams.segment
            : "todos";

    const docType = resolvedParams.docType || "all";
    const q = resolvedParams.q || "";

    const validSortCols: HuespedSortColumn[] = [
        "id",
        "nombre",
        "documento",
        "pais",
        "habitacion",
        "telefono",
        "observacion",
    ];
    const sortColumn: HuespedSortColumn = validSortCols.includes(
        resolvedParams.sort as HuespedSortColumn
    )
        ? (resolvedParams.sort as HuespedSortColumn)
        : "id";

    const sortDirection: "ascending" | "descending" =
        resolvedParams.dir === "ascending" ? "ascending" : "descending";

    // Run paginated query + KPI SQL aggregation + empresa + paises in parallel
    const [paginatedData, empresa, paises] = await Promise.all([
        getHuespedesPaginatedAction({
            page,
            pageSize,
            segment,
            docType,
            q,
            sortColumn,
            sortDirection,
        }),
        db.query.empresa.findFirst(),
        db.query.pais.findMany(),
    ]);

    const {
        huespedes,
        filteredTotal,
        currentPage,
        pageSize: resolvedPageSize,
        totalPages,
        summary,
    } = paginatedData;

    return (
        <Dashboard theme="light">
            <div
                data-ui="clientes-directory"
                className="w-full min-h-svh text-zinc-950 pb-12"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-2 flex flex-col gap-6">
                    {/* Top Page Title & Context Row */}
                    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200">
                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight">
                                    Padrón de huéspedes
                                </h1>
                                <span className="text-xs font-medium tabular-nums text-zinc-700 bg-zinc-100 px-2.5 py-0.5 rounded-full border border-zinc-200">
                                    {summary.total.toLocaleString("es-PE")}{" "}
                                    {summary.total === 1 ? "registro" : "registros"}
                                </span>
                                {summary.conEstadia > 0 && (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-950 border border-emerald-200 tabular-nums">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                                        {summary.conEstadia.toLocaleString("es-PE")} con habitación asignada
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-zinc-600 mt-1">
                                {empresa?.nombre || "Hotel Sol del Oriente"} ·{" "}
                                <span className="tabular-nums font-medium text-zinc-900">
                                    {summary.nacionales.toLocaleString("es-PE")}
                                </span>{" "}
                                nacionales y{" "}
                                <span className="tabular-nums font-medium text-zinc-900">
                                    {summary.extranjeros.toLocaleString("es-PE")}
                                </span>{" "}
                                extranjeros de{" "}
                                <span className="tabular-nums font-medium text-zinc-900">
                                    {summary.paisesUnicos.toLocaleString("es-PE")}
                                </span>{" "}
                                {summary.paisesUnicos === 1
                                    ? "país registrado"
                                    : "países registrados"}
                            </p>
                        </div>

                        <div className="flex items-center gap-2.5 self-start sm:self-auto">
                            <Link
                                href="/dashboard/clientes/filtro"
                                className="h-9 px-3.5 rounded-md bg-white hover:bg-zinc-50 border border-zinc-300 text-zinc-900 text-xs font-medium transition-colors inline-flex items-center gap-2"
                            >
                                <CalendarDaysIcon className="w-4 h-4 text-zinc-600" />
                                <span>Consulta por fechas</span>
                            </Link>
                        </div>
                    </header>

                    <TableClientes
                        huespedes={huespedes as any}
                        empresa={empresa ?? null}
                        paises={paises ?? []}
                        summary={summary}
                        filteredTotal={filteredTotal}
                        currentPage={currentPage}
                        pageSize={resolvedPageSize}
                        totalPages={totalPages}
                        initialSegment={segment}
                        initialDocType={docType}
                        initialQuery={q}
                        initialSortColumn={sortColumn}
                        initialSortDirection={sortDirection}
                    />
                </div>
            </div>
        </Dashboard>
    );
}



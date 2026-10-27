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
        <Dashboard>
            <div
                data-ui="clientes-directory"
                className="w-full min-h-svh text-zinc-100 pb-16"
            >
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 flex flex-col gap-6">
                    {/* Top Page Title & Context Row */}
                    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
                        <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
                                    Padrón de Huéspedes
                                </h1>
                                <span className="text-xs font-medium tabular-nums text-zinc-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                                    {summary.total.toLocaleString("es-PE")}{" "}
                                    {summary.total === 1 ? "registro" : "registros"}
                                </span>
                                {summary.conEstadia > 0 && (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded bg-[#1b2828] text-[#5fc39c] tabular-nums">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#5fc39c]" />
                                        {summary.conEstadia.toLocaleString("es-PE")} con habitación asignada
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-zinc-400 mt-1">
                                {empresa?.nombre || "Hotel Sol del Oriente"} ·{" "}
                                <span className="tabular-nums font-medium text-zinc-300">
                                    {summary.nacionales.toLocaleString("es-PE")}
                                </span>{" "}
                                nacionales y{" "}
                                <span className="tabular-nums font-medium text-zinc-300">
                                    {summary.extranjeros.toLocaleString("es-PE")}
                                </span>{" "}
                                extranjeros de{" "}
                                <span className="tabular-nums font-medium text-zinc-300">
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
                                className="h-9 px-3.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 text-xs font-medium transition-colors flex items-center gap-2"
                            >
                                <CalendarDaysIcon className="w-4 h-4 text-zinc-400" />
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



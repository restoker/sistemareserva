'use client';

import type { Selection, SortDescriptor } from "@heroui/react";
import React, { useCallback, useMemo, useOptimistic, useRef, useState, useTransition } from "react";
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    DropdownTrigger,
    Dropdown,
    DropdownMenu,
    DropdownItem,
    Pagination,
    Spinner,
    addToast,
} from "@heroui/react";
import { Huesped, Pais } from "@/interfaces";
import {
    MagnifyingGlassIcon,
    EllipsisVerticalIcon,
    PencilSquareIcon,
    PrinterIcon,
    ArrowDownTrayIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";
import {
    GuestCardData,
    printTarjetaPdf,
} from "@/app/(home)/dashboard/recepcion/ocupado/[id]/tarjeta/_ui/tarjetaRegistroPdf";
import { getNationality as resolveNationality } from "@/lib/nacionalidades";
import type {
    HuespedesKpiSummary,
    HuespedSegmentFilter,
    HuespedSortColumn,
} from "@/server/actions/huesped/get-huespedes-paginated-action";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import clsx from "clsx";

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

export const columns = [
    { name: "Huésped", uid: "nombre", sortable: true },
    { name: "Identificación", uid: "documento", sortable: true },
    { name: "Procedencia", uid: "pais", sortable: true },
    { name: "Última estadía", uid: "habitacion", sortable: true },
    { name: "Contacto", uid: "telefono", sortable: true },
    { name: "Observaciones", uid: "observacion", sortable: true },
    { name: "Acciones", uid: "actions" },
];

const INITIAL_VISIBLE_COLUMNS = [
    "nombre",
    "documento",
    "pais",
    "habitacion",
    "telefono",
    "observacion",
    "actions",
];

// Pale light identity tints spaced ~60 degrees apart (references/app-screens.md: "Its people and objects as themselves")
const AVATAR_TINTS = [
    "bg-emerald-50 text-emerald-900 border-emerald-200",
    "bg-sky-50 text-sky-900 border-sky-200",
    "bg-amber-50 text-amber-900 border-amber-200",
    "bg-rose-50 text-rose-900 border-rose-200",
    "bg-teal-50 text-teal-900 border-teal-200",
    "bg-orange-50 text-orange-900 border-orange-200",
];

const DROPDOWN_CONTENT_CLASS = "bg-white border border-zinc-200 text-zinc-900 min-w-[175px] rounded-lg p-1 shadow-lg"; // taste-skill-ignore
const STATUS_TOAST_CLASS = "fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-white border border-zinc-200 px-4 py-3 rounded-lg text-xs font-medium text-zinc-900 shadow-lg"; // taste-skill-ignore

function getInitials(name?: string | null): string {
    if (!name) return "H";
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return "H";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function isNationalGuest(pais?: string | null): boolean {
    if (!pais) return true;
    const norm = pais.trim().toLowerCase();
    return norm === "" || norm === "pe" || norm === "per" || norm === "peru" || norm === "perú";
}

export interface Empresa {
    nombre?: string | null;
    razonSocial?: string | null;
    slogan?: string | null;
    direccion?: string | null;
    telefono?: string | null;
    celular?: string | null;
    email?: string | null;
    ruc?: string | null;
    logo?: string | null;
}

interface TableClientesProps {
    huespedes: Huesped[];
    empresa?: Empresa | null;
    paises?: Pais[] | null;
    summary?: HuespedesKpiSummary;
    filteredTotal?: number;
    currentPage?: number;
    pageSize?: number;
    totalPages?: number;
    initialSegment?: HuespedSegmentFilter;
    initialDocType?: string;
    initialQuery?: string;
    initialSortColumn?: HuespedSortColumn;
    initialSortDirection?: "ascending" | "descending";
}

const TableClientes = ({
    huespedes,
    empresa,
    paises,
    summary,
    filteredTotal,
    currentPage = 1,
    pageSize = 10,
    totalPages = 1,
    initialSegment = "todos",
    initialDocType = "all",
    initialQuery = "",
    initialSortColumn = "id",
    initialSortDirection = "descending",
}: TableClientesProps) => {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    const [filterValue, setFilterValue] = useState(initialQuery);
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns] = useState<Selection>(new Set(INITIAL_VISIBLE_COLUMNS));
    const [printingGuestId, setPrintingGuestId] = useState<number | null>(null);
    const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Derive base view state directly from server props and layer optimistic updates via useOptimistic
    const serverView = useMemo(
        () => ({
            segment: initialSegment,
            docType: initialDocType,
            rowsPerPage: pageSize,
            page: currentPage,
            sortColumn: initialSortColumn,
            sortDirection: initialSortDirection,
        }),
        [
            initialSegment,
            initialDocType,
            pageSize,
            currentPage,
            initialSortColumn,
            initialSortDirection,
        ]
    );

    const [optimisticView, setOptimisticView] = useOptimistic(
        serverView,
        (state, updates: Partial<typeof serverView>) => ({ ...state, ...updates })
    );

    const {
        segment: segmentFilter,
        docType: docTypeFilter,
        rowsPerPage,
        page,
    } = optimisticView;

    const sortDescriptor = useMemo<SortDescriptor>(
        () => ({
            column: optimisticView.sortColumn,
            direction: optimisticView.sortDirection,
        }),
        [optimisticView.sortColumn, optimisticView.sortDirection]
    );

    // Helper to push updated query parameters to the server route
    const navigateWithParams = useCallback(
        (
            updates: Partial<{
                page: number;
                pageSize: number;
                segment: HuespedSegmentFilter;
                docType: string;
                q: string;
                sort: HuespedSortColumn;
                dir: "ascending" | "descending";
            }>
        ) => {
            const params = new URLSearchParams(searchParams?.toString() || "");

            const nextSegment = updates.segment ?? segmentFilter;
            const nextDocType = updates.docType ?? docTypeFilter;
            const nextQuery = updates.q !== undefined ? updates.q : filterValue;
            const nextPageSize = updates.pageSize ?? rowsPerPage;
            const nextPage = updates.page ?? page;
            const nextSort =
                updates.sort ?? (optimisticView.sortColumn || "id");
            const nextDir =
                updates.dir ?? (optimisticView.sortDirection || "descending");

            if (nextSegment && nextSegment !== "todos") {
                params.set("segment", nextSegment);
            } else {
                params.delete("segment");
            }

            if (nextDocType && nextDocType !== "all") {
                params.set("docType", nextDocType);
            } else {
                params.delete("docType");
            }

            if (nextQuery && nextQuery.trim() !== "") {
                params.set("q", nextQuery.trim());
            } else {
                params.delete("q");
            }

            if (nextPageSize !== 10) {
                params.set("pageSize", String(nextPageSize));
            } else {
                params.delete("pageSize");
            }

            if (nextPage > 1) {
                params.set("page", String(nextPage));
            } else {
                params.delete("page");
            }

            if (nextSort !== "id" || nextDir !== "descending") {
                params.set("sort", nextSort);
                params.set("dir", nextDir);
            } else {
                params.delete("sort");
                params.delete("dir");
            }

            const qs = params.toString();
            startTransition(() => {
                setOptimisticView({
                    segment: nextSegment,
                    docType: nextDocType,
                    rowsPerPage: nextPageSize,
                    page: nextPage,
                    sortColumn: nextSort,
                    sortDirection: nextDir,
                });
                router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
            });
        },
        [
            searchParams,
            segmentFilter,
            docTypeFilter,
            filterValue,
            rowsPerPage,
            page,
            optimisticView.sortColumn,
            optimisticView.sortDirection,
            pathname,
            router,
            setOptimisticView,
        ]
    );

    const handleSearchInputChange = useCallback(
        (value: string) => {
            setFilterValue(value);
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
            searchTimeoutRef.current = setTimeout(() => {
                navigateWithParams({ q: value, page: 1 });
            }, 300);
        },
        [navigateWithParams]
    );

    const getNombrePais = useCallback(
        (abreviatura?: string | null): string => {
            if (!abreviatura) return "Perú";
            const paisEncontrado = paises?.find(
                (p) =>
                    p.id.trim().toLowerCase() === abreviatura.trim().toLowerCase() ||
                    p.nombre.trim().toLowerCase() === abreviatura.trim().toLowerCase()
            );
            return paisEncontrado ? paisEncontrado.nombre : abreviatura;
        },
        [paises]
    );

    // Use SQL-aggregated summary provided by the server (with local fallback if rendered standalone)
    const metrics: HuespedesKpiSummary = useMemo(() => {
        if (summary) return summary;

        const total = huespedes.length;
        let nacionales = 0;
        let extranjeros = 0;
        let empresas = 0;
        let naturales = 0;
        let conEstadia = 0;
        let conContacto = 0;
        let conObservacion = 0;
        const foreignCountries = new Set<string>();
        const docTypesMap = new Map<string, { id: string; nombre: string; count: number }>();

        huespedes.forEach((h) => {
            if (isNationalGuest(h.pais)) {
                nacionales += 1;
            } else {
                extranjeros += 1;
                foreignCountries.add(getNombrePais(h.pais).toLowerCase());
            }

            if (h.tipoHuesped === "empresa" || Boolean(h.facurarRazonSocial)) {
                empresas += 1;
            } else {
                naturales += 1;
            }

            if (h.habitacion?.numero != null || h.estadias != null) {
                conEstadia += 1;
            }

            if (
                (h.telefono && h.telefono.trim() !== "") ||
                (h.email && h.email.trim() !== "")
            ) {
                conContacto += 1;
            }

            if (h.observation && h.observation.trim() !== "") {
                conObservacion += 1;
            }

            const docName = (h.tipoDocumento?.nombre || "DNI").trim().toUpperCase();
            const docId = h.tipoDocumento?.id || docName;
            const prev = docTypesMap.get(docName);
            docTypesMap.set(docName, {
                id: docId,
                nombre: docName,
                count: (prev?.count ?? 0) + 1,
            });
        });

        const nacionalesPct = total > 0 ? Math.round((nacionales / total) * 100) : 0;

        return {
            total,
            nacionales,
            extranjeros,
            nacionalesPct,
            paisesUnicos: foreignCountries.size + (nacionales > 0 ? 1 : 0),
            foreignCountriesCount: foreignCountries.size,
            empresas,
            naturales,
            conEstadia,
            conContacto,
            conObservacion,
            docTypes: Array.from(docTypesMap.values()).sort((a, b) => b.count - a.count),
        };
    }, [summary, huespedes, getNombrePais]);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const totalMatchingRows = filteredTotal ?? huespedes.length;
    const rangeStart = totalMatchingRows === 0 ? 0 : (page - 1) * rowsPerPage + 1;
    const rangeEnd = Math.min(page * rowsPerPage, totalMatchingRows);

    const handlePrintTarjeta = useCallback(
        async (huesped: Huesped) => {
            try {
                setPrintingGuestId(huesped.id);
                const paisNombre = getNombrePais(huesped.pais);
                const defaultGentilicio = huesped.genero === "F" ? "Peruana" : "Peruano";
                const nacionalidad =
                    resolveNationality(huesped.pais, huesped.genero) || defaultGentilicio;
                const docTipoName = huesped.tipoDocumento?.nombre || "DNI";
                const habNumero = huesped.habitacion?.numero || "";
                const habTipo = huesped.habitacion?.tipoHabitacion?.nombre || "";
                const formattedEdad = huesped.edad != null ? String(huesped.edad) : "";

                const motivoViaje =
                    huesped.motivoViaje === "turismo" || huesped.motivoViaje === "negocios"
                        ? huesped.motivoViaje
                        : huesped.motivoViaje
                          ? "otros"
                          : "turismo";

                const cardData: GuestCardData = {
                    nombreCompleto: huesped.nombreCompleto || "",
                    numeroDocumento: huesped.numeroDocumento || "",
                    tipoDocumentoNombre: docTipoName,
                    direccion: huesped.direccion || "",
                    telefono: huesped.telefono || "",
                    email: huesped.email || "",
                    pais: paisNombre || huesped.pais || "Perú",
                    ciudad: huesped.ciudad || "Cusco",
                    edad: formattedEdad,
                    sexo: huesped.genero || "M",
                    medioTransporte1: huesped.medioTransporte || "",
                    medioTransporte2: "",
                    procedencia: huesped.procedencia || "",
                    destino: huesped.destino || "",
                    nacionalidad: nacionalidad,
                    fechaLugarNacimiento: "",
                    estadoCivil: "Soltero(a)",
                    profesion: "",
                    motivoViaje: motivoViaje,
                    formaPago: "efectivo",
                    facturarA: huesped.facurarRazonSocial || "",
                    facturarRuc: huesped.facurarNumeroDocumento || "",
                    tipoFacturacion: "alojamiento_consumo",
                    tarjetaCreditoNumero: "",
                    contactoEmergencia: huesped.telefono || "",

                    fechaEntrada: huesped.estadias?.fechaEntrada || new Date(),
                    fechaSalida: huesped.estadias?.fechaSalida || new Date(),
                    horaEntrada: "",
                    precioAcordado: huesped.estadias?.precioAcordado || 0,
                    numeroHabitacion: habNumero,
                    tipoHabitacion: habTipo,
                    numeroFolio: String(huesped.id).padStart(6, "0"),

                    empresaImagen: empresa?.logo || "",
                    empresaNombre: empresa?.nombre || 'HOTEL "SOL DEL ORIENTE"',
                    empresaRazonSocial: empresa?.razonSocial || "SOL DEL CUSCO PERÚ S.R.L.",
                    empresaSlogan:
                        empresa?.slogan || "Disfrute la Excelencia de Nuestro Servicio",
                    empresaDireccion:
                        empresa?.direccion || "AV. TULLUMAYO N° 872 - CUSCO",
                    empresaTelefono: empresa?.telefono || "084 233990",
                    empresaEmail: empresa?.email || "hsolorientecusco@gmail.com",
                    empresaRuc: empresa?.ruc || "20564517659",
                };

                await printTarjetaPdf(cardData);
            } catch {
                addToast({
                    title: "Error de impresión",
                    description: "No se pudo generar la tarjeta de registro del huésped.",
                    color: "danger",
                });
            } finally {
                setPrintingGuestId(null);
            }
        },
        [empresa, getNombrePais]
    );

    const handleExportCSV = useCallback(() => {
        if (huespedes.length === 0) return;
        const headers = [
            "Folio",
            "Nombre Completo",
            "Tipo Huésped",
            "Tipo Documento",
            "N° Documento",
            "País",
            "Habitación",
            "Teléfono",
            "Correo Electrónico",
            "Observaciones",
        ];
        const rows = huespedes.map((h) => [
            String(h.id).padStart(6, "0"),
            `"${(h.nombreCompleto || "").replace(/"/g, '""')}"`,
            `"${h.tipoHuesped || "natural"}"`,
            `"${h.tipoDocumento?.nombre || "DNI"}"`,
            `"${h.numeroDocumento || ""}"`,
            `"${getNombrePais(h.pais)}"`,
            `"${h.habitacion?.numero || ""}"`,
            `"${h.telefono || ""}"`,
            `"${h.email || ""}"`,
            `"${(h.observation || "").replace(/"/g, '""')}"`,
        ]);
        const csvContent =
            "data:text/csv;charset=utf-8," +
            [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute(
            "download",
            `Padron_Huespedes_P${page}_${new Date().toISOString().slice(0, 10)}.csv`
        );
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [huespedes, getNombrePais, page]);

    const handleSegmentSelect = useCallback(
        (seg: HuespedSegmentFilter) => {
            navigateWithParams({ segment: seg, page: 1 });
        },
        [navigateWithParams]
    );

    const handleDocTypeChange = useCallback(
        (e: React.ChangeEvent<HTMLSelectElement>) => {
            const val = e.target.value;
            navigateWithParams({ docType: val, page: 1 });
        },
        [navigateWithParams]
    );

    const handlePageChange = useCallback(
        (nextPage: number) => {
            navigateWithParams({ page: nextPage });
        },
        [navigateWithParams]
    );

    const onNextPage = useCallback(() => {
        if (page < totalPages) {
            handlePageChange(page + 1);
        }
    }, [page, totalPages, handlePageChange]);

    const onPreviousPage = useCallback(() => {
        if (page > 1) {
            handlePageChange(page - 1);
        }
    }, [page, handlePageChange]);

    const onRowsPerPageChange = useCallback(
        (e: React.ChangeEvent<HTMLSelectElement>) => {
            const nextSize = Number(e.target.value);
            navigateWithParams({ pageSize: nextSize, page: 1 });
        },
        [navigateWithParams]
    );

    const handleSortChange = useCallback(
        (descriptor: SortDescriptor) => {
            navigateWithParams({
                sort: (descriptor.column as HuespedSortColumn) || "id",
                dir: descriptor.direction || "descending",
                page: 1,
            });
        },
        [navigateWithParams]
    );

    const onClearFilters = useCallback(() => {
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }
        setFilterValue("");
        navigateWithParams({
            segment: "todos",
            docType: "all",
            q: "",
            page: 1,
        });
    }, [navigateWithParams]);

    const renderCell = useCallback(
        (huesped: Huesped, columnKey: React.Key) => {
            switch (columnKey) {
                case "nombre": {
                    const tintClass = AVATAR_TINTS[Math.abs(huesped.id || 0) % AVATAR_TINTS.length];
                    const isEmpresa =
                        huesped.tipoHuesped === "empresa" || Boolean(huesped.facurarRazonSocial);
                    return (
                        <div className="flex items-center gap-3 py-0.5 min-w-[210px]">
                            <div
                                className={clsx(
                                    "w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold shrink-0 select-none",
                                    tintClass
                                )}
                                aria-hidden="true"
                            >
                                {getInitials(huesped.nombreCompleto)}
                            </div>
                            <div className="min-w-0 flex flex-col">
                                <div className="flex items-center gap-2">
                                    <span className="text-[13px] font-semibold text-zinc-950 capitalize truncate">
                                        {huesped.nombreCompleto || "Sin nombre"}
                                    </span>
                                    {isEmpresa && (
                                        <span className="text-xs font-medium px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-800 border border-zinc-200 shrink-0">
                                            Empresa
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs text-zinc-600 tabular-nums truncate">
                                    Folio #{String(huesped.id || 0).padStart(6, "0")}
                                    {huesped.ciudad ? ` · ${huesped.ciudad}` : ""}
                                </span>
                            </div>
                        </div>
                    );
                }

                case "documento": {
                    const docType = huesped.tipoDocumento?.nombre || "DNI";
                    const guestKind =
                        huesped.tipoHuesped === "empresa" ? "Corporativo" : "Persona natural";
                    return (
                        <div className="flex flex-col min-w-[120px]">
                            <span className="text-[13px] font-medium text-zinc-950 tabular-nums">
                                {huesped.numeroDocumento || "-"}
                            </span>
                            <span className="text-xs text-zinc-600">
                                {docType} · {guestKind}
                            </span>
                        </div>
                    );
                }

                case "pais": {
                    const nombrePais = getNombrePais(huesped.pais);
                    const nacional = isNationalGuest(huesped.pais);
                    return (
                        <div className="flex flex-col min-w-[120px]">
                            <span className="text-[13px] text-zinc-900 capitalize truncate">
                                {nombrePais}
                            </span>
                            <span className="text-xs text-zinc-600 truncate">
                                {huesped.procedencia
                                    ? `Desde ${huesped.procedencia}`
                                    : nacional
                                      ? "Nacional"
                                      : "Extranjero"}
                            </span>
                        </div>
                    );
                }

                case "habitacion": {
                    const habNum = huesped.habitacion?.numero;
                    const habTipo = huesped.habitacion?.tipoHabitacion?.nombre;
                    const fechaIn = huesped.estadias?.fechaEntrada
                        ? new Date(huesped.estadias.fechaEntrada)
                        : null;

                    if (!habNum && !fechaIn) {
                        return <span className="text-xs text-zinc-500">-</span>;
                    }

                    return (
                        <div className="flex flex-col min-w-[125px]">
                            <div className="flex items-center gap-1.5">
                                <span className="text-[13px] font-medium text-zinc-950 tabular-nums">
                                    {habNum ? `Hab. ${habNum}` : "Estadía registrada"}
                                </span>
                                {habTipo && (
                                    <span className="text-xs text-zinc-600 truncate max-w-[100px]">
                                        · {habTipo}
                                    </span>
                                )}
                            </div>
                            <span className="text-xs text-zinc-600 tabular-nums">
                                {fechaIn
                                    ? fechaIn.toLocaleDateString("es-PE", {
                                          day: "2-digit",
                                          month: "short",
                                          year: "numeric",
                                      })
                                    : "Sin fecha"}
                            </span>
                        </div>
                    );
                }

                case "telefono": {
                    const hasPhone = Boolean(huesped.telefono && huesped.telefono.trim() !== "");
                    const hasEmail = Boolean(huesped.email && huesped.email.trim() !== "");

                    if (!hasPhone && !hasEmail) {
                        return <span className="text-xs text-zinc-500">-</span>;
                    }

                    return (
                        <div className="flex flex-col min-w-[140px]">
                            <span className="text-[13px] text-zinc-900 tabular-nums">
                                {hasPhone ? huesped.telefono : "-"}
                            </span>
                            {hasEmail && (
                                <span className="text-xs text-zinc-600 truncate max-w-[190px]">
                                    {huesped.email}
                                </span>
                            )}
                        </div>
                    );
                }

                case "observacion": {
                    const obs = huesped.observation?.trim();
                    if (!obs) {
                        return <span className="text-xs text-zinc-500">-</span>;
                    }
                    return (
                        <div className="max-w-[220px]">
                            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-700 line-clamp-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                                <span>{obs}</span>
                            </span>
                        </div>
                    );
                }

                case "actions": {
                    const isPrintingThis = printingGuestId === huesped.id;
                    return (
                        <div className="flex items-center justify-end gap-1.5">
                            <button
                                type="button"
                                disabled={isPrintingThis}
                                onClick={() => handlePrintTarjeta(huesped)}
                                className="h-7 px-2.5 rounded-md bg-white hover:bg-zinc-50 border border-zinc-300 text-zinc-900 text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                                title="Imprimir tarjeta de registro"
                            >
                                {isPrintingThis ? (
                                    <Spinner size="sm" color="current" className="w-3.5 h-3.5 text-zinc-700" />
                                ) : (
                                    <PrinterIcon className="w-3.5 h-3.5 text-zinc-600" />
                                )}
                                <span>{isPrintingThis ? "Generando..." : "Tarjeta"}</span>
                            </button>

                            <Dropdown
                                classNames={{
                                    content: DROPDOWN_CONTENT_CLASS,
                                }}
                            >
                                <DropdownTrigger>
                                    <button
                                        type="button"
                                        aria-label="Más acciones de huésped"
                                        className="w-7 h-7 rounded-md hover:bg-zinc-100 text-zinc-500 hover:text-zinc-950 inline-flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <EllipsisVerticalIcon className="w-4 h-4" />
                                    </button>
                                </DropdownTrigger>
                                <DropdownMenu aria-label="Acciones de cliente">
                                    <DropdownItem
                                        key="edit"
                                        startContent={
                                            <PencilSquareIcon className="w-4 h-4 text-zinc-600" />
                                        }
                                        className="text-zinc-800 data-[hover=true]:bg-zinc-100 data-[hover=true]:text-zinc-950 rounded-md cursor-pointer transition-colors"
                                    >
                                        Editar ficha
                                    </DropdownItem>
                                    <DropdownItem
                                        key="print-tarjeta"
                                        onPress={() => handlePrintTarjeta(huesped)}
                                        startContent={
                                            isPrintingThis ? (
                                                <Spinner
                                                    size="sm"
                                                    color="current"
                                                    className="w-4 h-4 text-zinc-700"
                                                />
                                            ) : (
                                                <PrinterIcon className="w-4 h-4 text-zinc-700" />
                                            )
                                        }
                                        className="text-zinc-800 data-[hover=true]:bg-zinc-100 data-[hover=true]:text-zinc-950 rounded-md cursor-pointer transition-colors"
                                    >
                                        {isPrintingThis
                                            ? "Generando registro..."
                                            : "Imprimir tarjeta PDF"}
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        </div>
                    );
                }

                default:
                    return huesped[columnKey as keyof Huesped] as React.ReactNode;
            }
        },
        [printingGuestId, handlePrintTarjeta, getNombrePais]
    );

    const hasActiveFilters =
        Boolean(filterValue.trim()) || segmentFilter !== "todos" || docTypeFilter !== "all";

    return (
        <div className="flex flex-col gap-6 light-form">
            {/* Divided KPI Strip (references/app-screens.md §5: one container split by 1px hairlines, label over value, no icon tiles) */}
            <section
                aria-label="Resumen del padrón de huéspedes"
                className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 rounded-lg bg-white border border-zinc-200 overflow-hidden"
            >
                <button
                    type="button"
                    onClick={() => handleSegmentSelect("todos")}
                    className={clsx(
                        "p-4 sm:p-5 text-left transition-colors cursor-pointer flex flex-col justify-between border-b-2",
                        segmentFilter === "todos"
                            ? "bg-zinc-50/80 border-b-zinc-900"
                            : "bg-white hover:bg-zinc-50/70 border-b-transparent"
                    )}
                >
                    <span className="text-xs font-medium text-zinc-600">
                        Total registrados
                    </span>
                    <span className="text-2xl sm:text-[26px] font-bold text-zinc-950 tabular-nums mt-1.5 tracking-tight">
                        {metrics.total.toLocaleString("es-PE")}
                    </span>
                    <span className="text-xs text-zinc-600 tabular-nums mt-1">
                        {metrics.naturales.toLocaleString("es-PE")} naturales ·{" "}
                        {metrics.empresas.toLocaleString("es-PE")} empresas
                    </span>
                </button>

                <button
                    type="button"
                    onClick={() => handleSegmentSelect("nacionales")}
                    className={clsx(
                        "p-4 sm:p-5 text-left transition-colors cursor-pointer flex flex-col justify-between border-b-2",
                        segmentFilter === "nacionales"
                            ? "bg-zinc-50/80 border-b-zinc-900"
                            : "bg-white hover:bg-zinc-50/70 border-b-transparent"
                    )}
                >
                    <span className="text-xs font-medium text-zinc-600">
                        Huéspedes nacionales
                    </span>
                    <div className="flex items-baseline gap-2 mt-1.5">
                        <span className="text-2xl font-semibold text-zinc-950 tabular-nums tracking-tight">
                            {metrics.nacionales.toLocaleString("es-PE")}
                        </span>
                        <span className="text-xs text-zinc-600 tabular-nums">
                            {metrics.nacionalesPct}% del padrón
                        </span>
                    </div>
                    <span className="text-xs text-zinc-600 mt-1">
                        Procedencia Perú (DNI / RUC)
                    </span>
                </button>

                <button
                    type="button"
                    onClick={() => handleSegmentSelect("extranjeros")}
                    className={clsx(
                        "p-4 sm:p-5 text-left transition-colors cursor-pointer flex flex-col justify-between border-b-2",
                        segmentFilter === "extranjeros"
                            ? "bg-zinc-50/80 border-b-zinc-900"
                            : "bg-white hover:bg-zinc-50/70 border-b-transparent"
                    )}
                >
                    <span className="text-xs font-medium text-zinc-600">
                        Huéspedes extranjeros
                    </span>
                    <div className="flex items-baseline gap-2 mt-1.5">
                        <span className="text-2xl font-semibold text-zinc-950 tabular-nums tracking-tight">
                            {metrics.extranjeros.toLocaleString("es-PE")}
                        </span>
                        <span className="text-xs text-zinc-600 tabular-nums">
                            {metrics.foreignCountriesCount}{" "}
                            {metrics.foreignCountriesCount === 1 ? "país" : "países"}
                        </span>
                    </div>
                    <span className="text-xs text-zinc-600 mt-1">
                        Pasaporte y carnet de extranjería
                    </span>
                </button>

                <button
                    type="button"
                    onClick={() => handleSegmentSelect("observaciones")}
                    className={clsx(
                        "p-4 sm:p-5 text-left transition-colors cursor-pointer flex flex-col justify-between border-b-2",
                        segmentFilter === "observaciones"
                            ? "bg-zinc-50/80 border-b-zinc-900"
                            : "bg-white hover:bg-zinc-50/70 border-b-transparent"
                    )}
                >
                    <span className="text-xs font-medium text-zinc-600">
                        Estadías y notas
                    </span>
                    <div className="flex items-baseline gap-2 mt-1.5">
                        <span className="text-2xl font-semibold text-zinc-950 tabular-nums tracking-tight">
                            {metrics.conEstadia.toLocaleString("es-PE")}
                        </span>
                        <span className="text-xs text-zinc-600">con habitación</span>
                    </div>
                    <span className="text-xs text-zinc-600 tabular-nums mt-1">
                        {metrics.conObservacion.toLocaleString("es-PE")} con observación ·{" "}
                        {metrics.conContacto.toLocaleString("es-PE")} con contacto
                    </span>
                </button>
            </section>

            {/* Main Directory Block: Underline Tabs + Filter Bar + Table */}
            <section className="flex flex-col gap-4">
                {/* Underline Tabs on a full-width 1px rule */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200">
                    <div
                        role="tablist"
                        aria-label="Segmentos de huéspedes"
                        className="flex items-center gap-6 overflow-x-auto"
                    >
                        {(
                            [
                                { id: "todos", label: "Todos", count: metrics.total },
                                { id: "nacionales", label: "Nacionales", count: metrics.nacionales },
                                {
                                    id: "extranjeros",
                                    label: "Extranjeros",
                                    count: metrics.extranjeros,
                                },
                                { id: "empresas", label: "Empresas", count: metrics.empresas },
                                {
                                    id: "observaciones",
                                    label: "Con observaciones",
                                    count: metrics.conObservacion,
                                },
                            ] as const
                        ).map((tab) => {
                            const active = segmentFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={active}
                                    onClick={() => handleSegmentSelect(tab.id)}
                                    className={clsx(
                                        "pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer tabular-nums",
                                        active
                                            ? "border-zinc-900 text-zinc-950 font-semibold"
                                            : "border-transparent text-zinc-600 hover:text-zinc-950"
                                    )}
                                >
                                    {tab.label} ({tab.count.toLocaleString("es-PE")})
                                </button>
                            );
                        })}
                    </div>

                    <div className="pb-2 text-xs text-zinc-600 tabular-nums hidden md:flex items-center gap-2.5">
                        {isPending && (
                            <span className="inline-flex items-center gap-1.5 text-zinc-700">
                                <Spinner size="sm" color="current" className="w-3 h-3 text-zinc-700" />
                                <span>Actualizando...</span>
                            </span>
                        )}
                        <span>
                            Mostrando{" "}
                            <span className="text-zinc-950 font-medium">{rangeStart}</span>
                            {" - "}
                            <span className="text-zinc-950 font-medium">{rangeEnd}</span> de{" "}
                            <span className="text-zinc-950 font-medium">
                                {totalMatchingRows.toLocaleString("es-PE")}
                            </span>{" "}
                            {totalMatchingRows === 1 ? "huésped" : "huéspedes"}
                        </span>
                    </div>
                </div>

                {/* Filter & Action Toolbar (references/app-screens.md §4.4: 34-36px control height) */}
                <div className="flex flex-col lg:flex-row justify-between gap-3 items-stretch lg:items-center">
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                        {/* Search Input */}
                        <div className="relative flex-1 sm:max-w-sm">
                            <MagnifyingGlassIcon className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="text"
                                value={filterValue}
                                onChange={(e) => {
                                    handleSearchInputChange(e.target.value);
                                }}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        if (searchTimeoutRef.current) {
                                            clearTimeout(searchTimeoutRef.current);
                                        }
                                        navigateWithParams({ q: filterValue, page: 1 });
                                    }
                                }}
                                placeholder="Buscar por nombre, DNI/pasaporte, país, hab..."
                                aria-label="Buscar huéspedes"
                                className="w-full h-9 pl-9 pr-8 rounded-md bg-white border border-zinc-300 focus:border-zinc-900 text-xs text-zinc-950 placeholder:text-zinc-500 outline-none transition-colors"
                            />
                            {filterValue && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (searchTimeoutRef.current) {
                                            clearTimeout(searchTimeoutRef.current);
                                        }
                                        setFilterValue("");
                                        navigateWithParams({ q: "", page: 1 });
                                    }}
                                    aria-label="Limpiar búsqueda"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-900 cursor-pointer"
                                >
                                    <XMarkIcon className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Document Type Filter */}
                        <div className="flex items-center gap-2">
                            <label htmlFor="doc-type-select" className="text-xs text-zinc-600 shrink-0">
                                Documento:
                            </label>
                            <select
                                id="doc-type-select"
                                value={docTypeFilter}
                                onChange={handleDocTypeChange}
                                className="h-9 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 text-zinc-900 rounded-md px-2.5 text-xs outline-none cursor-pointer tabular-nums"
                            >
                                <option value="all">
                                    Todos ({metrics.total.toLocaleString("es-PE")})
                                </option>
                                {metrics.docTypes.map((doc) => (
                                    <option key={doc.id} value={doc.nombre}>
                                        {doc.nombre} ({doc.count.toLocaleString("es-PE")})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={onClearFilters}
                                className="h-9 px-3 rounded-md bg-white hover:bg-zinc-50 border border-zinc-300 text-xs font-medium text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer shrink-0"
                            >
                                Restablecer filtros
                            </button>
                        )}
                    </div>

                    {/* Right Utility Controls: Rows per page + CSV Export */}
                    <div className="flex items-center justify-between sm:justify-end gap-2.5">
                        <div className="flex items-center gap-2 text-xs text-zinc-600">
                            <label htmlFor="rows-per-page-select">Filas:</label>
                            <select
                                id="rows-per-page-select"
                                value={rowsPerPage}
                                onChange={onRowsPerPageChange}
                                className="h-9 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 text-zinc-900 rounded-md px-2 text-xs outline-none cursor-pointer tabular-nums"
                            >
                                <option value="10">10</option>
                                <option value="15">15</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                            </select>
                        </div>

                        <button
                            type="button"
                            disabled={huespedes.length === 0}
                            onClick={handleExportCSV}
                            className="h-9 px-3 rounded-md bg-white hover:bg-zinc-50 border border-zinc-300 text-zinc-900 text-xs font-medium transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-40"
                        >
                            <ArrowDownTrayIcon className="w-4 h-4 text-zinc-600" />
                            <span>Exportar CSV</span>
                        </button>
                    </div>
                </div>

                {/* Mobile Two-Line List View (< 640px, references/app-screens.md §12) */}
                <div
                    className={clsx(
                        "sm:hidden flex flex-col divide-y divide-zinc-100 rounded-lg bg-white border border-zinc-200 overflow-hidden transition-opacity",
                        isPending && "opacity-70"
                    )}
                >
                    {huespedes.length === 0 ? (
                        <div className="p-8 text-center">
                            <p className="text-sm font-medium text-zinc-900">
                                Sin huéspedes en esta vista
                            </p>
                            <p className="text-xs text-zinc-600 mt-1">
                                Ajuste el término de búsqueda o cambie el filtro de segmento.
                            </p>
                        </div>
                    ) : (
                        huespedes.map((huesped) => {
                            const isPrintingThis = printingGuestId === huesped.id;
                            const docType = huesped.tipoDocumento?.nombre || "DNI";
                            const paisNombre = getNombrePais(huesped.pais);
                            const habNum = huesped.habitacion?.numero;
                            return (
                                <div
                                    key={huesped.id}
                                    className="p-3.5 flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0 flex-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[13px] font-semibold text-zinc-950 capitalize truncate">
                                                {huesped.nombreCompleto || "Sin nombre"}
                                            </span>
                                            <span className="text-xs text-zinc-600 tabular-nums shrink-0">
                                                {docType} {huesped.numeroDocumento || "-"}
                                            </span>
                                        </div>
                                        <div className="text-xs text-zinc-600 mt-0.5 truncate tabular-nums">
                                            {paisNombre}
                                            {habNum ? ` · Hab. ${habNum}` : ""}
                                            {huesped.telefono ? ` · ${huesped.telefono}` : ""}
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        disabled={isPrintingThis}
                                        onClick={() => handlePrintTarjeta(huesped)}
                                        className="h-8 px-2.5 rounded-md bg-white hover:bg-zinc-50 border border-zinc-300 text-xs font-medium text-zinc-900 inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                                    >
                                        <PrinterIcon className="w-3.5 h-3.5 text-zinc-600" />
                                        <span>{isPrintingThis ? "..." : "Tarjeta"}</span>
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Desktop & Tablet Table (references/app-screens.md §7: sentence-case headers, rules and alignment) */}
                <div
                    className={clsx(
                        "hidden sm:block rounded-lg bg-white border border-zinc-200 overflow-hidden transition-opacity",
                        isPending && "opacity-70"
                    )}
                >
                    <Table
                        isHeaderSticky
                        aria-label="Tabla de padrón de huéspedes"
                        classNames={{
                            wrapper:
                                "max-h-[580px] bg-white p-0 rounded-none shadow-none overflow-x-auto",
                            th: "bg-zinc-50 text-zinc-600 font-medium text-xs border-b border-zinc-200 h-10 px-4 first:rounded-none last:rounded-none",
                            td: "border-b border-zinc-100 py-3 px-4 text-xs text-zinc-700",
                            tr: "hover:bg-zinc-50/80 transition-colors",
                        }}
                        selectedKeys={selectedKeys}
                        selectionMode="none"
                        sortDescriptor={sortDescriptor}
                        onSelectionChange={setSelectedKeys}
                        onSortChange={handleSortChange}
                    >
                        <TableHeader columns={headerColumns}>
                            {(column) => (
                                <TableColumn
                                    key={column.uid}
                                    align={column.uid === "actions" ? "end" : "start"}
                                    allowsSorting={column.sortable}
                                >
                                    {column.name}
                                </TableColumn>
                            )}
                        </TableHeader>
                        <TableBody
                            emptyContent={
                                <div className="py-12 text-center">
                                    <p className="text-sm font-medium text-zinc-900">
                                        No se encontraron huéspedes con los criterios seleccionados
                                    </p>
                                    <p className="text-xs text-zinc-600 mt-1">
                                        Pruebe con otro nombre, documento o restablezca los filtros activos.
                                    </p>
                                </div>
                            }
                            items={huespedes}
                        >
                            {(item) => (
                                <TableRow key={item.id}>
                                    {(columnKey) => (
                                        <TableCell>
                                            {renderCell(item, columnKey) as React.ReactNode}
                                        </TableCell>
                                    )}
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>

                {/* Bottom Pagination Bar */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 rounded-lg bg-white border border-zinc-200 px-4 py-3">
                    <span className="text-xs text-zinc-600 tabular-nums">
                        Página <strong className="text-zinc-950 font-medium">{page}</strong> de{" "}
                        <strong className="text-zinc-950 font-medium">{totalPages}</strong> ·{" "}
                        <span className="text-zinc-900 font-medium">
                            {totalMatchingRows.toLocaleString("es-PE")}
                        </span>{" "}
                        {totalMatchingRows === 1 ? "resultado" : "resultados"}
                    </span>

                    <Pagination
                        isCompact
                        showControls
                        page={page}
                        total={totalPages}
                        onChange={handlePageChange}
                        classNames={{
                            wrapper: "gap-1",
                            item: "bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 rounded-md text-xs tabular-nums",
                            cursor: "bg-zinc-900 text-white font-semibold rounded-md tabular-nums",
                            prev: "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 rounded-md",
                            next: "bg-white border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 rounded-md",
                        }}
                    />

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={page <= 1 || isPending}
                            onClick={onPreviousPage}
                            className="h-8 px-3 rounded-md bg-white hover:bg-zinc-50 border border-zinc-300 text-zinc-800 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Anterior
                        </button>
                        <button
                            type="button"
                            disabled={page >= totalPages || isPending}
                            onClick={onNextPage}
                            className="h-8 px-3 rounded-md bg-white hover:bg-zinc-50 border border-zinc-300 text-zinc-800 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            Siguiente
                        </button>
                    </div>
                </div>
            </section>

            {printingGuestId !== null && (
                <div
                    role="status"
                    aria-live="polite"
                    className={STATUS_TOAST_CLASS}
                >
                    <Spinner size="sm" color="current" className="text-zinc-900" />
                    <span>Generando tarjeta de registro en PDF...</span>
                </div>
            )}
        </div>
    );
};

export default TableClientes;

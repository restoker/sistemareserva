'use client';

import type { ChangeEvent, Key, SVGProps } from "react";
import type { Selection, ChipProps, SortDescriptor } from "@heroui/react";
import React, { useCallback, useMemo, useState, useRef } from "react";
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Input,
    Button,
    DropdownTrigger,
    Dropdown,
    DropdownMenu,
    DropdownItem,
    DropdownSection,
    Chip,
    Pagination,
    Tooltip,
} from "@heroui/react";
import { useRouter } from "next/navigation";
import { Ingresos } from "@/interfaces";
import ModalAnularIngreso from "./ModalAnularIngreso";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
    BanknotesIcon,
    ArrowTrendingUpIcon,
    ExclamationTriangleIcon,
    ChartBarIcon,
    PlusIcon,
    FunnelIcon,
    Squares2X2Icon,
    MagnifyingGlassIcon,
    EllipsisVerticalIcon,
    ChevronDownIcon,
    CalendarIcon,
    CreditCardIcon,
    PencilSquareIcon,
} from "@heroicons/react/24/outline";

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: 'PEN',
        minimumFractionDigits: 2,
    }).format(amount);
};

export const columns = [
    { name: "ID", uid: "id" },
    { name: "MONTO", uid: "monto", sortable: true },
    { name: "DESCRIPCIÓN", uid: "descripcion" },
    { name: "FECHA REGISTRO", uid: "createdAt", sortable: true },
    { name: "TIPO PAGO", uid: "tipo" },
    { name: "ESTADO", uid: "estado", sortable: true },
    { name: "ACCIONES", uid: "actions" },
];

export const statusOptions = [
    { name: "Activo", uid: "activo" },
    { name: "Anulado", uid: "anulado" },
];

const INITIAL_VISIBLE_COLUMNS = ["monto", "descripcion", "createdAt", "tipo", "estado", "actions"];

const TablaIngresos = ({ ingresos }: { ingresos: Ingresos[] }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [openModalAnularIngreso, setOpenModalAnularIngreso] = useState(false);
    const [idIngreso, setIdIngreso] = useState<string | null>(null);
    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "createdAt",
        direction: "descending",
    });
    const router = useRouter();
    const [page, setPage] = useState(1);

    // Dynamic Financial Metrics for Bento Grid
    const stats = useMemo(() => {
        const totalCount = ingresos.length;
        const activos = ingresos.filter((e) => e.estado === "activo");
        const anulados = ingresos.filter((e) => e.estado === "anulado");

        const totalMontoActivo = activos.reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0);
        const totalMontoAnulado = anulados.reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0);
        const promedio = activos.length > 0 ? totalMontoActivo / activos.length : 0;
        const maxIngreso = activos.length > 0 ? Math.max(...activos.map((e) => Number(e.monto) || 0)) : 0;

        return {
            totalCount,
            activosCount: activos.length,
            anuladosCount: anulados.length,
            totalMontoActivo,
            totalMontoAnulado,
            promedio,
            maxIngreso,
        };
    }, [ingresos]);

    // GSAP Micro-animations for Bento cards entrance & entrance reveal
    useGSAP(
        () => {
            if (!containerRef.current) return;

            gsap.fromTo(
                ".bento-card",
                { opacity: 0, y: 24, scale: 0.97 },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.5,
                    stagger: 0.08,
                    ease: "power3.out",
                }
            );

            gsap.fromTo(
                ".filter-bar",
                { opacity: 0, y: 15 },
                { opacity: 1, y: 0, duration: 0.4, delay: 0.25, ease: "power2.out" }
            );

            gsap.fromTo(
                ".table-container",
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.5, delay: 0.35, ease: "power2.out" }
            );
        },
        { scope: containerRef }
    );

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;

        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filtered = [...ingresos];

        if (hasSearchFilter) {
            const query = filterValue.toLowerCase().trim();
            filtered = filtered.filter(
                (item) =>
                    (item.descripcion && item.descripcion.toLowerCase().includes(query)) ||
                    (item.monto && item.monto.toString().includes(query)) ||
                    (item.tipoPago?.nombre && item.tipoPago.nombre.toLowerCase().includes(query))
            );
        }

        if (statusFilter !== "all" && Array.from(statusFilter).length !== statusOptions.length) {
            filtered = filtered.filter((item) =>
                item.estado ? Array.from(statusFilter).includes(item.estado) : false
            );
        }

        return filtered;
    }, [ingresos, filterValue, statusFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: Ingresos, b: Ingresos) => {
            let first: string | number = (a[sortDescriptor.column as keyof Ingresos] as string | number) ?? "";
            let second: string | number = (b[sortDescriptor.column as keyof Ingresos] as string | number) ?? "";

            if (sortDescriptor.column === "monto") {
                first = Number(a.monto) || 0;
                second = Number(b.monto) || 0;
            } else if (sortDescriptor.column === "createdAt") {
                first = new Date(a.createdAt || 0).getTime();
                second = new Date(b.createdAt || 0).getTime();
            } else if (typeof first === "string" && typeof second === "string") {
                first = first.toLowerCase();
                second = second.toLowerCase();
            }

            const cmp = first < second ? -1 : first > second ? 1 : 0;

            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const renderCell = useCallback((item: Ingresos, columnKey: Key) => {
        switch (columnKey) {
            case "monto":
                return (
                    <div className="font-mono text-sm font-bold tracking-tight text-lime-400 flex items-center gap-1">
                        <span>{formatCurrency(Number(item.monto) || 0)}</span>
                    </div>
                );
            case "descripcion":
                return (
                    <div className="max-w-[320px]">
                        <p className="text-xs text-zinc-200 line-clamp-2 leading-relaxed" title={item.descripcion}>
                            {item.descripcion || "Sin descripción"}
                        </p>
                    </div>
                );
            case "createdAt":
                return (
                    <div className="flex items-center gap-1.5 text-xs text-zinc-300 font-mono">
                        <CalendarIcon className="w-3.5 h-3.5 text-zinc-500" />
                        <span>{item.createdAt ? new Date(item.createdAt).toLocaleDateString('es-PE') : 'N/A'}</span>
                    </div>
                );
            case "tipo":
                return (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800/80 border border-zinc-700/60 text-zinc-200 text-xs font-medium">
                        <CreditCardIcon className="w-3.5 h-3.5 text-lime-400" />
                        <span>{item.tipoPago?.nombre || "General"}</span>
                    </div>
                );
            case "estado":
                const isActivo = item.estado === "activo";
                const isAnulado = item.estado === "anulado";

                return (
                    <div className="flex items-center">
                        <span
                            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide capitalize transition-all duration-300 border backdrop-blur-md ${isActivo
                                    ? "bg-lime-500/10 text-lime-300 border-lime-500/30 shadow-[0_0_14px_rgba(132,204,22,0.2)] hover:border-lime-500/50 hover:shadow-[0_0_18px_rgba(132,204,22,0.35)]"
                                    : isAnulado
                                        ? "bg-rose-500/10 text-rose-300 border-rose-500/30 shadow-[0_0_14px_rgba(244,63,94,0.2)] hover:border-rose-500/50 hover:shadow-[0_0_18px_rgba(244,63,94,0.35)]"
                                        : "bg-zinc-800/80 text-zinc-300 border-zinc-700"
                                }`}
                        >
                            <span className="relative flex h-2 w-2">
                                {isActivo && (
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                                )}
                                {isAnulado && (
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                                )}
                                <span
                                    className={`relative inline-flex rounded-full h-2 w-2 ${isActivo ? "bg-lime-400" : isAnulado ? "bg-rose-400" : "bg-zinc-400"
                                        }`}
                                />
                            </span>
                            <span>{item.estado || "Desconocido"}</span>
                        </span>
                    </div>
                );
            case "actions":
                return (
                    <div className="flex items-center justify-center gap-1">
                        <Tooltip content="Editar ingreso" className="bg-zinc-800 text-zinc-200 text-xs">
                            <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                className="text-zinc-400 hover:text-lime-400 hover:bg-lime-500/10 transition-colors rounded-lg"
                                onPress={() => router.push(`/dashboard/ingresos/${item.id}`)}
                            >
                                <PencilSquareIcon className="w-4 h-4" />
                            </Button>
                        </Tooltip>

                        <Tooltip content="Anular ingreso" className="bg-zinc-800 text-rose-300 text-xs">
                            <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                className="text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors rounded-lg"
                                onPress={() => {
                                    setIdIngreso(item.id);
                                    setOpenModalAnularIngreso(true);
                                }}
                            >
                                <ExclamationTriangleIcon className="w-4 h-4" />
                            </Button>
                        </Tooltip>

                        <Dropdown className="bg-transparent" backdrop="transparent" placement="bottom-end">
                            <DropdownTrigger>
                                <Button
                                    isIconOnly
                                    size="sm"
                                    variant="light"
                                    className="text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors rounded-xl h-8 w-8"
                                >
                                    <EllipsisVerticalIcon className="w-4 h-4" />
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                aria-label="Acciones del ingreso"
                                variant="flat"
                                className="p-1.5 bg-zinc-950/95 border border-zinc-800/90 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_20px_rgba(132,204,22,0.08)] rounded-2xl min-w-[170px]"
                                classNames={{
                                    list: "gap-1",
                                }}
                            >
                                <DropdownSection
                                    title="GESTIÓN"
                                    classNames={{
                                        heading: "text-[10px] font-bold tracking-widest text-zinc-500 px-2.5 py-1 uppercase",
                                    }}
                                >
                                    <DropdownItem
                                        key="edit"
                                        className="text-zinc-200 hover:text-lime-300 hover:bg-lime-500/10 data-[hover=true]:bg-lime-500/10 data-[hover=true]:text-lime-300 rounded-xl px-3 py-2.5 transition-all duration-200 text-xs font-medium"
                                        startContent={<PencilSquareIcon className="w-4 h-4 text-lime-400" />}
                                        onPress={() => router.push(`/dashboard/ingresos/${item.id}`)}
                                    >
                                        Editar ingreso
                                    </DropdownItem>
                                    <DropdownItem
                                        key="delete"
                                        className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 data-[hover=true]:bg-rose-500/10 data-[hover=true]:text-rose-300 rounded-xl px-3 py-2.5 transition-all duration-200 text-xs font-medium"
                                        color="danger"
                                        startContent={<ExclamationTriangleIcon className="w-4 h-4 text-rose-400" />}
                                        onPress={() => {
                                            setIdIngreso(item.id);
                                            setOpenModalAnularIngreso(true);
                                        }}
                                    >
                                        Anular ingreso
                                    </DropdownItem>
                                </DropdownSection>
                            </DropdownMenu>
                        </Dropdown>
                    </div>
                );
            default:
                return (item[columnKey as keyof Ingresos] as React.ReactNode) ?? "-";
        }
    }, [router]);

    const onNextPage = useCallback(() => {
        if (page < pages) {
            setPage(page + 1);
        }
    }, [page, pages]);

    const onPreviousPage = useCallback(() => {
        if (page > 1) {
            setPage(page - 1);
        }
    }, [page]);

    const onRowsPerPageChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setPage(1);
    }, []);

    const onSearchChange = useCallback((value?: string) => {
        if (value) {
            setFilterValue(value);
            setPage(1);
        } else {
            setFilterValue("");
        }
    }, []);

    const onClear = useCallback(() => {
        setFilterValue("");
        setPage(1);
    }, []);

    return (
        <div ref={containerRef} className="w-full space-y-6 pb-12">
            <ModalAnularIngreso open={openModalAnularIngreso} setOpen={setOpenModalAnularIngreso} id={idIngreso} />

            {/* Gapless Bento Grid Financial Metrics */}
            <div className="grid grid-flow-dense grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Bento Card 1: Total Ingresos Activos */}
                <div className="bento-card group relative p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-xl hover:border-lime-500/40 transition-all duration-500">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wider uppercase text-zinc-400">Total Ingresos Activos</span>
                        <div className="p-2 rounded-xl bg-lime-500/10 text-lime-400 group-hover:scale-110 transition-transform duration-300">
                            <BanknotesIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl lg:text-3xl font-extrabold font-mono text-zinc-100 tracking-tight">
                            {formatCurrency(stats.totalMontoActivo)}
                        </div>
                        <div className="mt-2 flex items-center gap-2 text-xs text-lime-400">
                            <ArrowTrendingUpIcon className="w-3.5 h-3.5" />
                            <span>{stats.activosCount} transacciones activas</span>
                        </div>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-lime-500 to-emerald-400 rounded-b-2xl opacity-60 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Bento Card 2: Promedio por Ingreso */}
                <div className="bento-card group relative p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-xl hover:border-indigo-500/40 transition-all duration-500">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wider uppercase text-zinc-400">Promedio por Registro</span>
                        <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform duration-300">
                            <ChartBarIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl lg:text-3xl font-extrabold font-mono text-zinc-100 tracking-tight">
                            {formatCurrency(stats.promedio)}
                        </div>
                        <div className="mt-2 text-xs text-zinc-400">
                            Basado en {stats.activosCount} ingresos vigentes
                        </div>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-indigo-500 to-cyan-500 rounded-b-2xl opacity-40 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Bento Card 3: Mayor Ingreso */}
                <div className="bento-card group relative p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-xl hover:border-amber-500/40 transition-all duration-500">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wider uppercase text-zinc-400">Ingreso Máximo</span>
                        <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 group-hover:scale-110 transition-transform duration-300">
                            <Squares2X2Icon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl lg:text-3xl font-extrabold font-mono text-zinc-100 tracking-tight">
                            {formatCurrency(stats.maxIngreso)}
                        </div>
                        <div className="mt-2 text-xs text-amber-400/90 font-medium">
                            Pico más alto registrado
                        </div>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-amber-500 to-yellow-500 rounded-b-2xl opacity-40 group-hover:opacity-100 transition-opacity" />
                </div>

                {/* Bento Card 4: Ingresos Anulados */}
                <div className="bento-card group relative p-5 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-xl hover:border-rose-500/40 transition-all duration-500">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wider uppercase text-zinc-400">Anulados</span>
                        <div className="p-2 rounded-xl bg-rose-500/10 text-rose-400 group-hover:scale-110 transition-transform duration-300">
                            <ExclamationTriangleIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-baseline justify-between">
                        <div>
                            <div className="text-2xl lg:text-3xl font-extrabold font-mono text-rose-400 tracking-tight">
                                {stats.anuladosCount}
                            </div>
                            <div className="mt-1 text-xs text-zinc-400 font-mono">
                                {formatCurrency(stats.totalMontoAnulado)} total
                            </div>
                        </div>
                        <Chip size="sm" variant="flat" color="danger" className="text-[10px] font-bold">
                            CANCELADOS
                        </Chip>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-1 bg-linear-to-r from-rose-500 to-red-600 rounded-b-2xl opacity-40 group-hover:opacity-100 transition-opacity" />
                </div>
            </div>

            {/* Filter Glass Toolbar */}
            <div className="filter-bar p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 backdrop-blur-2xl shadow-xl flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="w-full md:w-96">
                    <Input
                        isClearable
                        placeholder="Buscar por descripción, monto o tipo..."
                        startContent={<MagnifyingGlassIcon className="w-4 h-4 text-zinc-400" />}
                        value={filterValue}
                        onClear={onClear}
                        onValueChange={onSearchChange}
                        variant="bordered"
                        classNames={{
                            inputWrapper: "bg-zinc-950/60 border-zinc-800 hover:border-lime-500/50 focus-within:!border-lime-500 transition-colors h-11 rounded-xl",
                            input: "text-zinc-200 text-sm placeholder:text-zinc-500",
                            clearButton: "text-zinc-400 hover:text-rose-400",
                        }}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
                    {/* Status Filter Dropdown */}
                    <Dropdown backdrop="transparent">
                        <DropdownTrigger>
                            <Button
                                variant="bordered"
                                className="border-zinc-800 bg-zinc-950/40 text-zinc-300 hover:border-zinc-700 h-11 rounded-xl font-medium text-xs"
                                startContent={<FunnelIcon className="w-4 h-4 text-lime-400" />}
                                endContent={<ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500" />}
                            >
                                Estado
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            disallowEmptySelection
                            aria-label="Filtrar por estado"
                            closeOnSelect={false}
                            selectedKeys={statusFilter}
                            selectionMode="multiple"
                            onSelectionChange={setStatusFilter}
                            className="p-1.5 bg-zinc-950/95 border border-zinc-800/90 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_20px_rgba(132,204,22,0.08)] rounded-2xl text-zinc-200 min-w-40"
                        >
                            {statusOptions.map((status) => (
                                <DropdownItem
                                    key={status.uid}
                                    className="capitalize rounded-xl px-3 py-2 text-xs font-medium data-[hover=true]:bg-zinc-800/80 data-[hover=true]:text-lime-300"
                                >
                                    {status.name}
                                </DropdownItem>
                            ))}
                        </DropdownMenu>
                    </Dropdown>

                    {/* Columns Selector Dropdown */}
                    <Dropdown backdrop="transparent">
                        <DropdownTrigger>
                            <Button
                                variant="bordered"
                                className="border-zinc-800 bg-zinc-950/40 text-zinc-300 hover:border-zinc-700 h-11 rounded-xl font-medium text-xs"
                                startContent={<Squares2X2Icon className="w-4 h-4 text-indigo-400" />}
                                endContent={<ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500" />}
                            >
                                Columnas
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            disallowEmptySelection
                            aria-label="Columnas visibles"
                            closeOnSelect={false}
                            selectedKeys={visibleColumns}
                            selectionMode="multiple"
                            onSelectionChange={setVisibleColumns}
                            className="p-1.5 bg-zinc-950/95 border border-zinc-800/90 backdrop-blur-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_20px_rgba(99,102,241,0.08)] rounded-2xl text-zinc-200 min-w-[180px]"
                        >
                            {columns.map((column) => (
                                <DropdownItem
                                    key={column.uid}
                                    className="capitalize rounded-xl px-3 py-2 text-xs font-medium data-[hover=true]:bg-zinc-800/80 data-[hover=true]:text-indigo-300"
                                >
                                    {capitalize(column.name)}
                                </DropdownItem>
                            ))}
                        </DropdownMenu>
                    </Dropdown>

                    {/* New Income Button */}
                    <Button
                        className="bg-linear-to-r from-lime-400 via-emerald-500 to-teal-500 text-zinc-950 font-bold shadow-lg shadow-lime-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all h-11 px-5 rounded-xl text-xs"
                        endContent={<PlusIcon className="w-4 h-4 stroke-3" />}
                        onPress={() => router.push('/dashboard/ingresos/new')}
                    >
                        Crear Ingreso
                    </Button>
                </div>
            </div>

            {/* Table Container */}
            <div className="table-container rounded-2xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-xl shadow-2xl overflow-hidden">
                <Table
                    isHeaderSticky
                    aria-label="Tabla de gestión de ingresos"
                    selectedKeys={selectedKeys}
                    selectionMode="none"
                    sortDescriptor={sortDescriptor}
                    onSortChange={setSortDescriptor}
                    classNames={{
                        wrapper: "max-h-[620px] bg-transparent p-0 shadow-none",
                        th: "bg-zinc-950/90 text-zinc-400 font-semibold text-[11px] uppercase tracking-wider py-4 border-b border-zinc-800/80 backdrop-blur-md",
                        td: "py-3.5 border-b border-zinc-800/40 group-hover:bg-zinc-800/30 transition-colors",
                    }}
                >
                    <TableHeader columns={headerColumns}>
                        {(column) => (
                            <TableColumn
                                key={column.uid}
                                align={column.uid === "actions" ? "center" : column.uid === "monto" ? "start" : "start"}
                                allowsSorting={column.sortable}
                            >
                                {column.name}
                            </TableColumn>
                        )}
                    </TableHeader>
                    <TableBody
                        emptyContent={
                            <div className="py-16 flex flex-col items-center justify-center space-y-3 text-center">
                                <div className="p-4 rounded-full bg-zinc-800/50 text-zinc-500 border border-zinc-700/40">
                                    <ExclamationTriangleIcon className="w-8 h-8" />
                                </div>
                                <p className="text-zinc-300 font-semibold text-base">No se encontraron ingresos</p>
                                <p className="text-xs text-zinc-500 max-w-sm">
                                    Intenta ajustando tus términos de búsqueda o filtros para mostrar resultados.
                                </p>
                            </div>
                        }
                        items={sortedItems}
                    >
                        {(item) => (
                            <TableRow key={item.id} className="group cursor-pointer">
                                {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {/* Footer Controls */}
                <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/60 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-4 text-xs text-zinc-400">
                        <span>
                            Mostrando <strong className="text-zinc-200">{filteredItems.length > 0 ? (page - 1) * rowsPerPage + 1 : 0}</strong> a{" "}
                            <strong className="text-zinc-200">{Math.min(page * rowsPerPage, filteredItems.length)}</strong> de{" "}
                            <strong className="text-zinc-200">{filteredItems.length}</strong> ingresos
                        </span>
                        <div className="h-4 w-px bg-zinc-800 hidden sm:block" />
                        <label className="flex items-center gap-2">
                            <span>Filas por página:</span>
                            <select
                                value={rowsPerPage}
                                onChange={onRowsPerPageChange}
                                className="bg-zinc-900 border border-zinc-800 rounded-lg text-xs text-zinc-200 px-2 py-1 outline-none focus:border-lime-500"
                            >
                                <option value="5">5</option>
                                <option value="10">10</option>
                                <option value="15">15</option>
                                <option value="25">25</option>
                            </select>
                        </label>
                    </div>

                    <div className="flex items-center gap-3">
                        <Pagination
                            isCompact
                            showControls
                            color="success"
                            page={page}
                            total={pages}
                            onChange={setPage}
                            classNames={{
                                wrapper: "gap-1",
                                item: "bg-zinc-900 text-zinc-400 border border-zinc-800 font-mono text-xs rounded-xl hover:text-white",
                                cursor: "bg-lime-400 text-zinc-950 font-bold",
                                prev: "bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-xl",
                                next: "bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-xl",
                            }}
                        />
                        <div className="hidden sm:flex gap-1.5">
                            <Button
                                isDisabled={page === 1}
                                size="sm"
                                variant="flat"
                                onPress={onPreviousPage}
                                className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs rounded-xl h-8"
                            >
                                Anterior
                            </Button>
                            <Button
                                isDisabled={page === pages}
                                size="sm"
                                variant="flat"
                                onPress={onNextPage}
                                className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs rounded-xl h-8"
                            >
                                Siguiente
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TablaIngresos;
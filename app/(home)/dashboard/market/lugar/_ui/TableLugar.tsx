'use client';

import React, { useRef, useState, useMemo, useCallback } from "react";
import type { SVGProps } from "react";
import type { Selection, ChipProps, SortDescriptor } from "@heroui/react";
import {
    Input,
    Button,
    DropdownTrigger,
    Dropdown,
    DropdownMenu,
    DropdownItem,
    Chip,
    Pagination,
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    useDisclosure,
    Tooltip,
} from "@heroui/react";
import { Icon } from "@iconify/react";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
import ModalNewLugarForm from "./ModalNewLugarForm";
import ModalDeleteLugar from "./ModalDeleteLugar";
import { Lugar } from "@/interfaces";
import { useRouter } from "next/navigation";
import { lugarStore } from "@/store/lugarStore";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
    size?: number;
};

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

export const columns = [
    { name: "ID", uid: "id" },
    { name: "NOMBRE DEL LUGAR", uid: "nombre" },
    { name: "ESTADO", uid: "activo", sortable: true },
    { name: "ACCIONES", uid: "actions" },
];

export const statusOptions = [
    { name: "Todos", uid: "all" },
    { name: "Activos", uid: "active" },
    { name: "Inactivos", uid: "inactive" },
];

const INITIAL_VISIBLE_COLUMNS = ["id", "nombre", "activo", "actions"];

const TableLugar = ({ lugares }: { lugares: Lugar[] }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const { handleLugarId, handleOpen } = lugarStore();
    const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();
    const router = useRouter();

    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [rowsPerPage, setRowsPerPage] = useState(6);
    const [viewMode, setViewMode] = useState<"table" | "grid">("table");
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "nombre",
        direction: "ascending",
    });
    const [page, setPage] = useState(1);

    // GSAP Entrance Animations
    // useGSAP(() => {
    //     if (!containerRef.current) return;
    //     const ctx = gsap.context(() => {
    //         gsap.fromTo(
    //             ".gsap-hero",
    //             { opacity: 0, y: -20 },
    //             { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }
    //         );
    //         gsap.fromTo(
    //             ".gsap-bento-card",
    //             { opacity: 0, y: 25, scale: 0.96 },
    //             {
    //                 opacity: 1,
    //                 y: 0,
    //                 scale: 1,
    //                 duration: 0.5,
    //                 stagger: 0.1,
    //                 ease: "back.out(1.2)",
    //                 delay: 0.15,
    //             }
    //         );
    //         gsap.fromTo(
    //             ".gsap-toolbar",
    //             { opacity: 0, y: 15 },
    //             { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", delay: 0.35 }
    //         );
    //         gsap.fromTo(
    //             ".gsap-data-content",
    //             { opacity: 0, y: 20 },
    //             { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: 0.45 }
    //         );
    //     }, containerRef);

    //     return () => ctx.revert();
    // }, [viewMode]);

    // Live Metrics Calculations
    const totalLugares = lugares.length;
    const activosCount = useMemo(
        () => lugares.filter((l) => Boolean(l.activo)).length,
        [lugares]
    );
    const inactivosCount = totalLugares - activosCount;
    const porcentajeActivos = totalLugares > 0 ? Math.round((activosCount / totalLugares) * 100) : 0;

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let items = [...lugares];

        if (hasSearchFilter) {
            items = items.filter((lugar) =>
                lugar.nombre.toLowerCase().includes(filterValue.toLowerCase()) ||
                lugar.id.toLowerCase().includes(filterValue.toLowerCase())
            );
        }

        if (statusFilter === "active") {
            items = items.filter((lugar) => Boolean(lugar.activo));
        } else if (statusFilter === "inactive") {
            items = items.filter((lugar) => !Boolean(lugar.activo));
        }

        return items;
    }, [lugares, filterValue, statusFilter, hasSearchFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: Lugar, b: Lugar) => {
            const first = (a[sortDescriptor.column as keyof Lugar] ?? "") as string;
            const second = (b[sortDescriptor.column as keyof Lugar] ?? "") as string;
            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const handleEditLugar = (id: string) => {
        router.push(`/dashboard/market/lugar?id=${id}`);
        onOpen();
    };

    const handleDeleteLugar = (id: string) => {
        handleLugarId(id);
        handleOpen(true);
    };

    const handleCreateNew = () => {
        router.push("/dashboard/market/lugar");
        onOpen();
    };

    const renderCell = useCallback((lugar: Lugar, columnKey: React.Key) => {
        switch (columnKey) {
            case "id":
                return (
                    <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-zinc-400 bg-zinc-800/80 px-2.5 py-1 rounded-md border border-zinc-700/50">
                            #{lugar.id}
                        </span>
                    </div>
                );

            case "nombre":
                return (
                    <div className="flex items-center gap-3 py-1">
                        {lugar.imagen ? (
                            <img
                                src={lugar.imagen}
                                alt={lugar.nombre}
                                className="h-9 w-9 rounded-xl object-cover border border-zinc-700/60 bg-zinc-800 shrink-0"
                            />
                        ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-lime-500/20 to-teal-600/10 border border-lime-500/30 text-lime-400 font-bold">
                                {lugar.nombre.charAt(0).toUpperCase()}
                            </div>
                        )}
                        <div className="flex flex-col">
                            <span className="font-semibold text-white text-sm tracking-wide">
                                {lugar.nombre}
                            </span>
                            <span className="text-xs text-zinc-400">Punto de venta</span>
                        </div>
                    </div>
                );

            case "activo":
                return (
                    <div className="flex items-center gap-2">
                        {lugar.activo ? (
                            <Chip
                                classNames={{
                                    base: "bg-lime-500/15 border border-lime-500/30 py-1 px-2.5",
                                    content: "text-lime-300 font-medium text-xs flex items-center gap-1.5",
                                }}
                                variant="flat"
                            >
                                <span className="relative flex h-2 w-2">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500"></span>
                                </span>
                                Activo
                            </Chip>
                        ) : (
                            <Chip
                                classNames={{
                                    base: "bg-rose-500/15 border border-rose-500/30 py-1 px-2.5",
                                    content: "text-rose-300 font-medium text-xs flex items-center gap-1.5",
                                }}
                                variant="flat"
                            >
                                <span className="inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                                Inactivo
                            </Chip>
                        )}
                    </div>
                );

            case "actions":
                return (
                    <div className="flex items-center justify-end gap-1">
                        <Tooltip content="Editar lugar" placement="top" classNames={{ content: "bg-zinc-800 text-white text-xs" }}>
                            <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                className="text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-lg transition-colors"
                                onPress={() => handleEditLugar(lugar.id)}
                            >
                                <Icon icon="solar:pen-bold-duotone" width={18} />
                            </Button>
                        </Tooltip>
                        <Tooltip content="Eliminar lugar" placement="top" color="danger" classNames={{ content: "bg-rose-900 text-white text-xs" }}>
                            <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                className="text-rose-400 hover:text-rose-200 hover:bg-rose-950/60 rounded-lg transition-colors"
                                onPress={() => handleDeleteLugar(lugar.id)}
                            >
                                <Icon icon="solar:trash-bin-trash-bold-duotone" width={18} />
                            </Button>
                        </Tooltip>
                    </div>
                );
            default:
                return String(lugar[columnKey as keyof Lugar] ?? "");
        }
    }, []);

    const onNextPage = useCallback(() => {
        if (page < pages) setPage(page + 1);
    }, [page, pages]);

    const onPreviousPage = useCallback(() => {
        if (page > 1) setPage(page - 1);
    }, [page]);

    const onRowsPerPageChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setPage(1);
    }, []);

    const onSearchChange = useCallback((value?: string) => {
        setFilterValue(value || "");
        setPage(1);
    }, []);

    const onClearSearch = useCallback(() => {
        setFilterValue("");
        setPage(1);
    }, []);

    return (
        <div ref={containerRef} className="space-y-8 w-full">
            <ModalDeleteLugar />
            <ModalNewLugarForm isOpen={isOpen} onOpenChange={onOpenChange} onClose={onClose} />

            {/* HERO HEADER SECTION - Compact Header with Right-Aligned CTA */}
            <header className="gsap-hero relative overflow-hidden rounded-2xl bg-linear-to-b from-zinc-900 via-zinc-900/90 to-zinc-950 p-5 sm:px-6 sm:py-5 border border-zinc-800/80 shadow-xl">
                {/* Ambient Radial Glow */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-lime-500/10 blur-2xl"></div>
                <div className="pointer-events-none absolute -left-16 -bottom-16 h-48 w-48 rounded-full bg-teal-500/10 blur-2xl"></div>

                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 w-full">
                    <div className="space-y-1.5 max-w-2xl">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-lime-500/10 px-2.5 py-0.5 border border-lime-500/20 text-[11px] font-semibold text-lime-400">
                            <Icon icon="solar:shop-2-bold-duotone" width={14} />
                            Gestión de Red Comercial
                        </div>

                        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                            Lugares de Venta <span className="bg-linear-to-r from-lime-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">&amp; Puntos Operativos</span>
                        </h1>

                        <p className="text-zinc-400 text-xs sm:text-sm font-normal leading-relaxed">
                            Administra y supervisa tus espacios de venta y ubicaciones comerciales activas.
                        </p>
                    </div>

                    <div className="shrink-0 self-start sm:self-center">
                        <Button
                            size="md"
                            className="bg-linear-to-r from-lime-500 to-teal-600 text-zinc-950 font-bold shadow-md shadow-lime-950/40 hover:brightness-110 transition-all rounded-xl text-xs sm:text-sm px-4 py-2"
                            startContent={<Icon icon="solar:add-circle-bold-duotone" width={18} className="text-zinc-950" />}
                            onPress={handleCreateNew}
                        >
                            Crear Lugar de Venta
                        </Button>
                    </div>
                </div>
            </header>

            {/* GAPLESS BENTO METRICS GRID (grid-flow-dense) */}
            <section className="gsap-bento-grid grid grid-cols-12 grid-flow-dense gap-4 sm:gap-6">
                {/* Bento Card 1: Total Lugares */}
                <div className="gsap-bento-card col-span-12 md:col-span-4 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-lime-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Registrados</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:buildings-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{totalLugares}</div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:check-read-bold-duotone" className="text-lime-400" width={16} />
                            <span>Infraestructura comercial total</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 2: Lugares Activos */}
                <div className="gsap-bento-card col-span-12 md:col-span-4 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-lime-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-lime-400">Puntos Activos</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/20 text-lime-300 border border-lime-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:verified-check-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="flex items-baseline gap-3">
                            <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{activosCount}</span>
                            <span className="text-xs font-bold text-lime-400 bg-lime-500/15 px-2 py-0.5 rounded-full border border-lime-500/20">
                                {porcentajeActivos}% Operativo
                            </span>
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500"></span>
                            </span>
                            <span>Habilitados para ventas y recepción</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 3: Lugares Inactivos */}
                <div className="gsap-bento-card col-span-12 md:col-span-4 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-rose-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">Puntos Inactivos</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:pause-circle-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{inactivosCount}</div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:info-square-bold-duotone" className="text-rose-400" width={16} />
                            <span>Deshabilitados o en mantenimiento</span>
                        </p>
                    </div>
                </div>
            </section>

            {/* INTERACTIVE CONTROL TOOLBAR */}
            <section className="gsap-toolbar bg-zinc-900/90 border border-zinc-800/90 backdrop-blur-xl p-4 sm:p-5 rounded-2xl shadow-xl space-y-4">
                <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
                    {/* Search & Filter Inputs */}
                    <div className="flex flex-1 flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <Input
                            isClearable
                            className="w-full sm:max-w-xs"
                            classNames={{
                                inputWrapper: "bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/60 focus-within:border-lime-500 text-white rounded-xl",
                                input: "text-white text-sm placeholder:text-zinc-500",
                                clearButton: "text-zinc-400 hover:text-rose-400",
                            }}
                            placeholder="Buscar por nombre o ID..."
                            startContent={<Icon icon="solar:magnifer-linear" className="text-zinc-400" width={18} />}
                            value={filterValue}
                            onClear={onClearSearch}
                            onValueChange={onSearchChange}
                        />

                        {/* Status Filter Tabs */}
                        <div className="flex items-center gap-1 bg-zinc-800/60 border border-zinc-700/50 p-1 rounded-xl">
                            {statusOptions.map((opt) => (
                                <button
                                    key={opt.uid}
                                    onClick={() => {
                                        setStatusFilter(opt.uid);
                                        setPage(1);
                                    }}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${statusFilter === opt.uid
                                        ? "bg-lime-500 text-zinc-950 shadow-md shadow-lime-950/30"
                                        : "text-zinc-400 hover:text-white"
                                        }`}
                                >
                                    {opt.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* View Switcher & Column Options */}
                    <div className="flex items-center justify-end gap-3">
                        {/* View Switcher */}
                        <div className="flex items-center gap-1 bg-zinc-800/60 border border-zinc-700/50 p-1 rounded-xl">
                            <Tooltip content="Vista en Tabla" placement="top" classNames={{ content: "bg-zinc-800 text-white text-xs" }}>
                                <button
                                    onClick={() => setViewMode("table")}
                                    className={`p-2 rounded-lg transition-all ${viewMode === "table"
                                        ? "bg-zinc-700 text-lime-400 shadow-inner"
                                        : "text-zinc-400 hover:text-white"
                                        }`}
                                >
                                    <Icon icon="solar:list-bold-duotone" width={18} />
                                </button>
                            </Tooltip>
                            <Tooltip content="Vista en Tarjetas" placement="top" classNames={{ content: "bg-zinc-800 text-white text-xs" }}>
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={`p-2 rounded-lg transition-all ${viewMode === "grid"
                                        ? "bg-zinc-700 text-lime-400 shadow-inner"
                                        : "text-zinc-400 hover:text-white"
                                        }`}
                                >
                                    <Icon icon="solar:widget-5-bold-duotone" width={18} />
                                </button>
                            </Tooltip>
                        </div>

                        {/* Columns Dropdown */}
                        {/* <Dropdown>
                            <DropdownTrigger>
                                <Button
                                    variant="flat"
                                    className="bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 font-medium text-xs border border-zinc-700/60 rounded-xl"
                                    startContent={<Icon icon="solar:settings-minimalistic-bold-duotone" width={16} />}
                                    endContent={<Icon icon="solar:alt-arrow-down-bold" width={14} />}
                                >
                                    Columnas
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                disallowEmptySelection
                                aria-label="Column Visibility Options"
                                closeOnSelect={false}
                                selectedKeys={visibleColumns}
                                selectionMode="multiple"
                                onSelectionChange={setVisibleColumns}
                                classNames={{
                                    base: "bg-zinc-900 border border-zinc-800 text-white rounded-xl shadow-xl",
                                }}
                            >
                                {columns.map((column) => (
                                    <DropdownItem key={column.uid} className="capitalize text-zinc-300 focus:bg-zinc-800">
                                        {capitalize(column.name)}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown> */}

                        <Button
                            color="success"
                            className="bg-lime-500 hover:bg-lime-400 text-zinc-950 font-bold text-xs shadow-md shadow-lime-950/40 rounded-xl"
                            startContent={<Icon icon="solar:add-circle-bold" width={18} />}
                            onPress={handleCreateNew}
                        >
                            Nuevo Lugar
                        </Button>
                    </div>
                </div>
            </section>

            {/* DUAL PRESENTATION VIEW LAYER (TABLE / GRID) */}
            <section className="gsap-data-content w-full">
                {viewMode === "table" ? (
                    <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/70 backdrop-blur-xl overflow-hidden shadow-2xl">
                        <Table
                            isHeaderSticky
                            aria-label="Tabla de lugares de venta"
                            classNames={{
                                base: "max-h-[500px]",
                                table: "min-w-full",
                                wrapper: "bg-transparent shadow-none p-0",
                                th: "bg-zinc-900/90 text-zinc-400 font-semibold text-xs tracking-wider border-b border-zinc-800/80 py-3.5 px-4",
                                td: "py-3 px-4 border-b border-zinc-800/40 text-white",
                                tr: "hover:bg-zinc-800/40 transition-colors",
                            }}
                            selectedKeys={selectedKeys}
                            selectionMode="multiple"
                            sortDescriptor={sortDescriptor}
                            onSelectionChange={setSelectedKeys}
                            onSortChange={setSortDescriptor}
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
                                items={sortedItems}
                                emptyContent={
                                    <div className="py-12 flex flex-col items-center justify-center text-center space-y-3">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-zinc-800/80 text-zinc-500">
                                            <Icon icon="solar:shop-2-linear" width={28} />
                                        </div>
                                        <p className="text-zinc-400 font-medium text-sm">No se encontraron lugares de venta</p>
                                        <p className="text-zinc-500 text-xs max-w-sm">Prueba ajustando el filtro de búsqueda o crea una nueva ubicación comercial.</p>
                                    </div>
                                }
                            >
                                {(item) => (
                                    <TableRow key={item.id}>
                                        {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                ) : (
                    /* CARD GRID VIEW MODE */
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {sortedItems.length === 0 ? (
                            <div className="col-span-full py-12 flex flex-col items-center justify-center bg-zinc-900/60 border border-zinc-800/80 rounded-2xl text-center space-y-3">
                                <Icon icon="solar:shop-2-linear" className="text-zinc-500" width={32} />
                                <p className="text-zinc-400 font-medium">No hay lugares para mostrar</p>
                            </div>
                        ) : (
                            sortedItems.map((lugar) => (
                                <div
                                    key={lugar.id}
                                    className="bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-5 rounded-2xl shadow-xl flex flex-col justify-between hover:border-lime-500/40 hover:scale-[1.01] transition-all duration-300 group"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            {lugar.imagen ? (
                                                <img
                                                    src={lugar.imagen}
                                                    alt={lugar.nombre}
                                                    className="h-11 w-11 shrink-0 rounded-xl object-cover border border-zinc-700/60 bg-zinc-800"
                                                />
                                            ) : (
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-lime-500/20 to-teal-600/10 border border-lime-500/30 text-lime-400 font-bold text-lg">
                                                    {lugar.nombre.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="flex flex-col">
                                                <h3 className="font-bold text-white text-base group-hover:text-lime-300 transition-colors">
                                                    {lugar.nombre}
                                                </h3>
                                                <span className="font-mono text-xs text-zinc-400">ID: #{lugar.id}</span>
                                            </div>
                                        </div>

                                        {lugar.activo ? (
                                            <span className="flex items-center gap-1.5 bg-lime-500/15 border border-lime-500/30 px-2.5 py-1 rounded-full text-lime-300 font-medium text-xs">
                                                <span className="relative flex h-2 w-2">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500"></span>
                                                </span>
                                                Activo
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1.5 bg-rose-500/15 border border-rose-500/30 px-2.5 py-1 rounded-full text-rose-300 font-medium text-xs">
                                                <span className="inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                                                Inactivo
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-6 pt-4 border-t border-zinc-800/60 flex items-center justify-between">
                                        <span className="text-xs text-zinc-400">Ubicación comercial</span>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                size="sm"
                                                variant="flat"
                                                className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded-lg"
                                                startContent={<Icon icon="solar:pen-bold" width={14} />}
                                                onPress={() => handleEditLugar(lugar.id)}
                                            >
                                                Editar
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="flat"
                                                className="bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 text-xs font-semibold rounded-lg"
                                                startContent={<Icon icon="solar:trash-bin-trash-bold" width={14} />}
                                                onPress={() => handleDeleteLugar(lugar.id)}
                                            >
                                                Eliminar
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}
            </section>

            {/* PAGINATION & FOOTER CONTROLS */}
            <footer className="bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl px-5 py-4 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
                <div className="flex items-center gap-3">
                    <span>
                        Mostrando <strong className="text-white">{items.length}</strong> de{" "}
                        <strong className="text-white">{filteredItems.length}</strong> lugares
                    </span>

                    <label className="hidden sm:flex items-center gap-1 text-zinc-400">
                        Filas:
                        <select
                            className="bg-zinc-800 border border-zinc-700 text-white rounded-lg px-2 py-1 text-xs outline-none focus:border-lime-500"
                            value={rowsPerPage}
                            onChange={onRowsPerPageChange}
                        >
                            <option value="6">6</option>
                            <option value="12">12</option>
                            <option value="24">24</option>
                        </select>
                    </label>
                </div>

                <Pagination
                    isCompact
                    showControls
                    showShadow
                    color="success"
                    page={page}
                    total={pages}
                    onChange={setPage}
                    classNames={{
                        wrapper: "gap-1",
                        item: "bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 rounded-lg text-xs font-semibold",
                        cursor: "bg-lime-500 text-zinc-950 font-bold rounded-lg shadow-md shadow-lime-950/40",
                    }}
                />

                <div className="flex items-center gap-2">
                    <Button
                        isDisabled={page === 1}
                        size="sm"
                        variant="flat"
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg"
                        onPress={onPreviousPage}
                    >
                        Anterior
                    </Button>
                    <Button
                        isDisabled={page === pages}
                        size="sm"
                        variant="flat"
                        className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg"
                        onPress={onNextPage}
                    >
                        Siguiente
                    </Button>
                </div>
            </footer>
        </div>
    );
};

export default TableLugar;
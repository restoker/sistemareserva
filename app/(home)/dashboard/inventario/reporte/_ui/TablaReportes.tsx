'use client';

import React, { useMemo, useState, useCallback, useRef } from "react";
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
    Pagination,
    Chip,
} from "@heroui/react";
import {
    MagnifyingGlassIcon,
    EllipsisVerticalIcon,
    ChevronDownIcon,
    DocumentTextIcon,
    BuildingStorefrontIcon,
    UserIcon,
    CalendarIcon,
    CreditCardIcon,
    CheckCircleIcon,
    ClockIcon,
} from "@heroicons/react/24/outline";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

import { Reporte } from "./FilterForDate";
import formatPrice from "@/lib/format-price";

export const columns = [
    { name: "COMPROBANTE", uid: "comprobante", sortable: true },
    { name: "N° COMPROBANTE", uid: "numero_comprobante", sortable: true },
    { name: "FECHA", uid: "fecha", sortable: true },
    { name: "PROVEEDOR", uid: "proveedor", sortable: true },
    { name: "CONDICIÓN", uid: "condicion", sortable: true },
    { name: "MONTO TOTAL", uid: "monto", sortable: true },
    { name: "RESPONSABLE", uid: "responsable", sortable: true },
    { name: "ACCIONES", uid: "actions" },
];

const TablaReportes = ({ comprasByDate }: { comprasByDate: Reporte[] }) => {
    const [filterValue, setFilterValue] = useState("");
    const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<string>("all");
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [sortDescriptor, setSortDescriptor] = useState<{
        column: string;
        direction: "ascending" | "descending";
    }>({
        column: "fecha",
        direction: "descending",
    });

    const tableRef = useRef<HTMLDivElement>(null);

    // Stagger animation for table rows on initial load / render
    useGSAP(() => {
        if (tableRef.current) {
            const rows = tableRef.current.querySelectorAll("tbody tr");
            if (rows.length > 0) {
                gsap.fromTo(
                    rows,
                    { opacity: 0, y: 12 },
                    { opacity: 1, y: 0, duration: 0.35, stagger: 0.04, ease: "power2.out" }
                );
            }
        }
    }, [comprasByDate, page, filterValue, selectedPaymentStatus]);

    const hasSearchFilter = Boolean(filterValue);

    // Filter items by search value and payment status
    const filteredItems = useMemo(() => {
        let filtered = [...comprasByDate];

        if (hasSearchFilter) {
            const query = filterValue.toLowerCase().trim();
            filtered = filtered.filter(
                (item) =>
                    item.proveedor?.nombre?.toLowerCase().includes(query) ||
                    item.numeroComprobante?.toLowerCase().includes(query) ||
                    item.tipoComprobantePago?.nombre?.toLowerCase().includes(query) ||
                    item.usuario?.name?.toLowerCase().includes(query)
            );
        }

        if (selectedPaymentStatus !== "all") {
            if (selectedPaymentStatus === "credito") {
                filtered = filtered.filter((item) => item.isACredito);
            } else if (selectedPaymentStatus === "contado") {
                filtered = filtered.filter((item) => !item.isACredito);
            }
        }

        return filtered;
    }, [comprasByDate, filterValue, selectedPaymentStatus, hasSearchFilter]);

    // Sorting logic
    const sortedItems = useMemo(() => {
        return [...filteredItems].sort((a: Reporte, b: Reporte) => {
            let first: any;
            let second: any;

            if (sortDescriptor.column === "monto") {
                first = Number(a.monto || 0);
                second = Number(b.monto || 0);
            } else if (sortDescriptor.column === "fecha") {
                first = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                second = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            } else if (sortDescriptor.column === "proveedor") {
                first = a.proveedor?.nombre?.toLowerCase() || "";
                second = b.proveedor?.nombre?.toLowerCase() || "";
            } else if (sortDescriptor.column === "comprobante") {
                first = a.tipoComprobantePago?.nombre?.toLowerCase() || "";
                second = b.tipoComprobantePago?.nombre?.toLowerCase() || "";
            } else {
                first = (a as any)[sortDescriptor.column] || "";
                second = (b as any)[sortDescriptor.column] || "";
            }

            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [filteredItems, sortDescriptor]);

    const pages = Math.ceil(sortedItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return sortedItems.slice(start, end);
    }, [page, sortedItems, rowsPerPage]);

    // Render cells with high visual polish
    const renderCell = useCallback((item: Reporte, columnKey: React.Key) => {
        switch (columnKey) {
            case "comprobante":
                return (
                    <div className="flex items-center gap-2">
                        <div className="p-2 rounded-xl bg-zinc-800 border border-zinc-700/60 text-lime-400">
                            <DocumentTextIcon className="w-4 h-4" />
                        </div>
                        <span className="font-bold text-white text-sm">
                            {item.tipoComprobantePago?.nombre || 'Comprobante'}
                        </span>
                    </div>
                );

            case "numero_comprobante":
                return (
                    <div className="flex flex-col">
                        <span className="font-mono font-semibold text-zinc-200 text-sm">
                            {item.numeroComprobante || 'N/A'}
                        </span>
                        {item.cajaId && (
                            <span className="text-[11px] text-zinc-400">
                                Caja #{item.cajaId.slice(0, 8)}
                            </span>
                        )}
                    </div>
                );

            case "fecha":
                return (
                    <div className="flex items-center gap-2 text-zinc-300 text-xs">
                        <CalendarIcon className="w-4 h-4 text-zinc-400" />
                        <div className="flex flex-col">
                            <span className="font-medium text-white">
                                {item.createdAt ? new Date(item.createdAt).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}
                            </span>
                            <span className="text-[11px] text-zinc-400">
                                {item.createdAt ? new Date(item.createdAt).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }) : ''}
                            </span>
                        </div>
                    </div>
                );

            case "proveedor":
                return (
                    <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-zinc-800/80 border border-zinc-700/50 text-emerald-400">
                            <BuildingStorefrontIcon className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col">
                            <span className="font-semibold text-white text-sm">
                                {item.proveedor?.nombre || 'Proveedor no especificado'}
                            </span>
                            {item.proveedor?.telefono && (
                                <span className="text-[11px] text-zinc-400">
                                    Tel: {item.proveedor.telefono}
                                </span>
                            )}
                        </div>
                    </div>
                );

            case "condicion":
                return item.isACredito ? (
                    <Chip
                        startContent={<ClockIcon className="w-3.5 h-3.5" />}
                        className="bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold text-xs py-1"
                        size="sm"
                        variant="flat"
                    >
                        A Crédito {item.numeroDiasCredito ? `(${item.numeroDiasCredito}d)` : ''}
                    </Chip>
                ) : (
                    <Chip
                        startContent={<CheckCircleIcon className="w-3.5 h-3.5" />}
                        className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold text-xs py-1"
                        size="sm"
                        variant="flat"
                    >
                        Contado
                    </Chip>
                );

            case "monto":
                return (
                    <span className="font-mono font-extrabold text-white text-base">
                        {formatPrice(Number(item.monto || 0))}
                    </span>
                );

            case "responsable":
                return (
                    <div className="flex items-center gap-2 text-zinc-300 text-xs">
                        <div className="w-6 h-6 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-400 font-bold text-[10px]">
                            {item.usuario?.name ? item.usuario.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <span className="font-medium text-zinc-200">
                            {item.usuario?.name || 'Sistema'}
                        </span>
                    </div>
                );

            case "actions":
                return (
                    <Dropdown className="dark bg-zinc-900 border border-zinc-800">
                        <DropdownTrigger>
                            <Button isIconOnly size="sm" variant="light" className="text-zinc-400 hover:text-white">
                                <EllipsisVerticalIcon className="w-5 h-5" />
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu aria-label="Acciones de reporte">
                            <DropdownItem key="view" startContent={<DocumentTextIcon className="w-4 h-4 text-lime-400" />}>
                                Ver Detalle
                            </DropdownItem>
                        </DropdownMenu>
                    </Dropdown>
                );

            default:
                return (item as any)[String(columnKey)];
        }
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

    // Custom top bar with search, filtering, and summary
    const topContent = useMemo(() => {
        return (
            <div className="flex flex-col gap-4 mb-2">
                <div className="flex flex-col sm:flex-row justify-between gap-3 items-start sm:items-center">
                    <Input
                        isClearable
                        className="w-full sm:max-w-[340px]"
                        placeholder="Buscar por proveedor, N° comprobante o usuario..."
                        startContent={<MagnifyingGlassIcon className="w-4 h-4 text-zinc-400" />}
                        value={filterValue}
                        onClear={onClear}
                        onValueChange={onSearchChange}
                        classNames={{
                            inputWrapper: '!bg-zinc-800/90 !border !border-zinc-700/80 hover:!border-lime-500/50 !text-white !h-11 !rounded-xl shadow-inner',
                            input: '!text-white font-medium placeholder:!text-zinc-400 text-xs',
                        }}
                    />

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Condición filter pills */}
                        <div className="flex items-center gap-1 bg-zinc-800/80 border border-zinc-700/60 p-1 rounded-xl">
                            <button
                                type="button"
                                onClick={() => { setSelectedPaymentStatus("all"); setPage(1); }}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${selectedPaymentStatus === "all" ? "bg-lime-400 text-zinc-950 shadow-md" : "text-zinc-400 hover:text-white"}`}
                            >
                                Todos
                            </button>
                            <button
                                type="button"
                                onClick={() => { setSelectedPaymentStatus("contado"); setPage(1); }}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${selectedPaymentStatus === "contado" ? "bg-emerald-500 text-white shadow-md" : "text-zinc-400 hover:text-white"}`}
                            >
                                Contado
                            </button>
                            <button
                                type="button"
                                onClick={() => { setSelectedPaymentStatus("credito"); setPage(1); }}
                                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${selectedPaymentStatus === "credito" ? "bg-amber-500 text-zinc-950 shadow-md" : "text-zinc-400 hover:text-white"}`}
                            >
                                Crédito
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center border-t border-zinc-800/60 pt-3">
                    <span className="text-xs text-zinc-400 font-medium">
                        Mostrando <span className="text-white font-bold">{filteredItems.length}</span> compra(s) encontrada(s)
                    </span>
                    <label className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
                        Filas por página:
                        <select
                            className="bg-zinc-800 border border-zinc-700 text-white rounded-lg px-2 py-1 text-xs outline-none focus:border-lime-500"
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                        >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                        </select>
                    </label>
                </div>
            </div>
        );
    }, [filterValue, onSearchChange, onClear, selectedPaymentStatus, filteredItems.length, rowsPerPage]);

    // Bottom pagination content
    const bottomContent = useMemo(() => {
        return (
            <div className="py-3 px-2 flex justify-between items-center border-t border-zinc-800/60 mt-2">
                <span className="text-xs text-zinc-400">
                    Página <span className="text-white font-bold">{page}</span> de <span className="text-white font-bold">{pages}</span>
                </span>
                <Pagination
                    isCompact
                    showControls
                    color="primary"
                    page={page}
                    total={pages}
                    onChange={setPage}
                    classNames={{
                        wrapper: "gap-1",
                        item: "!bg-zinc-800 !text-zinc-300 hover:!bg-zinc-700 rounded-lg text-xs font-semibold",
                        cursor: "!bg-lime-400 !text-zinc-950 font-bold rounded-lg shadow-md shadow-lime-500/20",
                    }}
                />
                <div className="hidden sm:flex items-center gap-2">
                    <Button
                        isDisabled={page === 1}
                        size="sm"
                        variant="flat"
                        onPress={() => setPage((p) => Math.max(p - 1, 1))}
                        className="bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white rounded-xl text-xs font-semibold"
                    >
                        Anterior
                    </Button>
                    <Button
                        isDisabled={page === pages}
                        size="sm"
                        variant="flat"
                        onPress={() => setPage((p) => Math.min(p + 1, pages))}
                        className="bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white rounded-xl text-xs font-semibold"
                    >
                        Siguiente
                    </Button>
                </div>
            </div>
        );
    }, [page, pages]);

    return (
        <div ref={tableRef} className="w-full">
            <Table
                isHeaderSticky
                aria-label="Tabla de reporte de compras de inventario"
                bottomContent={bottomContent}
                bottomContentPlacement="outside"
                classNames={{
                    wrapper: "max-h-[520px] bg-transparent p-0 shadow-none scrollbar-thin scrollbar-thumb-zinc-700",
                    th: "bg-zinc-800/90 text-zinc-300 font-extrabold text-[11px] uppercase tracking-wider py-3.5 border-b border-zinc-700/80",
                    td: "py-3.5 border-b border-zinc-800/60",
                    tr: "hover:bg-zinc-800/40 transition-colors duration-150",
                }}
                sortDescriptor={sortDescriptor as any}
                topContent={topContent}
                topContentPlacement="outside"
                onSortChange={(descriptor: any) => setSortDescriptor(descriptor)}
            >
                <TableHeader columns={columns}>
                    {(column) => (
                        <TableColumn
                            key={column.uid}
                            align={column.uid === "actions" ? "center" : column.uid === "monto" ? "end" : "start"}
                            allowsSorting={column.sortable}
                        >
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody emptyContent={"No se encontraron comprobantes de compras"} items={items}>
                    {(item) => (
                        <TableRow key={item.id}>
                            {(columnKey) => <TableCell>{renderCell(item, columnKey) as React.ReactNode}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
};

export default TablaReportes;
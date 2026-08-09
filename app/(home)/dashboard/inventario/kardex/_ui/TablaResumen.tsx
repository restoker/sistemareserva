'use client';

import React, { useState, useMemo, useCallback } from "react";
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
    Chip,
    Pagination,
    Tooltip,
} from "@heroui/react";
import { Icon } from "@iconify/react";
import { motion, AnimatePresence } from "framer-motion";
import { Producto } from "@/interfaces";
import { generateKardexPdf, generateMonthlyKardexPdf } from "./kardexPdf";

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

export function formatCurrency(amount: number) {
    return new Intl.NumberFormat("es-PE", {
        style: "currency",
        currency: "PEN",
        minimumFractionDigits: 2,
    }).format(amount || 0);
}

export const columns = [
    { name: "PRODUCTO", uid: "imagen", sortable: false },
    { name: "NOMBRE", uid: "nombre", sortable: true },
    { name: "PRECIO COMPRA", uid: "precioCompra", sortable: true },
    { name: "PRECIO VENTA", uid: "precioVenta", sortable: true },
    { name: "CANTIDAD / STOCK", uid: "stock", sortable: true },
    { name: "ENTRADAS", uid: "entrada", sortable: true },
    { name: "SALIDAS", uid: "salida", sortable: true },
    { name: "BALANCE NETO", uid: "total", sortable: true },
    // { name: "ACCIONES", uid: "acciones", sortable: false },
];

const INITIAL_VISIBLE_COLUMNS = [
    "imagen",
    "nombre",
    "precioCompra",
    "stock",
    "entrada",
    "salida",
    "total",
    // "acciones",
];

interface TablaResumenProps {
    productos: Producto[];
}

const TablaResumen: React.FC<TablaResumenProps> = ({ productos = [] }) => {
    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<any>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<any>(new Set(INITIAL_VISIBLE_COLUMNS));
    const [stockFilter, setStockFilter] = useState<string>("all");
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [sortDescriptor, setSortDescriptor] = useState<{ column: string; direction: "ascending" | "descending" }>({
        column: "nombre",
        direction: "ascending",
    });
    const [page, setPage] = useState(1);

    // Dynamic Inventory Metrics
    const metrics = useMemo(() => {
        const totalItems = productos.length;
        const totalStockUnits = productos.reduce((acc, item) => acc + (item.stock || 0), 0);
        const totalValuation = productos.reduce((acc, item) => acc + (item.precioCompra || 0) * (item.stock || 0), 0);

        let totalEntradas = 0;
        let totalSalidas = 0;
        let lowStockCount = 0;
        let outOfStockCount = 0;

        productos.forEach((prod) => {
            const stock = prod.stock || 0;
            if (stock === 0) {
                outOfStockCount++;
            } else if (stock <= 10) {
                lowStockCount++;
            }

            if (prod.kardex && Array.isArray(prod.kardex)) {
                prod.kardex.forEach((k) => {
                    if (k.type === "IN") totalEntradas += k.quantity || 0;
                    if (k.type === "OUT") totalSalidas += k.quantity || 0;
                });
            }
        });

        return {
            totalItems,
            totalStockUnits,
            totalValuation,
            totalEntradas,
            totalSalidas,
            lowStockCount,
            outOfStockCount,
        };
    }, [productos]);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filtered = [...productos];

        if (filterValue.trim()) {
            const query = filterValue.toLowerCase().trim();
            filtered = filtered.filter((item) =>
                item.nombre?.toLowerCase().includes(query)
            );
        }

        if (stockFilter === "normal") {
            filtered = filtered.filter((item) => item.stock > 10);
        } else if (stockFilter === "low") {
            filtered = filtered.filter((item) => item.stock > 0 && item.stock <= 10);
        } else if (stockFilter === "out") {
            filtered = filtered.filter((item) => item.stock === 0);
        }

        return filtered;
    }, [productos, filterValue, stockFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: Producto, b: Producto) => {
            let first: any = 0;
            let second: any = 0;

            if (sortDescriptor.column === "entrada") {
                const lastA = a.kardex?.findLast((el) => el.type === "IN")?.valance ?? 0;
                const lastB = b.kardex?.findLast((el) => el.type === "IN")?.valance ?? 0;
                first = lastA;
                second = lastB;
            } else if (sortDescriptor.column === "salida") {
                const lastA = a.kardex?.findLast((el) => el.type === "OUT")?.valance ?? 0;
                const lastB = b.kardex?.findLast((el) => el.type === "OUT")?.valance ?? 0;
                first = lastA;
                second = lastB;
            } else if (sortDescriptor.column === "total") {
                const inA = a.kardex?.findLast((el) => el.type === "IN")?.valance ?? 0;
                const outA = a.kardex?.findLast((el) => el.type === "OUT")?.valance ?? 0;
                const inB = b.kardex?.findLast((el) => el.type === "IN")?.valance ?? 0;
                const outB = b.kardex?.findLast((el) => el.type === "OUT")?.valance ?? 0;
                first = inA - outA;
                second = inB - outB;
            } else {
                first = a[sortDescriptor.column as keyof Producto] ?? "";
                second = b[sortDescriptor.column as keyof Producto] ?? "";
            }

            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const renderCell = useCallback((item: Producto, columnKey: React.Key) => {
        const entradas = item.kardex?.findLast((el) => el.type === "IN")?.valance ?? 0;
        const salidas = item.kardex?.findLast((el) => el.type === "OUT")?.valance ?? 0;
        const balanceNeto = entradas - salidas;

        switch (columnKey) {
            case "imagen":
                return (
                    <div className="flex items-center gap-3">
                        <div className="relative group/img shrink-0 w-10 h-10 rounded-xl overflow-hidden bg-zinc-800/80 border border-zinc-700/50 flex items-center justify-center shadow-inner transition-all duration-300 group-hover/img:scale-105">
                            {item.imagen ? (
                                <img
                                    src={item.imagen}
                                    alt={item.nombre}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover/img:scale-110"
                                />
                            ) : (
                                <Icon icon="solar:box-bold-duotone" className="text-zinc-400 w-5 h-5" />
                            )}
                        </div>
                    </div>
                );
            case "nombre":
                return (
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-zinc-100 tracking-tight">
                            {item.nombre}
                        </span>
                        <span className="text-xs text-zinc-400 font-mono flex items-center gap-1 mt-0.5">
                            <Icon icon="solar:hashtag-bold-duotone" className="w-3 h-3 text-emerald-400/70" />
                            ID: {item.id.slice(0, 8)}
                        </span>
                    </div>
                );
            case "precioCompra":
                return (
                    <div className="flex flex-col">
                        <span className="text-sm font-medium text-zinc-200">
                            {formatCurrency(item.precioCompra)}
                        </span>
                        <span className="text-[11px] text-zinc-500">Costo unitario</span>
                    </div>
                );
            case "precioVenta":
                return (
                    <div className="flex flex-col">
                        <span className="text-sm font-semibold text-emerald-400">
                            {formatCurrency(item.precioVenta)}
                        </span>
                        <span className="text-[11px] text-zinc-500">P. Venta</span>
                    </div>
                );
            case "stock":
                const stock = item.stock || 0;
                let color: "success" | "warning" | "danger" = "success";
                let label = "Normal";
                let iconName = "solar:check-circle-bold-duotone";

                if (stock === 0) {
                    color = "danger";
                    label = "Agotado";
                    iconName = "solar:close-circle-bold-duotone";
                } else if (stock <= 10) {
                    color = "warning";
                    label = "Bajo";
                    iconName = "solar:danger-triangle-bold-duotone";
                }

                return (
                    <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-zinc-100">{stock}</span>
                        <Chip
                            size="sm"
                            variant="flat"
                            color={color}
                            startContent={<Icon icon={iconName} className="w-3.5 h-3.5 ml-1" />}
                            className="text-[11px] font-medium border border-current/20 px-1"
                        >
                            {label}
                        </Chip>
                    </div>
                );
            case "entrada":
                return (
                    <div className="flex items-center gap-1.5 text-emerald-400 font-medium text-sm bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20 w-fit">
                        <Icon icon="solar:arrow-down-left-bold" className="w-4 h-4" />
                        <span>{entradas}</span>
                    </div>
                );
            case "salida":
                return (
                    <div className="flex items-center gap-1.5 text-rose-400 font-medium text-sm bg-rose-500/10 px-2.5 py-1 rounded-lg border border-rose-500/20 w-fit">
                        <Icon icon="solar:arrow-up-right-bold" className="w-4 h-4" />
                        <span>{salidas}</span>
                    </div>
                );
            case "total":
                return (
                    <div className={`flex items-center gap-1.5 font-bold text-sm px-2.5 py-1 rounded-lg border w-fit ${balanceNeto >= 0
                        ? "text-cyan-400 bg-cyan-500/10 border-cyan-500/20"
                        : "text-amber-400 bg-amber-500/10 border-amber-500/20"
                        }`}>
                        <Icon icon="solar:scale-bold-duotone" className="w-4 h-4" />
                        <span>{balanceNeto}</span>
                    </div>
                );
            // case "acciones":
            //     return (
            //         <div className="flex items-center gap-1 justify-end">
            //             <Dropdown placement="bottom-end">
            //                 <DropdownTrigger>
            //                     <Button isIconOnly size="sm" variant="light" className="text-zinc-400 hover:text-white">
            //                         <Icon icon="solar:menu-dots-bold" className="w-5 h-5" />
            //                     </Button>
            //                 </DropdownTrigger>
            //                 <DropdownMenu aria-label="Acciones de kardex" variant="flat" className="dark text-zinc-200">
            //                     <DropdownItem
            //                         key="kardex"
            //                         startContent={<Icon icon="solar:history-bold-duotone" className="w-4 h-4 text-emerald-400" />}
            //                     >
            //                         Ver Historial Kardex
            //                     </DropdownItem>
            //                     <DropdownItem
            //                         key="ajuste"
            //                         startContent={<Icon icon="solar:pen-new-square-bold-duotone" className="w-4 h-4 text-cyan-400" />}
            //                     >
            //                         Ajustar Stock
            //                     </DropdownItem>
            //                 </DropdownMenu>
            //             </Dropdown>
            //         </div>
            // );
            default:
                return (item as any)[columnKey as string];
        }
    }, []);

    const onSearchChange = useCallback((value?: string) => {
        setFilterValue(value || "");
        setPage(1);
    }, []);

    const topContent = useMemo(() => {
        return (
            <div className="flex flex-col gap-5">
                {/* Metrics Bento Header */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 grid-flow-dense">
                    <motion.div
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                        className="relative overflow-hidden bg-linear-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950/90 border border-zinc-800/80 p-5 rounded-2xl backdrop-blur-xl shadow-xl flex items-center justify-between group"
                    >
                        <div className="flex flex-col gap-1 z-10">
                            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Total Productos</span>
                            <span className="text-2xl font-black text-white font-mono tracking-tight">{metrics.totalItems}</span>
                            <span className="text-[11px] text-zinc-500 font-medium">Unidades en stock: {metrics.totalStockUnits}</span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform duration-300">
                            <Icon icon="solar:box-minimalistic-bold-duotone" className="w-7 h-7" />
                        </div>
                        <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all duration-500 pointer-events-none" />
                    </motion.div>

                    <motion.div
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                        className="relative overflow-hidden bg-linear-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950/90 border border-zinc-800/80 p-5 rounded-2xl backdrop-blur-xl shadow-xl flex items-center justify-between group"
                    >
                        <div className="flex flex-col gap-1 z-10">
                            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Valorización Total</span>
                            <span className="text-2xl font-black text-emerald-400 font-mono tracking-tight">
                                {formatCurrency(metrics.totalValuation)}
                            </span>
                            <span className="text-[11px] text-zinc-500 font-medium">Costo de inventario</span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform duration-300">
                            <Icon icon="solar:wallet-money-bold-duotone" className="w-7 h-7" />
                        </div>
                        <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl group-hover:bg-cyan-500/10 transition-all duration-500 pointer-events-none" />
                    </motion.div>

                    <motion.div
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                        className="relative overflow-hidden bg-linear-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950/90 border border-zinc-800/80 p-5 rounded-2xl backdrop-blur-xl shadow-xl flex items-center justify-between group"
                    >
                        <div className="flex flex-col gap-1 z-10">
                            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Movimientos Kardex</span>
                            <div className="flex items-center gap-3 font-mono">
                                <span className="text-lg font-bold text-emerald-400 flex items-center gap-0.5">
                                    <Icon icon="solar:arrow-down-left-bold" className="w-4 h-4" />+{metrics.totalEntradas}
                                </span>
                                <span className="text-zinc-600">/</span>
                                <span className="text-lg font-bold text-rose-400 flex items-center gap-0.5">
                                    <Icon icon="solar:arrow-up-right-bold" className="w-4 h-4" />-{metrics.totalSalidas}
                                </span>
                            </div>
                            <span className="text-[11px] text-zinc-500 font-medium">Entradas y salidas totales</span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform duration-300">
                            <Icon icon="solar:transfer-horizontal-bold-duotone" className="w-7 h-7" />
                        </div>
                        <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all duration-500 pointer-events-none" />
                    </motion.div>

                    <motion.div
                        whileHover={{ y: -2 }}
                        transition={{ duration: 0.2 }}
                        className="relative overflow-hidden bg-linear-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950/90 border border-zinc-800/80 p-5 rounded-2xl backdrop-blur-xl shadow-xl flex items-center justify-between group"
                    >
                        <div className="flex flex-col gap-1 z-10">
                            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Alertas de Stock</span>
                            <div className="flex items-center gap-2">
                                <Chip size="sm" variant="flat" color="warning" className="font-mono font-bold">
                                    {metrics.lowStockCount} Bajo
                                </Chip>
                                <Chip size="sm" variant="flat" color="danger" className="font-mono font-bold">
                                    {metrics.outOfStockCount} Agotado
                                </Chip>
                            </div>
                            <span className="text-[11px] text-zinc-500 font-medium">Requieren reabastecimiento</span>
                        </div>
                        <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform duration-300">
                            <Icon icon="solar:danger-triangle-bold-duotone" className="w-7 h-7" />
                        </div>
                        <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all duration-500 pointer-events-none" />
                    </motion.div>
                </div>

                {/* Filter and Action Bar */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center bg-zinc-900/40 p-4 rounded-2xl border border-zinc-800/60 backdrop-blur-md">
                    <div className="flex flex-1 flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                        <Input
                            isClearable
                            className="w-full sm:max-w-xs"
                            placeholder="Buscar producto..."
                            startContent={<Icon icon="solar:magnifer-linear" className="text-zinc-400 w-4 h-4" />}
                            value={filterValue}
                            onClear={() => onSearchChange("")}
                            onValueChange={onSearchChange}
                            size="sm"
                            variant="bordered"
                            classNames={{
                                inputWrapper: "bg-zinc-800/60 border-zinc-700/60 hover:border-emerald-500/50 focus-within:!border-emerald-500 shadow-sm",
                                input: "text-zinc-100 placeholder:text-zinc-500 text-sm",
                            }}
                        />

                        {/* Stock Quick Filter Chips */}
                        <div className="flex items-center gap-1.5 bg-zinc-800/40 p-1 rounded-xl border border-zinc-700/40 overflow-x-auto">
                            <button
                                onClick={() => setStockFilter("all")}
                                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${stockFilter === "all"
                                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                                    : "text-zinc-400 hover:text-white hover:bg-zinc-700/50"
                                    }`}
                            >
                                Todos
                            </button>
                            <button
                                onClick={() => setStockFilter("normal")}
                                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${stockFilter === "normal"
                                    ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                                    : "text-zinc-400 hover:text-white hover:bg-zinc-700/50"
                                    }`}
                            >
                                Normal
                            </button>
                            <button
                                onClick={() => setStockFilter("low")}
                                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${stockFilter === "low"
                                    ? "bg-amber-500 text-white shadow-md shadow-amber-500/20"
                                    : "text-zinc-400 hover:text-white hover:bg-zinc-700/50"
                                    }`}
                            >
                                Bajo Stock
                            </button>
                            <button
                                onClick={() => setStockFilter("out")}
                                className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${stockFilter === "out"
                                    ? "bg-rose-500 text-white shadow-md shadow-rose-500/20"
                                    : "text-zinc-400 hover:text-white hover:bg-zinc-700/50"
                                    }`}
                            >
                                Agotado
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-2.5 items-center justify-end">


                        <div className="flex items-center gap-2 bg-zinc-800/60 px-3 py-1.5 rounded-xl border border-zinc-700/60 text-xs text-zinc-400 font-medium">
                            <span>Filas:</span>
                            <select
                                className="bg-transparent text-zinc-200 outline-none cursor-pointer font-bold"
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                            >
                                <option value="5" className="bg-zinc-900 text-white">5</option>
                                <option value="10" className="bg-zinc-900 text-white">10</option>
                                <option value="15" className="bg-zinc-900 text-white">15</option>
                                <option value="25" className="bg-zinc-900 text-white">25</option>
                            </select>
                        </div>

                        <Button
                            size="sm"
                            className="bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-bold shadow-lg shadow-cyan-500/20 px-4 transition-all"
                            startContent={<Icon icon="solar:calendar-mark-bold-duotone" className="w-4.5 h-4.5" />}
                            onPress={() => generateMonthlyKardexPdf(filteredItems.length > 0 ? filteredItems : productos)}
                        >
                            Balances del Mes (PDF)
                        </Button>

                        <Button
                            size="sm"
                            className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold shadow-lg shadow-emerald-500/20 px-4 transition-all"
                            startContent={<Icon icon="solar:file-download-bold-duotone" className="w-4.5 h-4.5" />}
                            onPress={() => generateKardexPdf(filteredItems.length > 0 ? filteredItems : productos)}
                        >
                            Balances General (PDF)
                        </Button>
                    </div>
                </div>
            </div>
        );
    }, [
        filterValue,
        stockFilter,
        visibleColumns,
        rowsPerPage,
        filteredItems,
        productos,
        onSearchChange,
    ]);

    const bottomContent = useMemo(() => {
        return (
            <div className="py-3 px-4 flex flex-col sm:flex-row justify-between items-center gap-4 bg-zinc-900/60 rounded-2xl border border-zinc-800/80 backdrop-blur-md mt-4">
                <span className="text-xs text-zinc-400 font-medium">
                    {filteredItems.length > 0 ? (
                        <>
                            Mostrando <span className="font-bold text-zinc-200">{(page - 1) * rowsPerPage + 1}</span> -{" "}
                            <span className="font-bold text-zinc-200">{Math.min(page * rowsPerPage, filteredItems.length)}</span> de{" "}
                            <span className="font-bold text-emerald-400">{filteredItems.length}</span> productos
                        </>
                    ) : (
                        "Sin resultados"
                    )}
                </span>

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
                        item: "bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700/80 border border-zinc-700/40 text-xs font-semibold",
                        cursor: "bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20",
                        prev: "bg-zinc-800/80 text-zinc-300 border border-zinc-700/40",
                        next: "bg-zinc-800/80 text-zinc-300 border border-zinc-700/40",
                    }}
                />

                <div className="hidden sm:flex gap-2">
                    <Button
                        isDisabled={page === 1}
                        size="sm"
                        variant="bordered"
                        className="border-zinc-700/60 text-zinc-300 hover:bg-zinc-800/60 text-xs font-medium"
                        onPress={() => setPage(page - 1)}
                    >
                        Anterior
                    </Button>
                    <Button
                        isDisabled={page === pages}
                        size="sm"
                        variant="bordered"
                        className="border-zinc-700/60 text-zinc-300 hover:bg-zinc-800/60 text-xs font-medium"
                        onPress={() => setPage(page + 1)}
                    >
                        Siguiente
                    </Button>
                </div>
            </div>
        );
    }, [filteredItems.length, page, pages, rowsPerPage]);

    return (
        <div className="w-full space-y-6">
            {topContent}

            <div className="relative rounded-2xl border border-zinc-800/80 bg-zinc-900/60 backdrop-blur-xl overflow-hidden shadow-2xl">
                <Table
                    isHeaderSticky
                    aria-label="Tabla resumen Kardex de inventario"
                    bottomContentPlacement="outside"
                    classNames={{
                        base: "max-h-[600px]",
                        table: "min-w-full",
                        thead: "[&>tr]:first:shadow-none bg-zinc-950/80",
                        th: "bg-zinc-950/90 text-zinc-400 font-semibold text-xs uppercase tracking-wider py-4 border-b border-zinc-800/80",
                        td: "py-3.5 border-b border-zinc-800/40 group-hover/row:bg-zinc-800/30 transition-colors",
                    }}
                    selectedKeys={selectedKeys}
                    selectionMode="multiple"
                    sortDescriptor={sortDescriptor}
                    onSelectionChange={setSelectedKeys}
                    onSortChange={(descriptor: any) => setSortDescriptor(descriptor)}
                >
                    <TableHeader columns={headerColumns}>
                        {(column) => (
                            <TableColumn
                                key={column.uid}
                                align={column.uid === "acciones" ? "end" : "start"}
                                allowsSorting={column.sortable}
                            >
                                {column.name}
                            </TableColumn>
                        )}
                    </TableHeader>
                    <TableBody
                        emptyContent={
                            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
                                <div className="w-14 h-14 rounded-2xl bg-zinc-800/60 border border-zinc-700/50 flex items-center justify-center text-zinc-400">
                                    <Icon icon="solar:box-bare-line-duotone" className="w-8 h-8" />
                                </div>
                                <div className="flex flex-col gap-1">
                                    <span className="text-base font-bold text-zinc-200">No se encontraron productos</span>
                                    <span className="text-xs text-zinc-500 max-w-xs">
                                        Intenta modificar tu búsqueda o ajustar los filtros de stock seleccionados.
                                    </span>
                                </div>
                                <Button
                                    size="sm"
                                    variant="flat"
                                    color="success"
                                    className="mt-2 text-xs font-semibold"
                                    onPress={() => {
                                        setFilterValue("");
                                        setStockFilter("all");
                                    }}
                                >
                                    Restablecer Filtros
                                </Button>
                            </div>
                        }
                        items={sortedItems}
                    >
                        {(item) => (
                            <TableRow key={item.id} className="group/row">
                                {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {bottomContent}
        </div>
    );
};

export default TablaResumen;
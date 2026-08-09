'use client';

import React from "react";
import type { Key, SVGProps } from "react";
import type { Selection, SortDescriptor } from "@heroui/react";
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
    cn,
} from "@heroui/react";
import { Producto } from "@/interfaces";
import { useRouter } from "next/navigation";
import formatPrice from "@/lib/format-price";
import { productoStore } from "@/store/productoStore";
import ModalDeleteProduct from "./ModalDeleteProducto";
import { motion } from "framer-motion";
import {
    MagnifyingGlassIcon,
    PlusIcon,
    ChevronDownIcon,
    CubeIcon,
    BanknotesIcon,
    ExclamationTriangleIcon,
    BuildingStorefrontIcon,
    EllipsisVerticalIcon,
    PencilSquareIcon,
    TrashIcon,
    SparklesIcon,
    FunnelIcon,
    ArrowPathIcon,
    TagIcon,
} from "@heroicons/react/24/outline";

export const columns = [
    { name: "ID", uid: "id" },
    { name: "IMAGEN", uid: "imagen" },
    { name: "NOMBRE DEL PRODUCTO", uid: "nombre", sortable: true },
    { name: "P. COSTO", uid: "precio costo" },
    { name: "P. VENTA", uid: "precio venta" },
    { name: "LUGAR DE VENTA", uid: "lugar venta" },
    { name: "STOCK DISPONIBLE", uid: "stock", sortable: true },
    { name: "ESTADO", uid: "status" },
    { name: "ACCIONES", uid: "acciones" },
];

export const statusOptions = [
    { name: "Activo", uid: "active" },
    { name: "Inactivo", uid: "inactive" },
];

const INITIAL_VISIBLE_COLUMNS = ["imagen", "nombre", "precio costo", "precio venta", "stock", "lugar venta", "status", "acciones"];

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

const TableProducts = ({ products }: { products: Producto[] }) => {
    const { handleProductId, handleOpen } = productoStore();
    const router = useRouter();
    const [filterValue, setFilterValue] = React.useState("");
    const [selectedKeys, setSelectedKeys] = React.useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = React.useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = React.useState<Selection>("all");
    const [lugarFilter, setLugarFilter] = React.useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = React.useState(8);
    const [sortDescriptor, setSortDescriptor] = React.useState<SortDescriptor>({
        column: "nombre",
        direction: "ascending",
    });

    const [page, setPage] = React.useState(1);

    // Dynamic stats computation
    const stats = React.useMemo(() => {
        const totalProducts = products.length;
        const totalValuation = products.reduce((acc, p) => acc + (((p.precioTurista || p.precioVenta || 0)) * (p.stock || 0)), 0);
        const lowStockCount = products.filter((p) => (p.stock || 0) <= 5).length;
        const locationsCount = new Set(products.map((p) => p.lugarVenta?.nombre).filter(Boolean)).size;
        return { totalProducts, totalValuation, lowStockCount, locationsCount };
    }, [products]);

    // Unique location options
    const locationOptions = React.useMemo(() => {
        const locations = new Set<string>();
        products.forEach((p) => {
            if (p.lugarVenta?.nombre) locations.add(p.lugarVenta.nombre);
        });
        return Array.from(locations);
    }, [products]);

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = React.useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = React.useMemo(() => {
        let filteredProducts = [...products];

        if (hasSearchFilter) {
            filteredProducts = filteredProducts.filter((p) =>
                p.nombre.toLowerCase().includes(filterValue.toLowerCase()),
            );
        }

        if (statusFilter !== "all" && Array.from(statusFilter).length !== statusOptions.length) {
            const selectedStatus = Array.from(statusFilter);
            filteredProducts = filteredProducts.filter((p) => {
                if (selectedStatus.includes("active") && p.activo) return true;
                if (selectedStatus.includes("inactive") && !p.activo) return true;
                return false;
            });
        }

        if (lugarFilter !== "all" && Array.from(lugarFilter).length > 0) {
            const selectedLugares = Array.from(lugarFilter);
            filteredProducts = filteredProducts.filter((p) =>
                p.lugarVenta?.nombre ? selectedLugares.includes(p.lugarVenta.nombre) : false,
            );
        }

        return filteredProducts;
    }, [products, filterValue, statusFilter, lugarFilter, hasSearchFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = React.useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = React.useMemo(() => {
        return [...items].sort((a: Producto, b: Producto) => {
            let first = a[sortDescriptor.column as keyof Producto];
            let second = b[sortDescriptor.column as keyof Producto];

            if (typeof first === "string") {
                first = first.toLowerCase();
                second = (second as string).toLowerCase();
            }

            const cmp = first! < second! ? -1 : first! > second! ? 1 : 0;
            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const renderCell = React.useCallback((user: Producto, columnKey: Key) => {
        switch (columnKey) {
            case "id":
                return (
                    <span className="font-mono text-xs text-zinc-400 font-semibold">
                        #{user.id.slice(0, 8)}
                    </span>
                );

            case "imagen":
                return (
                    <div className="relative group/img overflow-hidden rounded-xl bg-zinc-950 p-1 border border-zinc-800 w-12 h-12 flex items-center justify-center shadow-inner">
                        <img
                            src={user.imagen || '/img/product.webp'}
                            alt={user.nombre}
                            className="object-contain size-10 group-hover/img:scale-110 transition-transform duration-300 ease-out"
                        />
                    </div>
                );

            case "nombre":
                return (
                    <div className="flex flex-col gap-0.5 max-w-60">
                        <span className="font-semibold text-sm text-zinc-100 group-hover:text-lime-400 transition-colors line-clamp-1">
                            {user.nombre}
                        </span>
                        <span className="text-[11px] text-zinc-400 flex items-center gap-1 font-mono">
                            <TagIcon className="w-3 h-3 text-zinc-500 inline" /> SKU-{user.id.slice(-6).toUpperCase()}
                        </span>
                    </div>
                );

            case "precio costo":
                return (
                    <div className="flex flex-col">
                        <span className="font-mono text-xs text-zinc-300 font-medium">
                            {formatPrice(user.precioCompra)}
                        </span>
                    </div>
                );

            case "precio venta":
                const margin = user.precioCompra > 0
                    ? Math.round(((user.precioTurista - user.precioCompra) / user.precioCompra) * 100)
                    : 0;
                return (
                    <div className="flex flex-col gap-0.5">
                        <span className="font-mono text-sm text-lime-400 font-bold">
                            {formatPrice(user.precioTurista)}
                        </span>
                        {margin > 0 && (
                            <span className="text-[10px] text-lime-500/80 font-medium">
                                +{margin}% margen
                            </span>
                        )}
                    </div>
                );

            case "lugar venta":
                return (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-zinc-800/80 text-zinc-200 border border-zinc-700/60 shadow-xs">
                        <BuildingStorefrontIcon className="w-3.5 h-3.5 text-zinc-400" />
                        <span>{user.lugarVenta?.nombre || "General"}</span>
                    </div>
                );

            case "stock":
                const stock = user.stock || 0;
                const isOutOfStock = stock <= 0;
                const isLowStock = stock > 0 && stock <= 5;
                return (
                    <div className="flex items-center">
                        <span
                            className={cn(
                                "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shadow-xs transition-colors",
                                isOutOfStock
                                    ? "bg-rose-500/10 text-rose-400 border-rose-500/30"
                                    : isLowStock
                                        ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                                        : "bg-lime-500/10 text-lime-400 border-lime-500/30"
                            )}
                        >
                            <span
                                className={cn(
                                    "w-1.5 h-1.5 rounded-full animate-pulse",
                                    isOutOfStock ? "bg-rose-500" : isLowStock ? "bg-amber-500" : "bg-lime-500"
                                )}
                            />
                            {isOutOfStock ? "Agotado" : `${stock} unids`}
                        </span>
                    </div>
                );

            case "status":
                return (
                    <Chip
                        className="capitalize font-semibold text-xs border"
                        color={user.activo ? "success" : "danger"}
                        size="sm"
                        variant="flat"
                    >
                        {user.activo ? "Activo" : "Inactivo"}
                    </Chip>
                );

            case "acciones":
                return (
                    <Dropdown placement="bottom-end">
                        <DropdownTrigger>
                            <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                className="text-zinc-400 hover:text-white hover:bg-zinc-800/80 rounded-xl"
                            >
                                <EllipsisVerticalIcon className="w-5 h-5" />
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu aria-label="Acciones de producto">
                            <DropdownItem
                                key="edit"
                                startContent={<PencilSquareIcon className="w-4 h-4 text-indigo-400" />}
                                onPress={() => router.push(`/dashboard/market/products/new?id=${user.id}`)}
                            >
                                Editar producto
                            </DropdownItem>
                            <DropdownItem
                                key="delete"
                                className="text-danger"
                                color="danger"
                                startContent={<TrashIcon className="w-4 h-4 text-rose-400" />}
                                onPress={() => {
                                    handleProductId(user.id);
                                    handleOpen(true);
                                }}
                            >
                                Eliminar producto
                            </DropdownItem>
                        </DropdownMenu>
                    </Dropdown>
                );

            default:
                return user[columnKey as keyof Producto] as React.ReactNode;
        }
    }, [handleProductId, handleOpen, router]);

    const onNextPage = React.useCallback(() => {
        if (page < pages) setPage(page + 1);
    }, [page, pages]);

    const onPreviousPage = React.useCallback(() => {
        if (page > 1) setPage(page - 1);
    }, [page]);

    const onRowsPerPageChange = React.useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setPage(1);
    }, []);

    const onSearchChange = React.useCallback((value?: string) => {
        if (value) {
            setFilterValue(value);
            setPage(1);
        } else {
            setFilterValue("");
        }
    }, []);

    const onClear = React.useCallback(() => {
        setFilterValue("");
        setPage(1);
    }, []);

    const topContent = React.useMemo(() => {
        return (
            <div className="flex flex-col gap-6 mb-2">
                {/* Search & Action Filter Bar */}
                <div className="flex flex-col lg:flex-row justify-between gap-4 items-stretch lg:items-center bg-zinc-900/80 backdrop-blur-xl p-4 rounded-2xl border border-zinc-800 shadow-xl">
                    <div className="w-full lg:max-w-md">
                        <Input
                            isClearable
                            className="w-full"
                            classNames={{
                                inputWrapper: "bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500/80 rounded-xl transition-all shadow-inner",
                                input: "text-zinc-100 placeholder:text-zinc-500 text-sm",
                            }}
                            placeholder="Buscar productos por nombre..."
                            startContent={<MagnifyingGlassIcon className="size-5 text-lime-400 shrink-0" />}
                            value={filterValue}
                            onClear={() => onClear()}
                            onValueChange={onSearchChange}
                        />
                    </div>

                    <div className="flex flex-wrap gap-2.5 items-center justify-end">
                        {/* Location Filter Dropdown */}
                        {locationOptions.length > 0 && (
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button
                                        size="md"
                                        variant="flat"
                                        startContent={<BuildingStorefrontIcon className="size-4 text-zinc-400" />}
                                        endContent={<ChevronDownIcon className="size-3.5 text-zinc-400" />}
                                        className="bg-zinc-950/80 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-medium rounded-xl"
                                    >
                                        Ubicación
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    disallowEmptySelection
                                    aria-label="Filtro por Ubicación"
                                    closeOnSelect={false}
                                    selectedKeys={lugarFilter}
                                    selectionMode="multiple"
                                    onSelectionChange={setLugarFilter}
                                >
                                    {locationOptions.map((loc) => (
                                        <DropdownItem key={loc} className="capitalize text-zinc-200">
                                            {loc}
                                        </DropdownItem>
                                    ))}
                                </DropdownMenu>
                            </Dropdown>
                        )}

                        {/* Status Dropdown */}
                        <Dropdown>
                            <DropdownTrigger>
                                <Button
                                    size="md"
                                    variant="flat"
                                    startContent={<FunnelIcon className="size-4 text-zinc-400" />}
                                    endContent={<ChevronDownIcon className="size-3.5 text-zinc-400" />}
                                    className="bg-zinc-950/80 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-medium rounded-xl"
                                >
                                    Estado
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                disallowEmptySelection
                                aria-label="Filtro de Estado"
                                closeOnSelect={false}
                                selectedKeys={statusFilter}
                                selectionMode="multiple"
                                onSelectionChange={setStatusFilter}
                            >
                                {statusOptions.map((status) => (
                                    <DropdownItem key={status.uid} className="capitalize text-zinc-200">
                                        {status.name}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>

                        {/* Columns Dropdown */}
                        <Dropdown>
                            <DropdownTrigger>
                                <Button
                                    size="md"
                                    variant="flat"
                                    endContent={<ChevronDownIcon className="size-3.5 text-zinc-400" />}
                                    className="bg-zinc-950/80 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 text-xs font-medium rounded-xl"
                                >
                                    Columnas
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                disallowEmptySelection
                                aria-label="Columnas Visibles"
                                closeOnSelect={false}
                                selectedKeys={visibleColumns}
                                selectionMode="multiple"
                                onSelectionChange={setVisibleColumns}
                            >
                                {columns.map((column) => (
                                    <DropdownItem key={column.uid} className="capitalize text-zinc-200">
                                        {capitalize(column.name)}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>

                        {/* Add Product Primary CTA */}
                        <Button
                            className="bg-linear-to-r from-lime-600 to-lime-600 hover:from-lime-500 hover:to-lime-500 text-white font-semibold text-xs shadow-lg shadow-lime-950/50 border border-lime-400/20 rounded-xl transition-all"
                            size="md"
                            endContent={<PlusIcon className="size-4 stroke-[2.5]" />}
                            onPress={() => router.push('/dashboard/market/products/new')}
                        >
                            Agregar producto
                        </Button>
                    </div>
                </div>

                {/* Sub-header info */}
                <div className="flex justify-between items-center px-1">
                    <span className="text-xs text-zinc-400 font-medium">
                        Mostrando <strong className="text-zinc-200">{filteredItems.length}</strong> de{" "}
                        <strong className="text-zinc-200">{products.length}</strong> productos
                    </span>
                    <div className="flex items-center gap-2">
                        <label className="text-xs text-zinc-400 font-medium flex items-center gap-2">
                            Filas por página:
                            <select
                                className="bg-zinc-900 border border-zinc-800 rounded-lg px-2 py-1 text-xs text-zinc-200 focus:outline-none focus:border-lime-500"
                                value={rowsPerPage}
                                onChange={onRowsPerPageChange}
                            >
                                <option value="8">8</option>
                                <option value="12">12</option>
                                <option value="20">20</option>
                                <option value="50">50</option>
                            </select>
                        </label>
                    </div>
                </div>
            </div>
        );
    }, [
        filterValue,
        statusFilter,
        lugarFilter,
        visibleColumns,
        locationOptions,
        onSearchChange,
        onRowsPerPageChange,
        rowsPerPage,
        products.length,
        filteredItems.length,
        onClear,
        router,
    ]);

    const bottomContent = React.useMemo(() => {
        return (
            <div className="py-4 px-3 flex flex-col sm:flex-row justify-between items-center gap-4 bg-zinc-900/60 backdrop-blur-xl border border-zinc-800/80 rounded-2xl">
                <span className="text-xs text-zinc-400 font-medium">
                    {selectedKeys === "all"
                        ? "Todos los productos seleccionados"
                        : `${selectedKeys.size} de ${filteredItems.length} seleccionados`}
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
                        wrapper: "gap-1 bg-zinc-950/80 border border-zinc-800 rounded-xl p-1",
                        item: "bg-transparent text-zinc-300 hover:bg-zinc-800 text-xs font-semibold rounded-lg",
                        cursor: "bg-lime-600 text-white font-bold rounded-lg",
                    }}
                />
                <div className="hidden sm:flex items-center gap-2">
                    <Button
                        isDisabled={page === 1}
                        size="sm"
                        variant="flat"
                        className="bg-zinc-950/80 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-xl text-xs"
                        onPress={onPreviousPage}
                    >
                        Anterior
                    </Button>
                    <Button
                        isDisabled={page === pages}
                        size="sm"
                        variant="flat"
                        className="bg-zinc-950/80 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-xl text-xs"
                        onPress={onNextPage}
                    >
                        Siguiente
                    </Button>
                </div>
            </div>
        );
    }, [selectedKeys, filteredItems.length, page, pages, onPreviousPage, onNextPage]);

    return (
        <div className="flex flex-col gap-8">
            <ModalDeleteProduct />

            {/* HERO EDITORIAL SPLIT SECTION */}
            <motion.section
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="relative overflow-hidden rounded-3xl bg-linear-to-br from-zinc-900 via-zinc-900/90 to-zinc-950 p-6 md:p-8 border border-zinc-800 shadow-2xl"
            >
                {/* Ambient Radial linear Accent */}
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-lime-500/10 blur-[120px] pointer-events-none rounded-full" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-lime-500/10 blur-[120px] pointer-events-none rounded-full" />

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                    <div className="flex flex-col gap-2 max-w-3xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-400 text-xs font-semibold w-fit">
                            <SparklesIcon className="w-3.5 h-3.5" />
                            <span>Mercado & Inventario Activo</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white leading-tight">
                            Catálogo & Control de Productos
                        </h1>
                        <p className="text-sm md:text-base text-zinc-400 leading-relaxed max-w-2xl">
                            Administra precios, niveles de stock en tiempo real y ubicaciones de venta con precisión ejecutiva.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <Button
                            className="bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/60 font-semibold text-xs rounded-xl px-4 py-5"
                            startContent={<ArrowPathIcon className="size-4 text-zinc-400" />}
                            onPress={() => router.refresh()}
                        >
                            Actualizar
                        </Button>
                        <Button
                            className="bg-linear-to-r from-lime-500 to-lime-500 hover:from-lime-400 hover:to-lime-400 text-white font-bold text-xs shadow-lg shadow-lime-950/60 border border-lime-400/20 rounded-xl px-5 py-5 transition-all"
                            startContent={<PlusIcon className="size-4 stroke-[2.5]" />}
                            onPress={() => router.push('/dashboard/market/products/new')}
                        >
                            Nuevo producto
                        </Button>
                    </div>
                </div>
            </motion.section>

            {/* GAPLESS BENTO GRID STATS */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 grid-flow-dense"
            >
                {/* Bento Card 1: Total Products */}
                <div className="group relative overflow-hidden bg-zinc-900/70 backdrop-blur-xl p-5 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-all duration-300 shadow-lg hover:-translate-y-1">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Productos</span>
                        <div className="p-2.5 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20">
                            <CubeIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-black text-white tracking-tight">{stats.totalProducts}</span>
                        <span className="text-xs text-zinc-400 font-medium">unidades en sistema</span>
                    </div>
                </div>

                {/* Bento Card 2: Inventory Valuation */}
                <div className="group relative overflow-hidden bg-zinc-900/70 backdrop-blur-xl p-5 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-all duration-300 shadow-lg hover:-translate-y-1">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Valor del Inventario</span>
                        <div className="p-2.5 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20">
                            <BanknotesIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-2xl lg:text-3xl font-black text-lime-400 tracking-tight">
                            {formatPrice(stats.totalValuation)}
                        </span>
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-1">Estimado a precio de venta</p>
                </div>

                {/* Bento Card 3: Low Stock Warnings */}
                <div className="group relative overflow-hidden bg-zinc-900/70 backdrop-blur-xl p-5 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-all duration-300 shadow-lg hover:-translate-y-1">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Stock Crítico</span>
                        <div className={cn(
                            "p-2.5 rounded-xl border",
                            stats.lowStockCount > 0
                                ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                                : "bg-lime-500/10 text-lime-400 border-lime-500/20"
                        )}>
                            <ExclamationTriangleIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className={cn(
                            "text-3xl font-black tracking-tight",
                            stats.lowStockCount > 0 ? "text-amber-400" : "text-zinc-200"
                        )}>
                            {stats.lowStockCount}
                        </span>
                        <span className="text-xs text-zinc-400 font-medium">productos ≤ 5 stock</span>
                    </div>
                </div>

                {/* Bento Card 4: Active Locations */}
                <div className="group relative overflow-hidden bg-zinc-900/70 backdrop-blur-xl p-5 rounded-2xl border border-zinc-800 hover:border-zinc-700 transition-all duration-300 shadow-lg hover:-translate-y-1">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Puntos de Venta</span>
                        <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                            <BuildingStorefrontIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-black text-white tracking-tight">{stats.locationsCount}</span>
                        <span className="text-xs text-zinc-400 font-medium">ubicaciones registradas</span>
                    </div>
                </div>
            </motion.section>

            {/* TABLE CONTAINER */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col gap-4"
            >
                <Table
                    isHeaderSticky
                    aria-label="Tabla de gestión de productos e inventario"
                    bottomContent={bottomContent}
                    bottomContentPlacement="outside"
                    classNames={{
                        base: "overflow-hidden",
                        wrapper: "bg-zinc-900/80 backdrop-blur-xl border border-zinc-800 rounded-2xl p-0 shadow-2xl overflow-x-auto",
                        th: "bg-zinc-950/90 text-zinc-400 font-bold text-[11px] uppercase tracking-wider border-b border-zinc-800 py-4 px-4",
                        td: "py-3 px-4 border-b border-zinc-800/60 group-hover:bg-zinc-800/40 transition-colors",
                        tr: "group hover:bg-zinc-800/40 transition-colors cursor-pointer",
                    }}
                    selectedKeys={selectedKeys}
                    selectionMode="multiple"
                    sortDescriptor={sortDescriptor}
                    topContent={topContent}
                    topContentPlacement="outside"
                    onSelectionChange={setSelectedKeys}
                    onSortChange={setSortDescriptor}
                >
                    <TableHeader columns={headerColumns}>
                        {(column) => (
                            <TableColumn
                                key={column.uid}
                                align={column.uid === "acciones" ? "center" : "start"}
                                allowsSorting={column.sortable}
                            >
                                {column.name}
                            </TableColumn>
                        )}
                    </TableHeader>
                    <TableBody
                        emptyContent={
                            <div className="py-12 flex flex-col items-center justify-center gap-3 text-center">
                                <div className="p-4 rounded-full bg-zinc-800/60 border border-zinc-700/60 text-zinc-400">
                                    <CubeIcon className="w-8 h-8" />
                                </div>
                                <p className="text-zinc-300 font-semibold text-base">No se encontraron productos</p>
                                <p className="text-zinc-500 text-xs max-w-sm">
                                    Prueba ajustando los filtros de búsqueda o agrega un nuevo producto al catálogo.
                                </p>
                            </div>
                        }
                        items={sortedItems}
                    >
                        {(item) => (
                            <TableRow key={item.id}>
                                {(columnKey) => (
                                    <TableCell>{renderCell(item, columnKey) as React.ReactNode}</TableCell>
                                )}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </motion.section>
        </div>
    );
};

export default TableProducts;
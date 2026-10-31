'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { cn } from '@heroui/react';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import {
    ArchiveBoxIcon,
    ArrowDownTrayIcon,
    ArrowPathIcon,
    ArrowTrendingDownIcon,
    ArrowTrendingUpIcon,
    CalendarDaysIcon,
    CheckCircleIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ClockIcon,
    ExclamationTriangleIcon,
    EyeIcon,
    FunnelIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import formatPrice from '@/lib/format-price';
import { Producto } from '@/interfaces';
import { generateKardexPdf, generateMonthlyKardexPdf } from './kardexPdf';

interface TablaResumenProps {
    productos?: Producto[];
}

type StockFilter = 'all' | 'normal' | 'low' | 'out';
type SortKey = 'nombre-asc' | 'nombre-desc' | 'stock-desc' | 'stock-asc' | 'valor-desc' | 'salidas-desc';

interface KardexStats {
    entradas: number;
    salidas: number;
    balance: number;
}

// Compute individual product Kardex transaction sums
function getProductKardexStats(item: Producto): KardexStats {
    let entradas = 0;
    let salidas = 0;

    if (item.kardex && Array.isArray(item.kardex)) {
        item.kardex.forEach((k) => {
            if (k.type === 'IN') entradas += Number(k.quantity || 0);
            if (k.type === 'OUT') salidas += Number(k.quantity || 0);
        });
    }

    return {
        entradas,
        salidas,
        balance: entradas - salidas,
    };
}

export default function TablaResumen({ productos = [] }: TablaResumenProps) {
    // Search and filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [stockFilter, setStockFilter] = useState<StockFilter>('all');
    const [sortKey, setSortKey] = useState<SortKey>('nombre-asc');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);

    // Modal inspection state for single product kardex
    const [isOpen, setIsOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);

    // Operational summary metrics across all inventory
    const metrics = useMemo(() => {
        const totalItems = productos.length;
        let totalStockUnits = 0;
        let totalValuation = 0;
        let totalEntradas = 0;
        let totalSalidas = 0;
        let lowStockCount = 0;
        let outOfStockCount = 0;

        productos.forEach((prod) => {
            const stock = Number(prod.stock || 0);
            const precioCompra = Number(prod.precioCompra || 0);

            totalStockUnits += stock;
            totalValuation += stock * precioCompra;

            if (stock === 0) {
                outOfStockCount += 1;
            } else if (stock <= 10) {
                lowStockCount += 1;
            }

            const { entradas, salidas } = getProductKardexStats(prod);
            totalEntradas += entradas;
            totalSalidas += salidas;
        });

        return {
            totalItems,
            totalStockUnits,
            totalValuation,
            totalEntradas,
            totalSalidas,
            lowStockCount,
            outOfStockCount,
            totalAlerts: lowStockCount + outOfStockCount,
        };
    }, [productos]);

    // Format helper for dates
    const formatDate = useCallback((date: Date | string | null | undefined) => {
        if (!date) return '-';
        try {
            const d = new Date(date);
            return format(d, 'dd MMM yyyy, HH:mm', { locale: es });
        } catch {
            return String(date);
        }
    }, []);

    // Filter and sort items
    const filteredAndSortedItems = useMemo(() => {
        let result = [...productos];

        // Search query
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((item) => {
                const nombre = (item.nombre || '').toLowerCase();
                const id = (item.id || '').toLowerCase();
                const categoria = (item.categoria?.nombre || '').toLowerCase();
                const lugar = (item.lugarVenta?.nombre || '').toLowerCase();

                return (
                    nombre.includes(q) ||
                    id.includes(q) ||
                    categoria.includes(q) ||
                    lugar.includes(q)
                );
            });
        }

        // Stock status filter
        if (stockFilter === 'normal') {
            result = result.filter((item) => Number(item.stock || 0) > 10);
        } else if (stockFilter === 'low') {
            result = result.filter((item) => Number(item.stock || 0) > 0 && Number(item.stock || 0) <= 10);
        } else if (stockFilter === 'out') {
            result = result.filter((item) => Number(item.stock || 0) === 0);
        }

        // Sorting
        result.sort((a, b) => {
            const stockA = Number(a.stock || 0);
            const stockB = Number(b.stock || 0);
            const valorA = stockA * Number(a.precioCompra || 0);
            const valorB = stockB * Number(b.precioCompra || 0);
            const salidasA = getProductKardexStats(a).salidas;
            const salidasB = getProductKardexStats(b).salidas;
            const nameA = a.nombre || '';
            const nameB = b.nombre || '';

            switch (sortKey) {
                case 'nombre-asc':
                    return nameA.localeCompare(nameB);
                case 'nombre-desc':
                    return nameB.localeCompare(nameA);
                case 'stock-desc':
                    return stockB - stockA;
                case 'stock-asc':
                    return stockA - stockB;
                case 'valor-desc':
                    return valorB - valorA;
                case 'salidas-desc':
                    return salidasB - salidasA;
                default:
                    return 0;
            }
        });

        return result;
    }, [productos, searchQuery, stockFilter, sortKey]);

    // Pagination calculations
    const totalPages = Math.ceil(filteredAndSortedItems.length / rowsPerPage) || 1;

    useEffect(() => {
        if (page > totalPages) {
            setPage(1);
        }
    }, [page, totalPages]);

    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filteredAndSortedItems.slice(start, start + rowsPerPage);
    }, [filteredAndSortedItems, page, rowsPerPage]);

    // Inspection modal trigger
    const handleInspect = useCallback((product: Producto) => {
        setSelectedProduct(product);
        setIsOpen(true);
    }, []);

    const hasActiveFilters = searchQuery !== '' || stockFilter !== 'all' || sortKey !== 'nombre-asc';

    return (
        <div className="w-full space-y-6 pb-12 font-sans">
            {/* 1. Header: Page Title and Scope (Refined Typography Hierarchy) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Control Kardex e Inventario Valorizado
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        Supervisión contable y física de inventario: entradas, salidas, balance neto, niveles de stock y valorización en tiempo real.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start sm:self-auto">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setStockFilter('all');
                                setSortKey('nombre-asc');
                                setPage(1);
                            }}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                            <span>Restablecer</span>
                        </button>
                    )}

                    {/* PDF Reports */}
                    <button
                        type="button"
                        onClick={() => generateMonthlyKardexPdf(filteredAndSortedItems.length > 0 ? filteredAndSortedItems : productos)}
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                        <CalendarDaysIcon className="w-3.5 h-3.5 text-stone-400" />
                        <span>Balances del Mes (PDF)</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => generateKardexPdf(filteredAndSortedItems.length > 0 ? filteredAndSortedItems : productos)}
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                        <ArrowDownTrayIcon className="w-3.5 h-3.5 text-stone-400" />
                        <span>Balance General (PDF)</span>
                    </button>
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Lead Answer Figure (Valorización Total del Inventario) */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Valorización de inventario
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {formatPrice(metrics.totalValuation)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            Costo total en existencias
                        </p>
                    </div>
                </div>

                {/* Metric 2: Catálogo y Unidades Físicas */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Stock físico global
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-stone-100 tracking-tight tabular-nums font-mono">
                            {metrics.totalStockUnits}
                        </span>
                        <span className="text-xs text-stone-400 font-medium">unidades</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            Distribuidas en <span className="font-semibold text-stone-200">{metrics.totalItems}</span> productos
                        </p>
                    </div>
                </div>

                {/* Metric 3: Movimientos Kardex Contabilizados */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Flujo Kardex histórico
                    </span>
                    <div className="mt-2 flex items-baseline gap-2.5 font-mono">
                        <span className="text-xl sm:text-2xl font-semibold text-emerald-400 tracking-tight tabular-nums">
                            +{metrics.totalEntradas}
                        </span>
                        <span className="text-stone-600 text-sm">/</span>
                        <span className="text-xl sm:text-2xl font-semibold text-rose-400 tracking-tight tabular-nums">
                            -{metrics.totalSalidas}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            Entradas vs Salidas registradas
                        </p>
                    </div>
                </div>

                {/* Metric 4: Alertas de Reposición */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Alertas de reposición
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className={cn(
                            'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums font-mono',
                            metrics.outOfStockCount > 0
                                ? 'text-rose-400'
                                : metrics.lowStockCount > 0
                                    ? 'text-amber-400'
                                    : 'text-stone-300'
                        )}>
                            {metrics.totalAlerts}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">artículos</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            {metrics.outOfStockCount > 0
                                ? `${metrics.outOfStockCount} agotados · ${metrics.lowStockCount} stock bajo`
                                : `${metrics.lowStockCount} con stock bajo (≤ 10)`}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Search & Compound Filters Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Search Bar */}
                <div className="relative flex-1 min-w-60 max-w-md">
                    <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Buscar por nombre, categoría o ID..."
                        className="w-full h-9 pl-9 pr-8 bg-stone-900 border border-stone-800 hover:border-stone-700 focus:border-stone-600 rounded-lg text-xs text-stone-100 placeholder:text-stone-500 focus:outline-hidden transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setPage(1);
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                            aria-label="Limpiar búsqueda"
                        >
                            <XMarkIcon className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                {/* Filter Controls */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Stock Status Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por nivel de stock"
                        >
                            <FunnelIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>
                                {stockFilter === 'all'
                                    ? 'Todos los niveles'
                                    : stockFilter === 'normal'
                                        ? 'Stock normal (> 10)'
                                        : stockFilter === 'low'
                                            ? 'Bajo stock (1 - 10)'
                                            : 'Agotado (0)'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[200px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            {[
                                { id: 'all', label: 'Todos los niveles' },
                                { id: 'normal', label: 'Stock normal (> 10)' },
                                { id: 'low', label: 'Bajo stock (1 - 10)' },
                                { id: 'out', label: 'Agotado (0)' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStockFilter(opt.id as StockFilter);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                stockFilter === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {stockFilter === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Sorting Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Criterio de ordenación"
                        >
                            <span>
                                {sortKey === 'nombre-asc'
                                    ? 'Nombre (A - Z)'
                                    : sortKey === 'nombre-desc'
                                        ? 'Nombre (Z - A)'
                                        : sortKey === 'stock-desc'
                                            ? 'Mayor stock'
                                            : sortKey === 'stock-asc'
                                                ? 'Menor stock'
                                                : sortKey === 'valor-desc'
                                                    ? 'Mayor valorización'
                                                    : 'Mayor rotación (salidas)'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[210px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            {[
                                { id: 'nombre-asc', label: 'Nombre (A - Z)' },
                                { id: 'nombre-desc', label: 'Nombre (Z - A)' },
                                { id: 'stock-desc', label: 'Mayor stock' },
                                { id: 'stock-asc', label: 'Menor stock' },
                                { id: 'valor-desc', label: 'Mayor valorización' },
                                { id: 'salidas-desc', label: 'Mayor rotación (salidas)' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSortKey(opt.id as SortKey);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                sortKey === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {sortKey === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Count tag */}
                    <div className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900/60 text-stone-400 text-xs font-medium inline-flex items-center tabular-nums">
                        {filteredAndSortedItems.length} {filteredAndSortedItems.length === 1 ? 'producto' : 'productos'}
                    </div>
                </div>
            </div>

            {/* 4. Main Operational Data Table */}
            <div className="rounded-xl border border-stone-800 bg-stone-900/60 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b border-stone-800 bg-stone-950/90 text-stone-400 text-[11px] font-semibold uppercase tracking-wider">
                                <th className="py-3 px-4">Producto</th>
                                <th className="py-3 px-4">Identificador</th>
                                <th className="py-3 px-4 text-right">Costo unit.</th>
                                <th className="py-3 px-4 text-right">P. Venta</th>
                                <th className="py-3 px-4">Nivel de stock</th>
                                <th className="py-3 px-4">Kardex (IN / OUT)</th>
                                <th className="py-3 px-4 text-right">Valorización</th>
                                <th className="py-3 px-4 text-right">Acciones</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-stone-800/60">
                            {paginatedItems.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-16 text-center text-stone-400 space-y-2">
                                        <ArchiveBoxIcon className="w-9 h-9 mx-auto text-stone-600 stroke-1" />
                                        <p className="text-sm font-semibold text-stone-200">
                                            No se encontraron productos
                                        </p>
                                        <p className="text-xs text-stone-500 max-w-sm mx-auto">
                                            No existen artículos que coincidan con la búsqueda o con el filtro de nivel de stock aplicado.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedItems.map((item) => {
                                    const stock = Number(item.stock || 0);
                                    const precioCompra = Number(item.precioCompra || 0);
                                    const precioVenta = Number(item.precioVenta || 0);
                                    const valorizacion = stock * precioCompra;
                                    const { entradas, salidas, balance } = getProductKardexStats(item);

                                    const isOutOfStock = stock === 0;
                                    const isLowStock = stock > 0 && stock <= 10;

                                    return (
                                        <tr key={item.id} className="hover:bg-stone-800/30 transition-colors">
                                            {/* 1. Producto */}
                                            <td className="py-3.5 px-4 align-middle">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-stone-950 border border-stone-800 flex items-center justify-center shrink-0">
                                                        {item.imagen ? (
                                                            <img
                                                                src={item.imagen}
                                                                alt={item.nombre}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <ArchiveBoxIcon className="w-4 h-4 text-stone-500 stroke-1" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <span className="block font-medium text-stone-100 text-xs sm:text-sm truncate">
                                                            {item.nombre}
                                                        </span>
                                                        <span className="text-[11px] text-stone-400 truncate block">
                                                            {item.categoria?.nombre || item.lugarVenta?.nombre || 'General'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 2. Identificador / Ref */}
                                            <td className="py-3.5 px-4 align-middle">
                                                <span className="font-mono text-[11px] text-stone-400 bg-stone-950 px-2 py-0.5 rounded border border-stone-800/80">
                                                    #{item.id.slice(0, 8)}
                                                </span>
                                            </td>

                                            {/* 3. Costo Unitario */}
                                            <td className="py-3.5 px-4 align-middle text-right font-mono tabular-nums text-stone-300">
                                                {formatPrice(precioCompra)}
                                            </td>

                                            {/* 4. Precio Venta */}
                                            <td className="py-3.5 px-4 align-middle text-right font-mono tabular-nums font-medium text-stone-100">
                                                {formatPrice(precioVenta)}
                                            </td>

                                            {/* 5. Nivel de Stock */}
                                            <td className="py-3.5 px-4 align-middle">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono font-bold text-stone-100 tabular-nums">
                                                        {stock}
                                                    </span>
                                                    <span className={cn(
                                                        'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border',
                                                        isOutOfStock
                                                            ? 'bg-rose-950/70 text-rose-300 border-rose-800/80'
                                                            : isLowStock
                                                                ? 'bg-amber-950/70 text-amber-300 border-amber-800/80'
                                                                : 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                                                    )}>
                                                        {isOutOfStock ? 'Agotado' : isLowStock ? 'Bajo' : 'Normal'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 6. Kardex (IN / OUT) */}
                                            <td className="py-3.5 px-4 align-middle">
                                                <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                                                    <span className="text-emerald-400">+{entradas}</span>
                                                    <span className="text-stone-600">/</span>
                                                    <span className="text-rose-400">-{salidas}</span>
                                                    <span className="text-stone-500 font-sans text-[10px]">
                                                        (Neto: {balance})
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 7. Valorización */}
                                            <td className="py-3.5 px-4 align-middle text-right font-mono font-bold tabular-nums text-stone-100">
                                                {formatPrice(valorizacion)}
                                            </td>

                                            {/* 8. Acciones */}
                                            <td className="py-3.5 px-4 align-middle text-right">
                                                <button
                                                    type="button"
                                                    onClick={() => handleInspect(item)}
                                                    title="Ver historial de movimientos Kardex"
                                                    className="px-2.5 py-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                                >
                                                    <EyeIcon className="w-3.5 h-3.5 text-stone-400" />
                                                    <span>Movimientos</span>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Table Footer with Pagination */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-stone-950/80 border-t border-stone-800 text-xs text-stone-400">
                    <div className="flex items-center gap-2">
                        <span>Mostrar:</span>
                        <select
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                            className="bg-stone-900 border border-stone-800 rounded px-2 py-1 text-stone-200 text-xs focus:outline-hidden"
                        >
                            <option value={10}>10</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                        <span className="tabular-nums ml-2">
                            {filteredAndSortedItems.length > 0
                                ? `${(page - 1) * rowsPerPage + 1} - ${Math.min(page * rowsPerPage, filteredAndSortedItems.length)} de ${filteredAndSortedItems.length}`
                                : '0 de 0'}
                        </span>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={page === 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="p-1 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                aria-label="Página anterior"
                            >
                                <ChevronLeftIcon className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-1 px-1 text-xs tabular-nums font-mono text-stone-300">
                                <span>{page}</span>
                                <span className="text-stone-600">/</span>
                                <span>{totalPages}</span>
                            </div>

                            <button
                                type="button"
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="p-1 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                aria-label="Página siguiente"
                            >
                                <ChevronRightIcon className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* 5. Product Kardex Inspection Dialog */}
            <Dialog
                open={isOpen}
                onClose={() => setIsOpen(false)}
                className="relative z-50"
            >
                <div className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity" />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel className="w-full max-w-2xl transform overflow-hidden rounded-xl bg-stone-950 border border-stone-800 p-5 sm:p-6 text-left align-middle shadow-2xl transition-all">
                        {selectedProduct && (() => {
                            const stock = Number(selectedProduct.stock || 0);
                            const precioCompra = Number(selectedProduct.precioCompra || 0);
                            const valorTotal = stock * precioCompra;
                            const isOutOfStock = stock === 0;
                            const isLowStock = stock > 0 && stock <= 10;
                            const kardexHistory = [...(selectedProduct.kardex || [])].sort((a, b) => {
                                const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                                const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                                return tB - tA;
                            });

                            return (
                                <div className="space-y-5">
                                    {/* Dialog Header */}
                                    <div className="flex items-start justify-between pb-4 border-b border-stone-800">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-lg overflow-hidden bg-stone-900 border border-stone-800 flex items-center justify-center shrink-0">
                                                {selectedProduct.imagen ? (
                                                    <img
                                                        src={selectedProduct.imagen}
                                                        alt={selectedProduct.nombre}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <ArchiveBoxIcon className="w-6 h-6 text-stone-500 stroke-1" />
                                                )}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2 text-xs mb-1">
                                                    <span className={cn(
                                                        'px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border',
                                                        isOutOfStock
                                                            ? 'bg-rose-950/70 text-rose-300 border-rose-800/80'
                                                            : isLowStock
                                                                ? 'bg-amber-950/70 text-amber-300 border-amber-800/80'
                                                                : 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                                                    )}>
                                                        {isOutOfStock ? 'Agotado' : isLowStock ? 'Bajo Stock' : 'Stock Normal'}
                                                    </span>
                                                    <span className="font-mono text-stone-500 text-[11px]">
                                                        ID: {selectedProduct.id.slice(0, 8)}
                                                    </span>
                                                </div>
                                                <DialogTitle as="h2" className="text-xl font-bold text-stone-100 tracking-tight">
                                                    {selectedProduct.nombre}
                                                </DialogTitle>
                                                <p className="text-xs text-stone-400 mt-0.5">
                                                    {selectedProduct.categoria?.nombre || selectedProduct.lugarVenta?.nombre || 'General'} • Historial y auditoría de movimientos Kardex
                                                </p>
                                            </div>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setIsOpen(false)}
                                            className="p-1 rounded-md text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
                                            aria-label="Cerrar modal"
                                        >
                                            <XMarkIcon className="w-5 h-5" />
                                        </button>
                                    </div>

                                    {/* 3 Hairline Summary Metrics Strip */}
                                    <div className="grid grid-cols-3 gap-px bg-white/10 rounded-lg overflow-hidden border border-white/10 text-xs">
                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                                                Costo unitario
                                            </span>
                                            <span className="text-base sm:text-lg font-bold text-white mt-1 tabular-nums font-mono">
                                                {formatPrice(precioCompra)}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1">
                                                Precio de adquisición
                                            </span>
                                        </div>

                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                                                Stock actual
                                            </span>
                                            <span className="text-base sm:text-lg font-bold text-white mt-1 tabular-nums font-mono">
                                                {stock}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1">
                                                Unidades en almacén
                                            </span>
                                        </div>

                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                                                Valor total
                                            </span>
                                            <span className="text-base sm:text-lg font-bold text-emerald-400 mt-1 tabular-nums font-mono">
                                                {formatPrice(valorTotal)}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1">
                                                Capital valorizado
                                            </span>
                                        </div>
                                    </div>

                                    {/* Transaction History Table */}
                                    <div className="rounded-lg border border-stone-800 bg-stone-900/60 overflow-hidden text-xs">
                                        <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-stone-800 bg-stone-950/80 font-medium text-stone-300">
                                            <div className="flex items-center gap-1.5">
                                                <ClockIcon className="w-4 h-4 text-stone-400" />
                                                <span>Registro de Entradas y Salidas ({kardexHistory.length})</span>
                                            </div>
                                        </div>

                                        {kardexHistory.length === 0 ? (
                                            <div className="py-10 text-center text-stone-400 space-y-1">
                                                <p className="text-xs font-medium text-stone-300">
                                                    Sin movimientos Kardex registrados
                                                </p>
                                                <p className="text-[11px] text-stone-500">
                                                    Este producto aún no presenta entradas por compra ni salidas por consumo.
                                                </p>
                                            </div>
                                        ) : (
                                            <div className="max-h-72 overflow-y-auto">
                                                <table className="w-full text-left text-xs border-collapse">
                                                    <thead>
                                                        <tr className="border-b border-stone-800 bg-stone-950/60 text-stone-400 text-[10px] font-semibold uppercase tracking-wider">
                                                            <th className="py-2 px-3">Fecha y Hora</th>
                                                            <th className="py-2 px-3">Tipo</th>
                                                            <th className="py-2 px-3 text-right">Cantidad</th>
                                                            <th className="py-2 px-3 text-right">Balance</th>
                                                            <th className="py-2 px-3 text-right">Precio/Costo</th>
                                                            <th className="py-2 px-3">Referencia</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-stone-800/40 font-mono">
                                                        {kardexHistory.map((mov) => {
                                                            const isEntry = mov.type === 'IN';
                                                            return (
                                                                <tr key={mov.id} className="hover:bg-stone-800/30 transition-colors">
                                                                    <td className="py-2 px-3 text-stone-300 text-[11px]">
                                                                        {formatDate(mov.createdAt)}
                                                                    </td>
                                                                    <td className="py-2 px-3 font-sans">
                                                                        <span className={cn(
                                                                            'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border',
                                                                            isEntry
                                                                                ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80'
                                                                                : 'bg-rose-950/70 text-rose-300 border-rose-800/80'
                                                                        )}>
                                                                            {isEntry ? (
                                                                                <>
                                                                                    <ArrowTrendingUpIcon className="w-3 h-3 text-emerald-400" />
                                                                                    <span>Entrada</span>
                                                                                </>
                                                                            ) : (
                                                                                <>
                                                                                    <ArrowTrendingDownIcon className="w-3 h-3 text-rose-400" />
                                                                                    <span>Salida</span>
                                                                                </>
                                                                            )}
                                                                        </span>
                                                                    </td>
                                                                    <td className={cn(
                                                                        'py-2 px-3 text-right tabular-nums font-semibold',
                                                                        isEntry ? 'text-emerald-400' : 'text-rose-400'
                                                                    )}>
                                                                        {isEntry ? `+${mov.quantity}` : `-${mov.quantity}`}
                                                                    </td>
                                                                    <td className="py-2 px-3 text-right text-stone-300 tabular-nums">
                                                                        {mov.valance}
                                                                    </td>
                                                                    <td className="py-2 px-3 text-right text-stone-300 tabular-nums">
                                                                        {formatPrice(Number(mov.precio || 0))}
                                                                    </td>
                                                                    <td className="py-2 px-3 text-stone-400 text-[11px] font-sans truncate max-w-[140px]">
                                                                        {mov.reference || 'Sin comprobante'}
                                                                    </td>
                                                                </tr>
                                                            );
                                                        })}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </div>

                                    {/* Dialog Footer Actions */}
                                    <div className="flex justify-end pt-2 border-t border-stone-800">
                                        <button
                                            type="button"
                                            onClick={() => setIsOpen(false)}
                                            className="px-4 py-2 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                                        >
                                            Cerrar
                                        </button>
                                    </div>
                                </div>
                            );
                        })()}
                    </DialogPanel>
                </div>
            </Dialog>
        </div>
    );
}

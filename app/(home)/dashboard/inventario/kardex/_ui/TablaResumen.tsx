'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@heroui/react';
import {
    Dialog,
    DialogBackdrop,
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
    ChevronUpIcon,
    ClockIcon,
    EyeIcon,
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
type SortKey =
    | 'nombre-asc'
    | 'nombre-desc'
    | 'stock-desc'
    | 'stock-asc'
    | 'valor-desc'
    | 'salidas-desc';

interface KardexStats {
    entradas: number;
    salidas: number;
    balance: number;
}

const NUMBER_FORMAT = new Intl.NumberFormat('es-PE');

function getProductKardexStats(item: Producto): KardexStats {
    let entradas = 0;
    let salidas = 0;

    if (item.kardex && Array.isArray(item.kardex)) {
        for (const k of item.kardex) {
            if (k.type === 'IN') entradas += Number(k.quantity || 0);
            if (k.type === 'OUT') salidas += Number(k.quantity || 0);
        }
    }

    return {
        entradas,
        salidas,
        balance: entradas - salidas,
    };
}

const SORT_LABELS: Record<SortKey, string> = {
    'nombre-asc': 'Nombre (A – Z)',
    'nombre-desc': 'Nombre (Z – A)',
    'stock-desc': 'Mayor stock',
    'stock-asc': 'Menor stock',
    'valor-desc': 'Mayor valorización',
    'salidas-desc': 'Mayor rotación (salidas)',
};

export default function TablaResumen({ productos = [] }: TablaResumenProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [stockFilter, setStockFilter] = useState<StockFilter>('all');
    const [sortKey, setSortKey] = useState<SortKey>('nombre-asc');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);

    const [isOpen, setIsOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);

    const formatDate = useCallback((date: Date | string | null | undefined) => {
        if (!date) return '—';
        try {
            const d = new Date(date);
            return format(d, 'dd MMM yyyy, HH:mm', { locale: es });
        } catch {
            return String(date);
        }
    }, []);

    // Search-scoped products (used to compute live filter tab counts)
    const searchScopedItems = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return productos;

        return productos.filter((item) => {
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
    }, [productos, searchQuery]);

    // Live counts per stock status for the segmented filter
    const filterCounts = useMemo(() => {
        let normal = 0;
        let low = 0;
        let out = 0;

        for (const item of searchScopedItems) {
            const stock = Number(item.stock || 0);
            if (stock === 0) out += 1;
            else if (stock <= 10) low += 1;
            else normal += 1;
        }

        return {
            all: searchScopedItems.length,
            normal,
            low,
            out,
        };
    }, [searchScopedItems]);

    // Filtered and sorted products
    const filteredAndSortedItems = useMemo(() => {
        let result = [...searchScopedItems];

        if (stockFilter === 'normal') {
            result = result.filter((item) => Number(item.stock || 0) > 10);
        } else if (stockFilter === 'low') {
            result = result.filter(
                (item) => Number(item.stock || 0) > 0 && Number(item.stock || 0) <= 10
            );
        } else if (stockFilter === 'out') {
            result = result.filter((item) => Number(item.stock || 0) === 0);
        }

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
                    return nameA.localeCompare(nameB, 'es');
                case 'nombre-desc':
                    return nameB.localeCompare(nameA, 'es');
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
    }, [searchScopedItems, stockFilter, sortKey]);

    // Operational KPIs reconciled directly from the active filtered view
    const metrics = useMemo(() => {
        const totalItems = filteredAndSortedItems.length;
        let totalStockUnits = 0;
        let totalValuation = 0;
        let totalEntradas = 0;
        let totalSalidas = 0;
        let normalCount = 0;
        let lowStockCount = 0;
        let outOfStockCount = 0;

        for (const prod of filteredAndSortedItems) {
            const stock = Number(prod.stock || 0);
            const precioCompra = Number(prod.precioCompra || 0);

            totalStockUnits += stock;
            totalValuation += stock * precioCompra;

            if (stock === 0) {
                outOfStockCount += 1;
            } else if (stock <= 10) {
                lowStockCount += 1;
            } else {
                normalCount += 1;
            }

            const { entradas, salidas } = getProductKardexStats(prod);
            totalEntradas += entradas;
            totalSalidas += salidas;
        }

        const normalShare = totalItems > 0 ? Math.round((normalCount / totalItems) * 100) : 0;

        return {
            totalItems,
            totalStockUnits,
            totalValuation,
            totalEntradas,
            totalSalidas,
            normalCount,
            lowStockCount,
            outOfStockCount,
            totalAlerts: lowStockCount + outOfStockCount,
            normalShare,
        };
    }, [filteredAndSortedItems]);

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

    // Page subtotal for table arithmetic reconciliation
    const pageSubtotal = useMemo(() => {
        return paginatedItems.reduce(
            (acc, item) => acc + Number(item.stock || 0) * Number(item.precioCompra || 0),
            0
        );
    }, [paginatedItems]);

    const handleInspect = useCallback((product: Producto) => {
        setSelectedProduct(product);
        setIsOpen(true);
    }, []);

    const handleResetFilters = useCallback(() => {
        setSearchQuery('');
        setStockFilter('all');
        setSortKey('nombre-asc');
        setPage(1);
    }, []);

    const toggleNameSort = useCallback(() => {
        setSortKey((prev) => (prev === 'nombre-asc' ? 'nombre-desc' : 'nombre-asc'));
        setPage(1);
    }, []);

    const toggleStockSort = useCallback(() => {
        setSortKey((prev) => (prev === 'stock-desc' ? 'stock-asc' : 'stock-desc'));
        setPage(1);
    }, []);

    const hasActiveFilters =
        searchQuery.trim() !== '' || stockFilter !== 'all' || sortKey !== 'nombre-asc';

    const exportSource = filteredAndSortedItems.length > 0 ? filteredAndSortedItems : productos;

    const filterTabs: { id: StockFilter; label: string; count: number }[] = [
        { id: 'all', label: 'Todos', count: filterCounts.all },
        { id: 'normal', label: 'Normal', count: filterCounts.normal },
        { id: 'low', label: 'Bajo', count: filterCounts.low },
        { id: 'out', label: 'Agotado', count: filterCounts.out },
    ];

    return (
        <div className="w-full space-y-5 pb-10 font-sans text-zinc-950">
            {/* 1. Header: Breadcrumb, Noun Title, Live Data Finding & Actions */}
            <header className="space-y-2 border-b border-zinc-200 pb-5">
                <nav
                    aria-label="Ruta de navegación"
                    className="flex items-center gap-1.5 text-xs text-zinc-600"
                >
                    <Link
                        href="/dashboard/inventario"
                        className="hover:text-zinc-950 transition-colors"
                    >
                        Inventario
                    </Link>
                    <span className="text-zinc-400" aria-hidden="true">
                        /
                    </span>
                    <span className="text-zinc-900 font-medium">Control Kardex</span>
                </nav>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Control Kardex e inventario
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed tabular-nums">
                            {metrics.totalItems > 0 ? (
                                <>
                                    <span className="font-medium text-zinc-950">
                                        {formatPrice(metrics.totalValuation)}
                                    </span>{' '}
                                    valorizados en{' '}
                                    <span className="font-medium text-zinc-950">
                                        {NUMBER_FORMAT.format(metrics.totalItems)}
                                    </span>{' '}
                                    {metrics.totalItems === 1 ? 'producto' : 'productos'} (
                                    {NUMBER_FORMAT.format(metrics.totalStockUnits)} unidades)
                                    {metrics.totalAlerts > 0
                                        ? ` · ${metrics.outOfStockCount} agotados y ${metrics.lowStockCount} con stock bajo.`
                                        : ' · Sin alertas de reposición en esta vista.'}
                                </>
                            ) : (
                                'Sin productos coincidentes para los criterios seleccionados.'
                            )}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-auto">
                        <button
                            type="button"
                            disabled={exportSource.length === 0}
                            onClick={() => generateMonthlyKardexPdf(exportSource)}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <CalendarDaysIcon className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Balances del mes (PDF)</span>
                        </button>

                        <button
                            type="button"
                            disabled={exportSource.length === 0}
                            onClick={() => generateKardexPdf(exportSource)}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <ArrowDownTrayIcon className="w-3.5 h-3.5" />
                            <span>Balance general (PDF)</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Divided Operational KPI Strip (Achromatic ledger: lead figure largest, no icon circles) */}
            <section
                aria-label="Resumen operativo del inventario"
                className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200"
            >
                {/* Metric 1: Lead Answer Figure */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Valorización de inventario
                    </span>
                    <div className="text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                        {formatPrice(metrics.totalValuation)}
                    </div>
                    <p className="text-xs text-zinc-600">
                        Costo total en existencias
                    </p>
                </div>

                {/* Metric 2: Stock Físico + Normal Stock Coverage Bar (Data Hue #1d5fbf) */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Stock físico global
                    </span>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {NUMBER_FORMAT.format(metrics.totalStockUnits)}
                        </span>
                        <span className="text-xs text-zinc-600">unidades</span>
                    </div>
                    <div className="space-y-1.5">
                        <div className="w-full h-1 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-[#1d5fbf] transition-[width] duration-200"
                                style={{ width: `${metrics.normalShare}%` }}
                            />
                        </div>
                        <p className="text-xs text-zinc-600 tabular-nums">
                            <span className="font-medium text-zinc-900">
                                {metrics.normalShare}%
                            </span>{' '}
                            en nivel óptimo ({metrics.normalCount} de {metrics.totalItems})
                        </p>
                    </div>
                </div>

                {/* Metric 3: Flujo Kardex Histórico */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Flujo Kardex histórico
                    </span>
                    <div className="flex items-baseline gap-2 tabular-nums">
                        <span
                            className={cn(
                                'text-xl sm:text-2xl font-semibold tracking-tight',
                                metrics.totalEntradas > 0 ? 'text-emerald-700' : 'text-zinc-600'
                            )}
                        >
                            +{NUMBER_FORMAT.format(metrics.totalEntradas)}
                        </span>
                        <span className="text-zinc-400 text-sm">/</span>
                        <span className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">
                            −{NUMBER_FORMAT.format(metrics.totalSalidas)}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600">
                        Entradas vs salidas registradas
                    </p>
                </div>

                {/* Metric 4: Alertas de Reposición */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Alertas de reposición
                    </span>
                    <div className="flex items-baseline gap-1.5">
                        <span
                            className={cn(
                                'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                metrics.outOfStockCount > 0
                                    ? 'text-[#c4242a]'
                                    : metrics.lowStockCount > 0
                                        ? 'text-amber-800'
                                        : 'text-zinc-950'
                            )}
                        >
                            {NUMBER_FORMAT.format(metrics.totalAlerts)}
                        </span>
                        <span className="text-xs text-zinc-600">
                            {metrics.totalAlerts === 1 ? 'artículo' : 'artículos'}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        {metrics.outOfStockCount > 0
                            ? `${metrics.outOfStockCount} agotados · ${metrics.lowStockCount} stock bajo`
                            : metrics.lowStockCount > 0
                                ? `${metrics.lowStockCount} con stock bajo (≤ 10)`
                                : 'Todo el catálogo abastecido'}
                    </p>
                </div>
            </section>

            {/* 3. Search, Segmented Stock Filter & Sort Toolbar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                {/* Left cluster: Search + Segmented stock filter */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1 min-w-0">
                    <div className="relative flex-1 min-w-[220px] max-w-sm">
                        <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setPage(1);
                            }}
                            aria-label="Buscar producto por nombre, categoría o identificador"
                            placeholder="Buscar por nombre, categoría o ID..."
                            className="w-full h-9 pl-9 pr-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-md text-xs text-zinc-950 placeholder:text-zinc-500 focus:outline-hidden transition-colors"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setPage(1);
                                }}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                                aria-label="Limpiar búsqueda"
                            >
                                <XMarkIcon className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Segmented Stock Filter */}
                    <div
                        role="group"
                        aria-label="Filtrar por nivel de stock"
                        className="inline-flex items-center p-0.5 rounded-md bg-zinc-100 border border-zinc-200 overflow-x-auto self-start sm:self-auto"
                    >
                        {filterTabs.map((tab) => {
                            const isActive = stockFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => {
                                        setStockFilter(tab.id);
                                        setPage(1);
                                    }}
                                    className={cn(
                                        'h-8 px-2.5 rounded text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer tabular-nums',
                                        isActive
                                            ? 'bg-white text-zinc-950 border border-zinc-200'
                                            : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                                    )}
                                >
                                    <span>{tab.label}</span>
                                    <span
                                        className={cn(
                                            'text-[11px]',
                                            isActive ? 'text-zinc-700' : 'text-zinc-500'
                                        )}
                                    >
                                        {tab.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Right cluster: Sort menu + Reset */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 font-medium text-xs rounded-md px-3 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Criterio de ordenación"
                        >
                            <span className="text-zinc-500 font-normal">Ordenar:</span>
                            <span>{SORT_LABELS[sortKey]}</span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom end', gap: 4 }}
                            className="z-50 min-w-[215px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition-[opacity,transform] duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden" // taste-skill-ignore
                        >
                            {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                                <MenuItem key={key}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSortKey(key);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                sortKey === key && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{SORT_LABELS[key]}</span>
                                            {sortKey === key && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-zinc-900 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Restablecer</span>
                        </button>
                    )}
                </div>
            </div>

            {/* 4. Main Operational Data Table (Desktop/Tablet) + Two-line List (Mobile) */}
            <section
                aria-label="Listado valorizado de productos Kardex"
                className="rounded-lg border border-zinc-200 bg-white overflow-hidden"
            >
                {/* Mobile two-line list (< sm) */}
                <div className="sm:hidden divide-y divide-zinc-100">
                    {paginatedItems.length === 0 ? (
                        <div className="py-14 px-4 text-center space-y-2">
                            <ArchiveBoxIcon className="w-8 h-8 mx-auto text-zinc-400 stroke-1" />
                            <p className="text-sm font-medium text-zinc-900">
                                No se encontraron productos
                            </p>
                            <p className="text-xs text-zinc-600 max-w-xs mx-auto">
                                Ningún artículo coincide con la búsqueda o el nivel de stock aplicado.
                            </p>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-zinc-800 underline underline-offset-4 cursor-pointer"
                                >
                                    Restablecer filtros
                                </button>
                            )}
                        </div>
                    ) : (
                        paginatedItems.map((item) => {
                            const stock = Number(item.stock || 0);
                            const precioCompra = Number(item.precioCompra || 0);
                            const valorizacion = stock * precioCompra;
                            const { entradas, salidas } = getProductKardexStats(item);
                            const isOutOfStock = stock === 0;
                            const isLowStock = stock > 0 && stock <= 10;

                            return (
                                <div key={item.id} className="p-4 space-y-2.5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-zinc-950 truncate">
                                                {item.nombre}
                                            </p>
                                            <p className="text-xs text-zinc-600 truncate">
                                                {item.categoria?.nombre ||
                                                    item.lugarVenta?.nombre ||
                                                    'General'}{' '}
                                                · #{item.id.slice(0, 8)}
                                            </p>
                                        </div>
                                        <span className="text-sm font-semibold text-zinc-950 tabular-nums shrink-0">
                                            {formatPrice(valorizacion)}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <div className="flex items-center gap-2 tabular-nums">
                                            <span className="font-medium text-zinc-900">
                                                Stock: {NUMBER_FORMAT.format(stock)}
                                            </span>
                                            {isOutOfStock ? (
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-[#ffedea] text-[#831c1e] border border-rose-200 whitespace-nowrap">
                                                    Agotado
                                                </span>
                                            ) : isLowStock ? (
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-[#fffbeb] text-[#92400e] border border-[#fde68a] whitespace-nowrap">
                                                    Bajo
                                                </span>
                                            ) : (
                                                <span className="text-[11px] text-zinc-600">
                                                    Normal
                                                </span>
                                            )}
                                            <span className="text-zinc-500">
                                                +{entradas} / −{salidas}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => handleInspect(item)}
                                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-medium shrink-0 cursor-pointer"
                                        >
                                            <EyeIcon className="w-3.5 h-3.5 text-zinc-500" />
                                            <span>Movimientos</span>
                                        </button>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Desktop & Tablet Data Table (>= sm) */}
                <div className="hidden sm:block overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-zinc-200 text-xs text-zinc-600">
                                <th className="py-3 px-4 font-medium">
                                    <button
                                        type="button"
                                        onClick={toggleNameSort}
                                        className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                    >
                                        <span>Producto</span>
                                        {sortKey === 'nombre-asc' && (
                                            <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                        )}
                                        {sortKey === 'nombre-desc' && (
                                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                        )}
                                    </button>
                                </th>
                                <th className="py-3 px-4 font-medium text-right">Costo unit.</th>
                                <th className="py-3 px-4 font-medium text-right">P. venta</th>
                                <th className="py-3 px-4 font-medium text-right">
                                    <button
                                        type="button"
                                        onClick={toggleStockSort}
                                        className="inline-flex items-center justify-end gap-1 hover:text-zinc-950 transition-colors cursor-pointer ml-auto"
                                    >
                                        <span>Stock</span>
                                        {sortKey === 'stock-asc' && (
                                            <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                        )}
                                        {sortKey === 'stock-desc' && (
                                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                        )}
                                    </button>
                                </th>
                                <th className="py-3 px-4 font-medium">Estado</th>
                                <th className="py-3 px-4 font-medium text-right">
                                    Kardex (IN / OUT)
                                </th>
                                <th className="py-3 px-4 font-medium text-right">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSortKey('valor-desc');
                                            setPage(1);
                                        }}
                                        className="inline-flex items-center justify-end gap-1 hover:text-zinc-950 transition-colors cursor-pointer ml-auto"
                                    >
                                        <span>Valorización</span>
                                        {sortKey === 'valor-desc' && (
                                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                        )}
                                    </button>
                                </th>
                                <th className="py-3 px-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-zinc-100 text-xs">
                            {paginatedItems.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-16 px-4 text-center">
                                        <div className="max-w-sm mx-auto space-y-2">
                                            <ArchiveBoxIcon className="w-8 h-8 mx-auto text-zinc-400 stroke-1" />
                                            <p className="text-sm font-medium text-zinc-900">
                                                No se encontraron productos
                                            </p>
                                            <p className="text-xs text-zinc-600">
                                                No existen artículos que coincidan con la búsqueda o el nivel de stock aplicado.
                                            </p>
                                            {hasActiveFilters && (
                                                <button
                                                    type="button"
                                                    onClick={handleResetFilters}
                                                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-800 hover:text-zinc-950 underline underline-offset-4 cursor-pointer"
                                                >
                                                    Restablecer filtros
                                                </button>
                                            )}
                                        </div>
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
                                    const valorPct =
                                        metrics.totalValuation > 0
                                            ? (valorizacion / metrics.totalValuation) * 100
                                            : 0;

                                    return (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-zinc-50 transition-colors"
                                        >
                                            {/* 1. Producto (Identity + Category + Short ID) */}
                                            <td className="py-3 px-4 align-middle">
                                                <div className="flex items-center gap-3 min-w-[210px]">
                                                    <div className="size-9 rounded-md overflow-hidden bg-zinc-50 border border-zinc-200 flex items-center justify-center shrink-0">
                                                        {item.imagen ? (
                                                            <img
                                                                src={item.imagen}
                                                                alt={item.nombre}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <ArchiveBoxIcon className="w-4 h-4 text-zinc-500 stroke-1" />
                                                        )}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <span className="block font-medium text-zinc-950 text-xs sm:text-sm truncate max-w-[260px]">
                                                            {item.nombre}
                                                        </span>
                                                        <span className="text-[11px] text-zinc-600 truncate block tabular-nums">
                                                            {item.categoria?.nombre ||
                                                                item.lugarVenta?.nombre ||
                                                                'General'}{' '}
                                                            · #{item.id.slice(0, 8)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 2. Costo Unitario */}
                                            <td className="py-3 px-4 align-middle text-right tabular-nums text-zinc-700 whitespace-nowrap">
                                                {formatPrice(precioCompra)}
                                            </td>

                                            {/* 3. Precio Venta */}
                                            <td className="py-3 px-4 align-middle text-right tabular-nums text-zinc-900 font-medium whitespace-nowrap">
                                                {formatPrice(precioVenta)}
                                            </td>

                                            {/* 4. Stock (Right-aligned tabular) */}
                                            <td className="py-3 px-4 align-middle text-right tabular-nums whitespace-nowrap">
                                                <span
                                                    className={cn(
                                                        'text-sm font-semibold',
                                                        isOutOfStock
                                                            ? 'text-zinc-500'
                                                            : 'text-zinc-950'
                                                    )}
                                                >
                                                    {NUMBER_FORMAT.format(stock)}
                                                </span>
                                            </td>

                                            {/* 5. Estado (Quiet neutral for normal; pale semantic tint only on risk) */}
                                            <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                {isOutOfStock ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#ffedea] text-[#831c1e] border border-rose-200">
                                                        <span className="size-1.5 rounded-full bg-[#c4242a] shrink-0" />
                                                        <span>Agotado</span>
                                                    </span>
                                                ) : isLowStock ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#fffbeb] text-[#92400e] border border-[#fde68a]">
                                                        <span className="size-1.5 rounded-full bg-amber-600 shrink-0" />
                                                        <span>Bajo</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-600">
                                                        <span className="size-1.5 rounded-full bg-zinc-400 shrink-0" />
                                                        <span>Normal</span>
                                                    </span>
                                                )}
                                            </td>

                                            {/* 6. Kardex (IN / OUT + Neto stacked on right edge) */}
                                            <td className="py-3 px-4 align-middle text-right tabular-nums whitespace-nowrap">
                                                <div className="flex flex-col items-end">
                                                    <div className="flex items-center justify-end gap-1.5 text-xs">
                                                        <span
                                                            className={
                                                                entradas > 0
                                                                    ? 'text-emerald-700 font-medium'
                                                                    : 'text-zinc-500'
                                                            }
                                                        >
                                                            +{NUMBER_FORMAT.format(entradas)}
                                                        </span>
                                                        <span className="text-zinc-400">/</span>
                                                        <span
                                                            className={
                                                                salidas > 0
                                                                    ? 'text-zinc-900 font-medium'
                                                                    : 'text-zinc-500'
                                                            }
                                                        >
                                                            −{NUMBER_FORMAT.format(salidas)}
                                                        </span>
                                                    </div>
                                                    <span className="text-[11px] text-zinc-600">
                                                        Neto {balance >= 0 ? `+${balance}` : balance}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 7. Valorización (Bold for money, share subline) */}
                                            <td className="py-3 px-4 align-middle text-right tabular-nums whitespace-nowrap">
                                                <div className="flex flex-col items-end">
                                                    <span
                                                        className={cn(
                                                            'text-sm font-semibold',
                                                            valorizacion === 0
                                                                ? 'text-zinc-500 font-normal'
                                                                : 'text-zinc-950'
                                                        )}
                                                    >
                                                        {formatPrice(valorizacion)}
                                                    </span>
                                                    <span className="text-[11px] text-zinc-600">
                                                        {valorPct.toFixed(1)}%
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 8. Acciones */}
                                            <td className="py-3 px-4 align-middle text-right whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => handleInspect(item)}
                                                    title="Ver historial de movimientos Kardex"
                                                    className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs transition-colors cursor-pointer"
                                                >
                                                    <EyeIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                    <span>Movimientos</span>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>

                        {/* Arithmetic reconciliation footer */}
                        {paginatedItems.length > 0 && (
                            <tfoot className="border-t border-zinc-200 bg-zinc-50 text-xs">
                                <tr>
                                    <td colSpan={6} className="py-3 px-4 text-zinc-600 tabular-nums">
                                        Subtotal en página ({paginatedItems.length}{' '}
                                        {paginatedItems.length === 1 ? 'producto' : 'productos'})
                                        {filteredAndSortedItems.length > paginatedItems.length && (
                                            <span className="ml-2">
                                                · Total en vista ({filteredAndSortedItems.length}):{' '}
                                                <strong className="text-zinc-950 font-medium">
                                                    {formatPrice(metrics.totalValuation)}
                                                </strong>
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                        {formatPrice(pageSubtotal)}
                                    </td>
                                    <td className="py-3 px-4" />
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>

                {/* Pagination Footer */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-zinc-50 border-t border-zinc-200 text-xs text-zinc-600">
                    <div className="flex items-center gap-2.5 tabular-nums">
                        <span>
                            Mostrando{' '}
                            <strong className="text-zinc-950 font-medium">
                                {filteredAndSortedItems.length === 0
                                    ? '0'
                                    : `${(page - 1) * rowsPerPage + 1}–${Math.min(
                                          page * rowsPerPage,
                                          filteredAndSortedItems.length
                                      )}`}
                            </strong>{' '}
                            de{' '}
                            <strong className="text-zinc-950 font-medium">
                                {filteredAndSortedItems.length}
                            </strong>{' '}
                            {filteredAndSortedItems.length === 1 ? 'producto' : 'productos'}
                        </span>

                        <label className="hidden sm:inline-flex items-center gap-1.5">
                            <span>Filas:</span>
                            <select
                                aria-label="Filas por página"
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="h-7 bg-white border border-zinc-300 rounded px-2 text-zinc-900 text-xs focus:outline-hidden focus:border-zinc-900 cursor-pointer"
                            >
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                        </label>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={page === 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                aria-label="Página anterior"
                            >
                                <ChevronLeftIcon className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Anterior</span>
                            </button>

                            <div className="flex items-center gap-1 px-2 text-xs tabular-nums text-zinc-700">
                                <span className="font-medium text-zinc-950">{page}</span>
                                <span className="text-zinc-400">/</span>
                                <span>{totalPages}</span>
                            </div>

                            <button
                                type="button"
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                aria-label="Página siguiente"
                            >
                                <span className="hidden sm:inline">Siguiente</span>
                                <ChevronRightIcon className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* 5. Product Kardex Inspection Dialog */}
            <Dialog
                open={isOpen}
                onClose={() => setIsOpen(false)}
                className="relative z-50"
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-zinc-950/40 transition-opacity data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out"
                />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel
                        transition
                        className="w-full max-w-2xl transform overflow-hidden rounded-lg bg-white border border-zinc-200 p-5 sm:p-6 text-left align-middle shadow-lg transition-[opacity,transform] data-closed:scale-95 data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out" // taste-skill-ignore
                    >
                        {selectedProduct &&
                            (() => {
                                const stock = Number(selectedProduct.stock || 0);
                                const precioCompra = Number(selectedProduct.precioCompra || 0);
                                const valorTotal = stock * precioCompra;
                                const isOutOfStock = stock === 0;
                                const isLowStock = stock > 0 && stock <= 10;
                                const kardexHistory = [...(selectedProduct.kardex || [])].sort(
                                    (a, b) => {
                                        const tA = a.createdAt
                                            ? new Date(a.createdAt).getTime()
                                            : 0;
                                        const tB = b.createdAt
                                            ? new Date(b.createdAt).getTime()
                                            : 0;
                                        return tB - tA;
                                    }
                                );

                                return (
                                    <div className="space-y-5">
                                        {/* Dialog Header */}
                                        <div className="flex items-start justify-between gap-3 pb-4 border-b border-zinc-200">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="size-11 rounded-md overflow-hidden bg-zinc-50 border border-zinc-200 flex items-center justify-center shrink-0">
                                                    {selectedProduct.imagen ? (
                                                        <img
                                                            src={selectedProduct.imagen}
                                                            alt={selectedProduct.nombre}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <ArchiveBoxIcon className="w-5 h-5 text-zinc-500 stroke-1" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                                                        {isOutOfStock ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#ffedea] text-[#831c1e] border border-rose-200">
                                                                <span className="size-1.5 rounded-full bg-[#c4242a]" />
                                                                <span>Agotado</span>
                                                            </span>
                                                        ) : isLowStock ? (
                                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#fffbeb] text-[#92400e] border border-[#fde68a]">
                                                                <span className="size-1.5 rounded-full bg-amber-600" />
                                                                <span>Bajo stock</span>
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
                                                                <span className="size-1.5 rounded-full bg-zinc-500" />
                                                                <span>Stock normal</span>
                                                            </span>
                                                        )}
                                                        <span className="text-zinc-600 text-[11px] tabular-nums">
                                                            ID #{selectedProduct.id.slice(0, 8)}
                                                        </span>
                                                    </div>
                                                    <DialogTitle
                                                        as="h2"
                                                        className="text-lg font-semibold text-zinc-950 tracking-tight truncate"
                                                    >
                                                        {selectedProduct.nombre}
                                                    </DialogTitle>
                                                    <p className="text-xs text-zinc-600 mt-0.5">
                                                        {selectedProduct.categoria?.nombre ||
                                                            selectedProduct.lugarVenta?.nombre ||
                                                            'General'}{' '}
                                                        · Historial de movimientos Kardex
                                                    </p>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setIsOpen(false)}
                                                className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer shrink-0"
                                                aria-label="Cerrar historial Kardex"
                                            >
                                                <XMarkIcon className="w-5 h-5" />
                                            </button>
                                        </div>

                                        {/* 3 Hairline Summary Metrics Strip */}
                                        <div className="grid grid-cols-3 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200 text-xs">
                                            <div className="bg-white p-3.5 flex flex-col justify-between gap-1">
                                                <span className="text-zinc-600">Costo unitario</span>
                                                <span className="text-base sm:text-lg font-semibold text-zinc-950 tabular-nums">
                                                    {formatPrice(precioCompra)}
                                                </span>
                                                <span className="text-[11px] text-zinc-600">
                                                    Precio de adquisición
                                                </span>
                                            </div>

                                            <div className="bg-white p-3.5 flex flex-col justify-between gap-1">
                                                <span className="text-zinc-600">Stock actual</span>
                                                <span className="text-base sm:text-lg font-semibold text-zinc-950 tabular-nums">
                                                    {NUMBER_FORMAT.format(stock)}
                                                </span>
                                                <span className="text-[11px] text-zinc-600">
                                                    Unidades en almacén
                                                </span>
                                            </div>

                                            <div className="bg-white p-3.5 flex flex-col justify-between gap-1">
                                                <span className="text-zinc-600">Valor total</span>
                                                <span className="text-base sm:text-lg font-semibold text-zinc-950 tabular-nums">
                                                    {formatPrice(valorTotal)}
                                                </span>
                                                <span className="text-[11px] text-zinc-600">
                                                    Capital valorizado
                                                </span>
                                            </div>
                                        </div>

                                        {/* Transaction History Table */}
                                        <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden text-xs">
                                            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-zinc-200 bg-zinc-50 font-medium text-zinc-900">
                                                <div className="flex items-center gap-1.5">
                                                    <ClockIcon className="w-4 h-4 text-zinc-500" />
                                                    <span className="tabular-nums">
                                                        Registro de entradas y salidas ({kardexHistory.length})
                                                    </span>
                                                </div>
                                            </div>

                                            {kardexHistory.length === 0 ? (
                                                <div className="py-10 px-4 text-center space-y-1">
                                                    <p className="text-xs font-medium text-zinc-900">
                                                        Sin movimientos Kardex registrados
                                                    </p>
                                                    <p className="text-xs text-zinc-600">
                                                        Este producto aún no presenta entradas por compra ni salidas por consumo.
                                                    </p>
                                                </div>
                                            ) : (
                                                <div className="max-h-72 overflow-y-auto">
                                                    <table className="w-full text-left text-xs border-collapse">
                                                        <thead>
                                                            <tr className="border-b border-zinc-200 text-zinc-600">
                                                                <th className="py-2.5 px-3 font-medium">
                                                                    Fecha y hora
                                                                </th>
                                                                <th className="py-2.5 px-3 font-medium">
                                                                    Tipo
                                                                </th>
                                                                <th className="py-2.5 px-3 font-medium text-right">
                                                                    Cantidad
                                                                </th>
                                                                <th className="py-2.5 px-3 font-medium text-right">
                                                                    Balance
                                                                </th>
                                                                <th className="py-2.5 px-3 font-medium text-right">
                                                                    Costo / Precio
                                                                </th>
                                                                <th className="py-2.5 px-3 font-medium">
                                                                    Referencia
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody className="divide-y divide-zinc-100">
                                                            {kardexHistory.map((mov) => {
                                                                const isEntry = mov.type === 'IN';
                                                                return (
                                                                    <tr
                                                                        key={mov.id}
                                                                        className="hover:bg-zinc-50 transition-colors"
                                                                    >
                                                                        <td className="py-2.5 px-3 text-zinc-700 text-[11px] tabular-nums whitespace-nowrap">
                                                                            {formatDate(mov.createdAt)}
                                                                        </td>
                                                                        <td className="py-2.5 px-3 whitespace-nowrap">
                                                                            <span
                                                                                className={cn(
                                                                                    'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium border',
                                                                                    isEntry
                                                                                        ? 'bg-[#dcfae5] text-[#04250e] border-emerald-200'
                                                                                        : 'bg-[#ffedea] text-[#831c1e] border-rose-200'
                                                                                )}
                                                                            >
                                                                                {isEntry ? (
                                                                                    <>
                                                                                        <ArrowTrendingUpIcon className="w-3 h-3 text-[#247b50]" />
                                                                                        <span>Entrada</span>
                                                                                    </>
                                                                                ) : (
                                                                                    <>
                                                                                        <ArrowTrendingDownIcon className="w-3 h-3 text-[#c4242a]" />
                                                                                        <span>Salida</span>
                                                                                    </>
                                                                                )}
                                                                            </span>
                                                                        </td>
                                                                        <td
                                                                            className={cn(
                                                                                'py-2.5 px-3 text-right tabular-nums font-medium whitespace-nowrap',
                                                                                isEntry
                                                                                    ? 'text-[#247b50]'
                                                                                    : 'text-zinc-950'
                                                                            )}
                                                                        >
                                                                            {isEntry
                                                                                ? `+${mov.quantity}`
                                                                                : `−${mov.quantity}`}
                                                                        </td>
                                                                        <td className="py-2.5 px-3 text-right text-zinc-700 tabular-nums whitespace-nowrap">
                                                                            {mov.valance}
                                                                        </td>
                                                                        <td className="py-2.5 px-3 text-right text-zinc-900 tabular-nums whitespace-nowrap">
                                                                            {formatPrice(
                                                                                Number(mov.precio || 0)
                                                                            )}
                                                                        </td>
                                                                        <td className="py-2.5 px-3 text-zinc-600 text-[11px] truncate max-w-[150px]">
                                                                            {mov.reference || '—'}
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
                                        <div className="flex justify-end pt-3 border-t border-zinc-200">
                                            <button
                                                type="button"
                                                onClick={() => setIsOpen(false)}
                                                className="h-9 px-4 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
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

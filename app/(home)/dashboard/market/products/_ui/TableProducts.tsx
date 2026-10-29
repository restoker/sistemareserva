'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { cn } from '@heroui/react';
import {
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import {
    PlusIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
    FunnelIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ArrowPathIcon,
    ListBulletIcon,
    Squares2X2Icon,
    PencilSquareIcon,
    TrashIcon,
    BuildingStorefrontIcon,
    CheckCircleIcon,
    ClipboardDocumentCheckIcon,
    DocumentDuplicateIcon,
    TagIcon,
} from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';
import { Producto } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import { productoStore } from '@/store/productoStore';
import ModalDeleteProduct from './ModalDeleteProducto';

interface TableProductsProps {
    products: Producto[];
}

type StatusFilter = 'all' | 'active' | 'inactive';
type StockFilter = 'all' | 'in-stock' | 'low-stock' | 'out-of-stock';
type SortOption =
    | 'nombre-asc'
    | 'nombre-desc'
    | 'precio-desc'
    | 'precio-asc'
    | 'stock-desc'
    | 'stock-asc'
    | 'estado-asc';

export default function TableProducts({ products = [] }: TableProductsProps) {
    const router = useRouter();
    const { handleProductId, handleOpen } = productoStore();

    // Filtering, sorting and pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLugar, setSelectedLugar] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [stockFilter, setStockFilter] = useState<StockFilter>('all');
    const [sortOption, setSortOption] = useState<SortOption>('nombre-asc');
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Extract available locations
    const locationOptions = useMemo(() => {
        const locations = new Set<string>();
        products.forEach((p) => {
            if (p.lugarVenta?.nombre) {
                locations.add(p.lugarVenta.nombre);
            }
        });
        return Array.from(locations).sort();
    }, [products]);

    // Operational Metrics calculation
    const stats = useMemo(() => {
        const totalProducts = products.length;
        let totalValuation = 0;
        let lowStockCount = 0;
        let outOfStockCount = 0;
        let activeCount = 0;

        products.forEach((p) => {
            const stock = p.stock || 0;
            const price = p.precioTurista || p.precioVenta || 0;
            totalValuation += price * stock;

            if (stock <= 0) outOfStockCount += 1;
            else if (stock <= 5) lowStockCount += 1;

            if (p.activo) activeCount += 1;
        });

        const locationsCount = locationOptions.length;

        return {
            totalProducts,
            totalValuation,
            lowStockCount,
            outOfStockCount,
            activeCount,
            locationsCount,
        };
    }, [products, locationOptions]);

    // Filtering and sorting logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...products];

        // Search filter (name, id/sku, location, category)
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((p) => {
                const nombre = (p.nombre || '').toLowerCase();
                const id = (p.id || '').toLowerCase();
                const lugar = (p.lugarVenta?.nombre || '').toLowerCase();
                const categoria = (p.categoria?.nombre || '').toLowerCase();
                return nombre.includes(q) || id.includes(q) || lugar.includes(q) || categoria.includes(q);
            });
        }

        // Location filter
        if (selectedLugar !== 'all') {
            result = result.filter((p) => p.lugarVenta?.nombre === selectedLugar);
        }

        // Status filter
        if (statusFilter === 'active') {
            result = result.filter((p) => Boolean(p.activo));
        } else if (statusFilter === 'inactive') {
            result = result.filter((p) => !Boolean(p.activo));
        }

        // Stock filter
        if (stockFilter === 'out-of-stock') {
            result = result.filter((p) => (p.stock || 0) <= 0);
        } else if (stockFilter === 'low-stock') {
            const s = (p: Producto) => p.stock || 0;
            result = result.filter((p) => s(p) > 0 && s(p) <= 5);
        } else if (stockFilter === 'in-stock') {
            result = result.filter((p) => (p.stock || 0) > 5);
        }

        // Sorting
        result.sort((a, b) => {
            if (sortOption === 'nombre-asc') {
                return a.nombre.localeCompare(b.nombre);
            }
            if (sortOption === 'nombre-desc') {
                return b.nombre.localeCompare(a.nombre);
            }
            if (sortOption === 'precio-desc') {
                const pA = a.precioTurista || a.precioVenta || 0;
                const pB = b.precioTurista || b.precioVenta || 0;
                return pB - pA;
            }
            if (sortOption === 'precio-asc') {
                const pA = a.precioTurista || a.precioVenta || 0;
                const pB = b.precioTurista || b.precioVenta || 0;
                return pA - pB;
            }
            if (sortOption === 'stock-desc') {
                return (b.stock || 0) - (a.stock || 0);
            }
            if (sortOption === 'stock-asc') {
                return (a.stock || 0) - (b.stock || 0);
            }
            if (sortOption === 'estado-asc') {
                return (b.activo ? 1 : 0) - (a.activo ? 1 : 0);
            }
            return 0;
        });

        return result;
    }, [products, searchQuery, selectedLugar, statusFilter, stockFilter, sortOption]);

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

    // Handlers
    const handleEditProduct = useCallback((id: string) => {
        router.push(`/dashboard/market/products/new?id=${id}`);
    }, [router]);

    const handleDeleteProduct = useCallback((id: string) => {
        handleProductId(id);
        handleOpen(true);
    }, [handleProductId, handleOpen]);

    const handleCopyId = useCallback((id: string) => {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    }, []);

    const hasActiveFilters =
        searchQuery !== '' ||
        selectedLugar !== 'all' ||
        statusFilter !== 'all' ||
        stockFilter !== 'all' ||
        sortOption !== 'nombre-asc';

    return (
        <div className="w-full space-y-6 pb-12 font-sans">
            {/* Modal Dialog */}
            <ModalDeleteProduct />

            {/* 1. Header: Page Title and Scope */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Catálogo de Productos
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        Control de inventario, márgenes de comercialización, niveles de stock y distribución por punto de venta.
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedLugar('all');
                                setStatusFilter('all');
                                setStockFilter('all');
                                setSortOption('nombre-asc');
                                setPage(1);
                            }}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                            <span>Restablecer</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/market/products/new')}
                        className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-stone-100 hover:bg-white text-stone-900 text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                    >
                        <PlusIcon className="w-4 h-4 stroke-[2.5]" />
                        <span>Nuevo producto</span>
                    </button>
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Total Productos */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Total en catálogo
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {stats.totalProducts}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.activeCount}</span> activos para comercialización
                        </p>
                    </div>
                </div>

                {/* Metric 2: Valorización Total */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Valorización de inventario
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-stone-100 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.totalValuation)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            estimado total a precio de venta
                        </p>
                    </div>
                </div>

                {/* Metric 3: Alertas de Stock */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Stock crítico (≤ 5)
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className={cn(
                            'text-2xl sm:text-3xl font-bold tracking-tight tabular-nums font-mono',
                            stats.lowStockCount + stats.outOfStockCount > 0 ? 'text-amber-400' : 'text-stone-300'
                        )}>
                            {stats.lowStockCount + stats.outOfStockCount}
                        </span>
                        {stats.outOfStockCount > 0 && (
                            <span className="text-xs text-rose-400 font-medium">
                                ({stats.outOfStockCount} agotados)
                            </span>
                        )}
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            ítems que requieren reposición inmediata
                        </p>
                    </div>
                </div>

                {/* Metric 4: Puntos de Venta */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Puntos de venta
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-stone-100 tracking-tight tabular-nums font-mono">
                            {stats.locationsCount}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            ubicaciones comerciales activas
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
                        placeholder="Buscar por nombre, SKU, ubicación o categoría..."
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
                    {/* Location Filter Menu */}
                    {locationOptions.length > 0 && (
                        <Menu as="div" className="relative inline-block text-left">
                            <MenuButton
                                className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                                aria-label="Filtrar por ubicación"
                            >
                                <BuildingStorefrontIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                <span>
                                    {selectedLugar === 'all' ? 'Todas las ubicaciones' : selectedLugar}
                                </span>
                                <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            </MenuButton>

                            <MenuItems className="absolute right-0 z-30 mt-1 w-52 max-h-60 overflow-y-auto origin-top-right rounded-xl border border-stone-800 bg-stone-900 py-1.5 shadow-2xl focus:outline-hidden text-xs">
                                <MenuItem>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedLugar('all');
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left px-3.5 py-2 transition-colors cursor-pointer flex items-center justify-between',
                                                focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300',
                                                selectedLugar === 'all' && 'font-semibold text-emerald-400'
                                            )}
                                        >
                                            <span>Todas las ubicaciones</span>
                                            {selectedLugar === 'all' && <CheckCircleIcon className="w-4 h-4" />}
                                        </button>
                                    )}
                                </MenuItem>
                                {locationOptions.map((loc) => (
                                    <MenuItem key={loc}>
                                        {({ focus }) => (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedLugar(loc);
                                                    setPage(1);
                                                }}
                                                className={cn(
                                                    'w-full text-left px-3.5 py-2 transition-colors cursor-pointer flex items-center justify-between',
                                                    focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300',
                                                    selectedLugar === loc && 'font-semibold text-emerald-400'
                                                )}
                                            >
                                                <span className="truncate">{loc}</span>
                                                {selectedLugar === loc && <CheckCircleIcon className="w-4 h-4" />}
                                            </button>
                                        )}
                                    </MenuItem>
                                ))}
                            </MenuItems>
                        </Menu>
                    )}

                    {/* Stock Status Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por nivel de stock"
                        >
                            <FunnelIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>
                                {stockFilter === 'all'
                                    ? 'Todo el stock'
                                    : stockFilter === 'in-stock'
                                        ? 'En stock (> 5)'
                                        : stockFilter === 'low-stock'
                                            ? 'Stock bajo (1-5)'
                                            : 'Agotados'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems className="absolute right-0 z-30 mt-1 w-44 origin-top-right rounded-xl border border-stone-800 bg-stone-900 py-1.5 shadow-2xl focus:outline-hidden text-xs">
                            {[
                                { key: 'all', label: 'Todo el stock' },
                                { key: 'in-stock', label: 'En stock (> 5)' },
                                { key: 'low-stock', label: 'Stock bajo (1-5)' },
                                { key: 'out-of-stock', label: 'Agotados (0)' },
                            ].map((opt) => (
                                <MenuItem key={opt.key}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStockFilter(opt.key as StockFilter);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left px-3.5 py-2 transition-colors cursor-pointer flex items-center justify-between',
                                                focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300',
                                                stockFilter === opt.key && 'font-semibold text-emerald-400'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {stockFilter === opt.key && <CheckCircleIcon className="w-4 h-4" />}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Status Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por estado activo"
                        >
                            <span>
                                {statusFilter === 'all'
                                    ? 'Todos los estados'
                                    : statusFilter === 'active'
                                        ? 'Solo activos'
                                        : 'Solo inactivos'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems className="absolute right-0 z-30 mt-1 w-44 origin-top-right rounded-xl border border-stone-800 bg-stone-900 py-1.5 shadow-2xl focus:outline-hidden text-xs">
                            {[
                                { key: 'all', label: 'Todos los estados' },
                                { key: 'active', label: 'Solo activos' },
                                { key: 'inactive', label: 'Solo inactivos' },
                            ].map((opt) => (
                                <MenuItem key={opt.key}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStatusFilter(opt.key as StatusFilter);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left px-3.5 py-2 transition-colors cursor-pointer flex items-center justify-between',
                                                focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300',
                                                statusFilter === opt.key && 'font-semibold text-emerald-400'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {statusFilter === opt.key && <CheckCircleIcon className="w-4 h-4" />}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Sort Order Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Ordenar productos"
                        >
                            <span>
                                {sortOption === 'nombre-asc'
                                    ? 'Nombre (A - Z)'
                                    : sortOption === 'nombre-desc'
                                        ? 'Nombre (Z - A)'
                                        : sortOption === 'precio-desc'
                                            ? 'Mayor precio'
                                            : sortOption === 'precio-asc'
                                                ? 'Menor precio'
                                                : sortOption === 'stock-desc'
                                                    ? 'Mayor stock'
                                                    : sortOption === 'stock-asc'
                                                        ? 'Menor stock'
                                                        : 'Activos primero'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems className="absolute right-0 z-30 mt-1 w-48 origin-top-right rounded-xl border border-stone-800 bg-stone-900 py-1.5 shadow-2xl focus:outline-hidden text-xs">
                            {[
                                { key: 'nombre-asc', label: 'Nombre (A - Z)' },
                                { key: 'nombre-desc', label: 'Nombre (Z - A)' },
                                { key: 'precio-desc', label: 'Mayor precio venta' },
                                { key: 'precio-asc', label: 'Menor precio venta' },
                                { key: 'stock-desc', label: 'Mayor stock' },
                                { key: 'stock-asc', label: 'Menor stock' },
                                { key: 'estado-asc', label: 'Activos primero' },
                            ].map((opt) => (
                                <MenuItem key={opt.key}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => setSortOption(opt.key as SortOption)}
                                            className={cn(
                                                'w-full text-left px-3.5 py-2 transition-colors cursor-pointer flex items-center justify-between',
                                                focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300',
                                                sortOption === opt.key && 'font-semibold text-emerald-400'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {sortOption === opt.key && <CheckCircleIcon className="w-4 h-4" />}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* View Switcher (Table vs Grid) */}
                    <div className="flex items-center border border-stone-800 bg-stone-900 rounded-lg p-0.5">
                        <button
                            type="button"
                            onClick={() => setViewMode('table')}
                            title="Vista en tabla"
                            className={cn(
                                'p-1.5 rounded-md transition-colors cursor-pointer',
                                viewMode === 'table'
                                    ? 'bg-stone-800 text-stone-100'
                                    : 'text-stone-400 hover:text-stone-200'
                            )}
                        >
                            <ListBulletIcon className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            title="Vista en cuadrícula"
                            className={cn(
                                'p-1.5 rounded-md transition-colors cursor-pointer',
                                viewMode === 'grid'
                                    ? 'bg-stone-800 text-stone-100'
                                    : 'text-stone-400 hover:text-stone-200'
                            )}
                        >
                            <Squares2X2Icon className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Count tag */}
                    <div className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900/60 text-stone-400 text-xs font-medium inline-flex items-center tabular-nums">
                        {filteredAndSortedItems.length} {filteredAndSortedItems.length === 1 ? 'producto' : 'productos'}
                    </div>
                </div>
            </div>

            {/* 4. Main Operational Data View (Table vs Cards) */}
            {viewMode === 'table' ? (
                <div className="rounded-xl border border-stone-800 bg-stone-900/60 overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-stone-800 bg-stone-950/90 text-stone-400 text-[11px] font-semibold uppercase tracking-wider">
                                    <th className="py-3 px-4">Producto</th>
                                    <th className="py-3 px-4">Ubicación</th>
                                    <th className="py-3 px-4">Precios / Margen</th>
                                    <th className="py-3 px-4">Stock</th>
                                    <th className="py-3 px-4">Estado</th>
                                    <th className="py-3 px-4 text-right">Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-stone-800/60">
                                {paginatedItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-16 text-center text-stone-400 space-y-2">
                                            <TagIcon className="w-9 h-9 mx-auto text-stone-600 stroke-1" />
                                            <p className="text-sm font-semibold text-stone-200">
                                                No se encontraron productos
                                            </p>
                                            <p className="text-xs text-stone-500 max-w-sm mx-auto">
                                                {searchQuery || selectedLugar !== 'all' || stockFilter !== 'all' || statusFilter !== 'all'
                                                    ? 'No hay resultados que coincidan con los filtros aplicados.'
                                                    : 'No hay productos registrados en el catálogo aún.'}
                                            </p>
                                            {hasActiveFilters && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSearchQuery('');
                                                        setSelectedLugar('all');
                                                        setStatusFilter('all');
                                                        setStockFilter('all');
                                                        setSortOption('nombre-asc');
                                                    }}
                                                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-stone-300 hover:text-white border border-stone-800 bg-stone-900 rounded-lg transition-colors cursor-pointer"
                                                >
                                                    <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                                                    <span>Restablecer filtros</span>
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedItems.map((prod) => {
                                        const stock = prod.stock || 0;
                                        const isOutOfStock = stock <= 0;
                                        const isLowStock = stock > 0 && stock <= 5;
                                        const precioVenta = prod.precioTurista || prod.precioVenta || 0;
                                        const precioCompra = prod.precioCompra || 0;
                                        const margin =
                                            precioCompra > 0
                                                ? Math.round(((precioVenta - precioCompra) / precioCompra) * 100)
                                                : 0;
                                        const shortId = prod.id.length > 8 ? prod.id.slice(-6).toUpperCase() : prod.id;

                                        return (
                                            <tr key={prod.id} className="hover:bg-stone-800/30 transition-colors">
                                                {/* 1. Producto (Avatar, Name, SKU) */}
                                                <td className="py-3.5 px-4 align-middle">
                                                    <div className="flex items-center gap-3">
                                                        {prod.imagen ? (
                                                            <img
                                                                src={prod.imagen}
                                                                alt={prod.nombre}
                                                                className="h-10 w-10 rounded-lg object-cover border border-stone-800 bg-stone-950 shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stone-800 border border-stone-700/60 text-stone-200 font-semibold text-sm">
                                                                {prod.nombre.charAt(0).toUpperCase()}
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <span className="block font-semibold text-stone-100 text-sm truncate max-w-xs">
                                                                {prod.nombre}
                                                            </span>
                                                            <div className="flex items-center gap-2 text-[11px] text-stone-500 font-mono mt-0.5">
                                                                <span>SKU-{shortId}</span>
                                                                {prod.categoria?.nombre && (
                                                                    <>
                                                                        <span>•</span>
                                                                        <span className="text-stone-400 font-sans">
                                                                            {prod.categoria.nombre}
                                                                        </span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* 2. Ubicación */}
                                                <td className="py-3.5 px-4 align-middle">
                                                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-stone-900 border border-stone-800 text-stone-300">
                                                        <BuildingStorefrontIcon className="w-3.5 h-3.5 text-stone-500" />
                                                        <span>{prod.lugarVenta?.nombre || 'General'}</span>
                                                    </div>
                                                </td>

                                                {/* 3. Precios y margen */}
                                                <td className="py-3.5 px-4 align-middle">
                                                    <div className="flex flex-col gap-0.5 font-mono">
                                                        <div className="flex items-baseline gap-2">
                                                            <span className="text-sm font-bold text-stone-100 tabular-nums">
                                                                {formatPrice(precioVenta)}
                                                            </span>
                                                            {margin > 0 && (
                                                                <span className="text-[10px] text-emerald-400 font-medium">
                                                                    +{margin}%
                                                                </span>
                                                            )}
                                                        </div>
                                                        <span className="text-[11px] text-stone-500 tabular-nums">
                                                            Costo: {formatPrice(precioCompra)}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* 4. Stock disponible */}
                                                <td className="py-3.5 px-4 align-middle">
                                                    <span
                                                        className={cn(
                                                            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border tabular-nums font-mono',
                                                            isOutOfStock
                                                                ? 'bg-rose-950/40 text-rose-300 border-rose-800/50'
                                                                : isLowStock
                                                                    ? 'bg-amber-950/40 text-amber-300 border-amber-800/50'
                                                                    : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/50'
                                                        )}
                                                    >
                                                        <span
                                                            className={cn(
                                                                'w-1.5 h-1.5 rounded-full',
                                                                isOutOfStock
                                                                    ? 'bg-rose-500'
                                                                    : isLowStock
                                                                        ? 'bg-amber-500'
                                                                        : 'bg-emerald-500'
                                                            )}
                                                        />
                                                        {isOutOfStock ? 'Agotado' : `${stock} unids`}
                                                    </span>
                                                </td>

                                                {/* 5. Estado */}
                                                <td className="py-3.5 px-4 align-middle">
                                                    {prod.activo ? (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-900 border border-stone-800 text-stone-300">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                            Activo
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-900 border border-stone-800 text-stone-500">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-stone-600"></span>
                                                            Inactivo
                                                        </span>
                                                    )}
                                                </td>

                                                {/* 6. Acciones */}
                                                <td className="py-3.5 px-4 align-middle text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopyId(prod.id)}
                                                            title="Copiar ID del producto"
                                                            className="p-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                                                        >
                                                            {copiedId === prod.id ? (
                                                                <ClipboardDocumentCheckIcon className="w-4 h-4 text-emerald-400" />
                                                            ) : (
                                                                <DocumentDuplicateIcon className="w-4 h-4" />
                                                            )}
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleEditProduct(prod.id)}
                                                            title="Editar producto"
                                                            className="px-2.5 py-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                                        >
                                                            <PencilSquareIcon className="w-3.5 h-3.5 text-stone-400" />
                                                            <span>Editar</span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteProduct(prod.id)}
                                                            title="Eliminar producto"
                                                            className="p-1.5 rounded-lg border border-stone-800 hover:border-rose-900/50 bg-stone-900 hover:bg-rose-950/40 text-stone-400 hover:text-rose-300 transition-colors cursor-pointer"
                                                        >
                                                            <TrashIcon className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* Grid View Mode */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {paginatedItems.length === 0 ? (
                        <div className="col-span-full py-16 text-center text-stone-400 bg-stone-900/40 border border-stone-800 rounded-xl space-y-2">
                            <TagIcon className="w-9 h-9 mx-auto text-stone-600 stroke-1" />
                            <p className="text-sm font-semibold text-stone-200">
                                No se encontraron productos
                            </p>
                            <p className="text-xs text-stone-500 max-w-sm mx-auto">
                                Prueba ajustando los términos de búsqueda o filtros aplicados.
                            </p>
                        </div>
                    ) : (
                        paginatedItems.map((prod) => {
                            const stock = prod.stock || 0;
                            const isOutOfStock = stock <= 0;
                            const isLowStock = stock > 0 && stock <= 5;
                            const precioVenta = prod.precioTurista || prod.precioVenta || 0;
                            const precioCompra = prod.precioCompra || 0;
                            const margin =
                                precioCompra > 0
                                    ? Math.round(((precioVenta - precioCompra) / precioCompra) * 100)
                                    : 0;
                            const shortId = prod.id.length > 8 ? prod.id.slice(-6).toUpperCase() : prod.id;

                            return (
                                <div
                                    key={prod.id}
                                    className="bg-stone-900/80 border border-stone-800 hover:border-stone-700 rounded-xl p-5 transition-colors flex flex-col justify-between space-y-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            {prod.imagen ? (
                                                <img
                                                    src={prod.imagen}
                                                    alt={prod.nombre}
                                                    className="h-11 w-11 rounded-lg object-cover border border-stone-800 bg-stone-950 shrink-0"
                                                />
                                            ) : (
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-stone-800 border border-stone-700/60 text-stone-200 font-semibold text-base">
                                                    {prod.nombre.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <h3 className="font-semibold text-stone-100 text-sm truncate">
                                                    {prod.nombre}
                                                </h3>
                                                <span className="font-mono text-[11px] text-stone-500">
                                                    SKU-{shortId}
                                                </span>
                                            </div>
                                        </div>

                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border tabular-nums font-mono shrink-0',
                                                isOutOfStock
                                                    ? 'bg-rose-950/40 text-rose-300 border-rose-800/50'
                                                    : isLowStock
                                                        ? 'bg-amber-950/40 text-amber-300 border-amber-800/50'
                                                        : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/50'
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'w-1.5 h-1.5 rounded-full',
                                                    isOutOfStock
                                                        ? 'bg-rose-500'
                                                        : isLowStock
                                                            ? 'bg-amber-500'
                                                            : 'bg-emerald-500'
                                                )}
                                            />
                                            {isOutOfStock ? 'Agotado' : `${stock} unids`}
                                        </span>
                                    </div>

                                    {/* Sub-strip with Location and Financials */}
                                    <div className="rounded-lg border border-stone-800/80 bg-stone-950/50 p-3 flex flex-col gap-2 text-xs">
                                        <div className="flex items-center justify-between">
                                            <span className="text-stone-400">Punto de venta:</span>
                                            <span className="font-medium text-stone-200 truncate max-w-[140px]">
                                                {prod.lugarVenta?.nombre || 'General'}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-stone-800/60 pt-2 font-mono">
                                            <span className="text-stone-400 font-sans">Precio venta:</span>
                                            <div className="flex items-baseline gap-1.5">
                                                <span className="font-bold text-stone-100 text-sm tabular-nums">
                                                    {formatPrice(precioVenta)}
                                                </span>
                                                {margin > 0 && (
                                                    <span className="text-[10px] text-emerald-400">
                                                        (+{margin}%)
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="pt-2 border-t border-stone-800/60 flex items-center justify-between">
                                        <button
                                            type="button"
                                            onClick={() => handleCopyId(prod.id)}
                                            className="text-[11px] font-mono text-stone-500 hover:text-stone-300 transition-colors inline-flex items-center gap-1 cursor-pointer"
                                        >
                                            {copiedId === prod.id ? (
                                                <>
                                                    <ClipboardDocumentCheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                    <span className="text-emerald-400">Copiado</span>
                                                </>
                                            ) : (
                                                <>
                                                    <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                    <span>Copiar ID</span>
                                                </>
                                            )}
                                        </button>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => handleEditProduct(prod.id)}
                                                className="px-2.5 py-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                                            >
                                                <PencilSquareIcon className="w-3.5 h-3.5 text-stone-400" />
                                                <span>Editar</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteProduct(prod.id)}
                                                className="p-1.5 rounded-lg border border-stone-800 hover:border-rose-900/50 bg-stone-900 hover:bg-rose-950/40 text-stone-400 hover:text-rose-300 transition-colors cursor-pointer"
                                                title="Eliminar producto"
                                            >
                                                <TrashIcon className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            )}

            {/* 5. Pagination & Footer Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-400 pt-2 border-t border-stone-800/60">
                <div className="flex items-center gap-2">
                    <span>Filas por página:</span>
                    <select
                        value={rowsPerPage}
                        onChange={(e) => {
                            setRowsPerPage(Number(e.target.value));
                            setPage(1);
                        }}
                        className="h-8 bg-stone-900 border border-stone-800 rounded-md px-2 text-stone-200 text-xs focus:outline-hidden cursor-pointer"
                    >
                        <option value={8}>8</option>
                        <option value={12}>12</option>
                        <option value={24}>24</option>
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
                            className="p-1.5 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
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
                            className="p-1.5 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            aria-label="Página siguiente"
                        >
                            <ChevronRightIcon className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

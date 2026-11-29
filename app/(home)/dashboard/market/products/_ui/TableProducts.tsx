'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Link from 'next/link';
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
    ChevronDownIcon,
    ChevronUpIcon,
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

const NUMBER_FORMAT = new Intl.NumberFormat('es-PE');

const STATUS_LABELS: Record<StatusFilter, string> = {
    all: 'Todos los estados',
    active: 'Solo activos',
    inactive: 'Solo inactivos',
};

const SORT_LABELS: Record<SortOption, string> = {
    'nombre-asc': 'Nombre (A – Z)',
    'nombre-desc': 'Nombre (Z – A)',
    'precio-desc': 'Mayor precio venta',
    'precio-asc': 'Menor precio venta',
    'stock-desc': 'Mayor stock',
    'stock-asc': 'Menor stock',
    'estado-asc': 'Activos primero',
};

export default function TableProducts({ products = [] }: TableProductsProps) {
    const router = useRouter();
    const { handleProductId, handleOpen } = productoStore();

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedLugar, setSelectedLugar] = useState<string>('all');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [stockFilter, setStockFilter] = useState<StockFilter>('all');
    const [sortOption, setSortOption] = useState<SortOption>('nombre-asc');
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
    const [rowsPerPage, setRowsPerPage] = useState(12);
    const [page, setPage] = useState(1);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Extract available locations
    const locationOptions = useMemo(() => {
        const locations = new Set<string>();
        for (const p of products) {
            if (p.lugarVenta?.nombre) {
                locations.add(p.lugarVenta.nombre);
            }
        }
        return Array.from(locations).sort((a, b) => a.localeCompare(b, 'es'));
    }, [products]);

    // Base scope (search + location + active status) for live stock tab counts
    const stockScopedItems = useMemo(() => {
        let result = products;

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((p) => {
                const nombre = (p.nombre || '').toLowerCase();
                const id = (p.id || '').toLowerCase();
                const lugar = (p.lugarVenta?.nombre || '').toLowerCase();
                const categoria = (p.categoria?.nombre || '').toLowerCase();
                return (
                    nombre.includes(q) ||
                    id.includes(q) ||
                    lugar.includes(q) ||
                    categoria.includes(q)
                );
            });
        }

        if (selectedLugar !== 'all') {
            result = result.filter((p) => p.lugarVenta?.nombre === selectedLugar);
        }

        if (statusFilter === 'active') {
            result = result.filter((p) => Boolean(p.activo));
        } else if (statusFilter === 'inactive') {
            result = result.filter((p) => !Boolean(p.activo));
        }

        return result;
    }, [products, searchQuery, selectedLugar, statusFilter]);

    // Live counts for the stock underline tabs
    const stockTabCounts = useMemo(() => {
        let inStock = 0;
        let lowStock = 0;
        let outOfStock = 0;

        for (const p of stockScopedItems) {
            const stock = p.stock || 0;
            if (stock <= 0) outOfStock += 1;
            else if (stock <= 5) lowStock += 1;
            else inStock += 1;
        }

        return {
            all: stockScopedItems.length,
            'in-stock': inStock,
            'low-stock': lowStock,
            'out-of-stock': outOfStock,
        };
    }, [stockScopedItems]);

    // Filtered and sorted items
    const filteredAndSortedItems = useMemo(() => {
        let result = [...stockScopedItems];

        if (stockFilter === 'out-of-stock') {
            result = result.filter((p) => (p.stock || 0) <= 0);
        } else if (stockFilter === 'low-stock') {
            result = result.filter((p) => (p.stock || 0) > 0 && (p.stock || 0) <= 5);
        } else if (stockFilter === 'in-stock') {
            result = result.filter((p) => (p.stock || 0) > 5);
        }

        result.sort((a, b) => {
            if (sortOption === 'nombre-asc') {
                return a.nombre.localeCompare(b.nombre, 'es');
            }
            if (sortOption === 'nombre-desc') {
                return b.nombre.localeCompare(a.nombre, 'es');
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
    }, [stockScopedItems, stockFilter, sortOption]);

    // Operational KPIs reconciled from the current filtered view
    const stats = useMemo(() => {
        const totalProducts = filteredAndSortedItems.length;
        let totalValuation = 0;
        let totalUnits = 0;
        let lowStockCount = 0;
        let outOfStockCount = 0;
        let activeCount = 0;
        const activeLocations = new Set<string>();

        for (const p of filteredAndSortedItems) {
            const stock = p.stock || 0;
            const price = p.precioTurista || p.precioVenta || 0;
            totalValuation += price * stock;
            totalUnits += stock;

            if (stock <= 0) outOfStockCount += 1;
            else if (stock <= 5) lowStockCount += 1;

            if (p.activo) activeCount += 1;
            if (p.lugarVenta?.nombre) activeLocations.add(p.lugarVenta.nombre);
        }

        const activeShare =
            totalProducts > 0 ? Math.round((activeCount / totalProducts) * 100) : 0;

        return {
            totalProducts,
            totalValuation,
            totalUnits,
            lowStockCount,
            outOfStockCount,
            criticalCount: lowStockCount + outOfStockCount,
            activeCount,
            activeShare,
            locationsCount: activeLocations.size,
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

    const pageStockTotal = useMemo(() => {
        return paginatedItems.reduce((acc, p) => acc + (p.stock || 0), 0);
    }, [paginatedItems]);

    const pageValuationTotal = useMemo(() => {
        return paginatedItems.reduce(
            (acc, p) => acc + (p.precioTurista || p.precioVenta || 0) * (p.stock || 0),
            0
        );
    }, [paginatedItems]);

    // Handlers
    const handleEditProduct = useCallback(
        (id: string) => {
            router.push(`/dashboard/market/products/new?id=${id}`);
        },
        [router]
    );

    const handleDeleteProduct = useCallback(
        (id: string) => {
            handleProductId(id);
            handleOpen(true);
        },
        [handleProductId, handleOpen]
    );

    const handleCopyId = useCallback((id: string) => {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    }, []);

    const handleResetFilters = useCallback(() => {
        setSearchQuery('');
        setSelectedLugar('all');
        setStatusFilter('all');
        setStockFilter('all');
        setSortOption('nombre-asc');
        setPage(1);
    }, []);

    const toggleNameSort = useCallback(() => {
        setSortOption((prev) => (prev === 'nombre-asc' ? 'nombre-desc' : 'nombre-asc'));
        setPage(1);
    }, []);

    const togglePriceSort = useCallback(() => {
        setSortOption((prev) => (prev === 'precio-desc' ? 'precio-asc' : 'precio-desc'));
        setPage(1);
    }, []);

    const toggleStockSort = useCallback(() => {
        setSortOption((prev) => (prev === 'stock-desc' ? 'stock-asc' : 'stock-desc'));
        setPage(1);
    }, []);

    const hasActiveFilters =
        searchQuery.trim() !== '' ||
        selectedLugar !== 'all' ||
        statusFilter !== 'all' ||
        stockFilter !== 'all' ||
        sortOption !== 'nombre-asc';

    const stockTabs: { id: StockFilter; label: string; count: number }[] = [
        { id: 'all', label: 'Todos', count: stockTabCounts.all },
        { id: 'in-stock', label: 'En stock (> 5)', count: stockTabCounts['in-stock'] },
        { id: 'low-stock', label: 'Stock bajo (1–5)', count: stockTabCounts['low-stock'] },
        { id: 'out-of-stock', label: 'Agotados', count: stockTabCounts['out-of-stock'] },
    ];

    return (
        <div className="w-full space-y-5 pb-10 font-sans text-zinc-950">
            {/* Modal Dialog */}
            <ModalDeleteProduct />

            {/* 1. Header: Breadcrumb, Noun Title, Live Finding & Primary Action */}
            <header className="space-y-2 border-b border-zinc-200 pb-5">
                <nav
                    aria-label="Ruta de navegación"
                    className="flex items-center gap-1.5 text-xs text-zinc-600"
                >
                    <Link href="/dashboard/market" className="hover:text-zinc-950 transition-colors">
                        Market
                    </Link>
                    <span className="text-zinc-400" aria-hidden="true">
                        /
                    </span>
                    <span className="text-zinc-900 font-medium">Productos</span>
                </nav>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Catálogo de productos
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed tabular-nums">
                            {stats.totalProducts > 0 ? (
                                <>
                                    <span className="font-medium text-zinc-950">
                                        {NUMBER_FORMAT.format(stats.totalProducts)}
                                    </span>{' '}
                                    {stats.totalProducts === 1 ? 'producto' : 'productos'} valorizados
                                    en{' '}
                                    <span className="font-medium text-zinc-950">
                                        {formatPrice(stats.totalValuation)}
                                    </span>{' '}
                                    a precio de venta
                                    {stats.criticalCount > 0
                                        ? ` · ${stats.outOfStockCount} agotados y ${stats.lowStockCount} con stock bajo (≤ 5).`
                                        : ' · Todo el catálogo en nivel disponible.'}
                                </>
                            ) : (
                                'Sin productos coincidentes para los criterios seleccionados.'
                            )}
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                        <button
                            type="button"
                            onClick={() => router.push('/dashboard/market/products/new')}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                            <PlusIcon className="w-4 h-4 stroke-2" />
                            <span>Nuevo producto</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Divided Operational KPI Strip (Achromatic ledger: lead figure first, single data hue) */}
            <section
                aria-label="Resumen operativo del catálogo"
                className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200"
            >
                {/* Metric 1: Lead Answer Figure */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Valorización estimada
                    </span>
                    <div className="text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                        {formatPrice(stats.totalValuation)}
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        {NUMBER_FORMAT.format(stats.totalUnits)} unidades a precio de venta
                    </p>
                </div>

                {/* Metric 2: Catálogo Activo (Single data hue #1d5fbf) */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">Total en catálogo</span>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {NUMBER_FORMAT.format(stats.totalProducts)}
                        </span>
                        <span className="text-xs text-zinc-600">
                            {stats.totalProducts === 1 ? 'ítem' : 'ítems'}
                        </span>
                    </div>
                    <div className="space-y-1.5">
                        <div className="w-full h-1 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-[#1d5fbf] transition-[width] duration-200"
                                style={{ width: `${stats.activeShare}%` }}
                            />
                        </div>
                        <p className="text-xs text-zinc-600 tabular-nums">
                            <span className="font-medium text-zinc-900">{stats.activeCount}</span>{' '}
                            activos ({stats.activeShare}%)
                        </p>
                    </div>
                </div>

                {/* Metric 3: Alertas de Stock */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">Stock crítico (≤ 5)</span>
                    <div className="flex items-baseline gap-1.5">
                        <span
                            className={cn(
                                'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                stats.outOfStockCount > 0
                                    ? 'text-[#c4242a]'
                                    : stats.lowStockCount > 0
                                        ? 'text-amber-800'
                                        : 'text-zinc-950'
                            )}
                        >
                            {NUMBER_FORMAT.format(stats.criticalCount)}
                        </span>
                        <span className="text-xs text-zinc-600">
                            {stats.criticalCount === 1 ? 'producto' : 'productos'}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        {stats.outOfStockCount > 0
                            ? `${stats.outOfStockCount} agotados · ${stats.lowStockCount} con stock bajo`
                            : stats.lowStockCount > 0
                                ? `${stats.lowStockCount} requieren reposición`
                                : 'Sin alertas de reposición'}
                    </p>
                </div>

                {/* Metric 4: Puntos de Venta */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">Puntos de venta</span>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {NUMBER_FORMAT.format(stats.locationsCount)}
                        </span>
                        <span className="text-xs text-zinc-600">
                            {stats.locationsCount === 1 ? 'ubicación' : 'ubicaciones'}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600">
                        Ubicaciones comerciales en esta vista
                    </p>
                </div>
            </section>

            {/* 3. Underline State Tabs + Search & Secondary Filters Toolbar */}
            <div className="space-y-3">
                {/* Underline Tabs for Stock States */}
                <div
                    role="tablist"
                    aria-label="Filtrar por nivel de stock"
                    className="flex items-center gap-5 border-b border-zinc-200 overflow-x-auto"
                >
                    {stockTabs.map((tab) => {
                        const isActive = stockFilter === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => {
                                    setStockFilter(tab.id);
                                    setPage(1);
                                }}
                                className={cn(
                                    'relative pb-2.5 text-xs font-medium whitespace-nowrap inline-flex items-center gap-1.5 transition-colors cursor-pointer tabular-nums border-b-2 -mb-px',
                                    isActive
                                        ? 'border-zinc-950 text-zinc-950'
                                        : 'border-transparent text-zinc-600 hover:text-zinc-950'
                                )}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={cn(
                                        'text-[11px]',
                                        isActive ? 'text-zinc-900' : 'text-zinc-500'
                                    )}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Search & Filter Controls */}
                <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-2.5">
                    {/* Search Input */}
                    <div className="relative flex-1 min-w-[220px] max-w-md">
                        <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setPage(1);
                            }}
                            aria-label="Buscar producto por nombre, SKU, ubicación o categoría"
                            placeholder="Buscar por nombre, SKU, ubicación o categoría..."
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

                    {/* Right Cluster: Location, Status, Sort, Reset & View Switcher */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {/* Location Filter Menu */}
                        {locationOptions.length > 0 && (
                            <Menu as="div" className="relative inline-block text-left">
                                <MenuButton
                                    className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 font-medium text-xs rounded-md px-2.5 transition-colors inline-flex items-center gap-1.5 focus:outline-hidden cursor-pointer"
                                    aria-label="Filtrar por ubicación"
                                >
                                    <BuildingStorefrontIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                                    <span className="truncate max-w-[140px]">
                                        {selectedLugar === 'all'
                                            ? 'Todas las ubicaciones'
                                            : selectedLugar}
                                    </span>
                                    <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                                </MenuButton>

                                <MenuItems
                                    transition
                                    anchor={{ to: 'bottom end', gap: 4 }}
                                    className="z-50 w-52 max-h-60 overflow-y-auto rounded-lg border border-zinc-200 bg-white p-1 shadow-lg focus:outline-hidden text-xs transition-[opacity,transform] duration-100 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                                >
                                    <MenuItem>
                                        {({ focus }) => (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedLugar('all');
                                                    setPage(1);
                                                }}
                                                className={cn(
                                                    'w-full text-left px-2.5 py-1.5 rounded transition-colors cursor-pointer flex items-center justify-between',
                                                    focus
                                                        ? 'bg-zinc-100 text-zinc-950'
                                                        : 'text-zinc-700',
                                                    selectedLugar === 'all' &&
                                                        'font-semibold text-zinc-950'
                                                )}
                                            >
                                                <span>Todas las ubicaciones</span>
                                                {selectedLugar === 'all' && (
                                                    <CheckCircleIcon className="w-3.5 h-3.5 text-zinc-900 shrink-0" />
                                                )}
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
                                                        'w-full text-left px-2.5 py-1.5 rounded transition-colors cursor-pointer flex items-center justify-between gap-2',
                                                        focus
                                                            ? 'bg-zinc-100 text-zinc-950'
                                                            : 'text-zinc-700',
                                                        selectedLugar === loc &&
                                                            'font-semibold text-zinc-950'
                                                    )}
                                                >
                                                    <span className="truncate">{loc}</span>
                                                    {selectedLugar === loc && (
                                                        <CheckCircleIcon className="w-3.5 h-3.5 text-zinc-900 shrink-0" />
                                                    )}
                                                </button>
                                            )}
                                        </MenuItem>
                                    ))}
                                </MenuItems>
                            </Menu>
                        )}

                        {/* Active Status Filter Menu */}
                        <Menu as="div" className="relative inline-block text-left">
                            <MenuButton
                                className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 font-medium text-xs rounded-md px-2.5 transition-colors inline-flex items-center gap-1.5 focus:outline-hidden cursor-pointer"
                                aria-label="Filtrar por estado activo"
                            >
                                <span>{STATUS_LABELS[statusFilter]}</span>
                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            </MenuButton>

                            <MenuItems
                                transition
                                anchor={{ to: 'bottom end', gap: 4 }}
                                className="z-50 w-44 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg focus:outline-hidden text-xs transition-[opacity,transform] duration-100 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                            >
                                {(Object.keys(STATUS_LABELS) as StatusFilter[]).map((key) => (
                                    <MenuItem key={key}>
                                        {({ focus }) => (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setStatusFilter(key);
                                                    setPage(1);
                                                }}
                                                className={cn(
                                                    'w-full text-left px-2.5 py-1.5 rounded transition-colors cursor-pointer flex items-center justify-between',
                                                    focus
                                                        ? 'bg-zinc-100 text-zinc-950'
                                                        : 'text-zinc-700',
                                                    statusFilter === key &&
                                                        'font-semibold text-zinc-950'
                                                )}
                                            >
                                                <span>{STATUS_LABELS[key]}</span>
                                                {statusFilter === key && (
                                                    <CheckCircleIcon className="w-3.5 h-3.5 text-zinc-900 shrink-0" />
                                                )}
                                            </button>
                                        )}
                                    </MenuItem>
                                ))}
                            </MenuItems>
                        </Menu>

                        {/* Sort Order Menu */}
                        <Menu as="div" className="relative inline-block text-left">
                            <MenuButton
                                className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 font-medium text-xs rounded-md px-2.5 transition-colors inline-flex items-center gap-1.5 focus:outline-hidden cursor-pointer"
                                aria-label="Ordenar productos"
                            >
                                <span className="text-zinc-500 font-normal">Ordenar:</span>
                                <span>{SORT_LABELS[sortOption]}</span>
                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            </MenuButton>

                            <MenuItems
                                transition
                                anchor={{ to: 'bottom end', gap: 4 }}
                                className="z-50 w-48 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg focus:outline-hidden text-xs transition-[opacity,transform] duration-100 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                            >
                                {(Object.keys(SORT_LABELS) as SortOption[]).map((key) => (
                                    <MenuItem key={key}>
                                        {({ focus }) => (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSortOption(key);
                                                    setPage(1);
                                                }}
                                                className={cn(
                                                    'w-full text-left px-2.5 py-1.5 rounded transition-colors cursor-pointer flex items-center justify-between',
                                                    focus
                                                        ? 'bg-zinc-100 text-zinc-950'
                                                        : 'text-zinc-700',
                                                    sortOption === key &&
                                                        'font-semibold text-zinc-950'
                                                )}
                                            >
                                                <span>{SORT_LABELS[key]}</span>
                                                {sortOption === key && (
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
                                className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                            >
                                <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                                <span>Restablecer</span>
                            </button>
                        )}

                        {/* View Switcher (Table vs Grid) */}
                        <div
                            role="group"
                            aria-label="Modo de visualización"
                            className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-100 p-0.5 h-9"
                        >
                            <button
                                type="button"
                                onClick={() => setViewMode('table')}
                                title="Vista en tabla"
                                aria-label="Vista en tabla"
                                aria-pressed={viewMode === 'table'}
                                className={cn(
                                    'h-7 w-7 inline-flex items-center justify-center rounded transition-colors cursor-pointer',
                                    viewMode === 'table'
                                        ? 'bg-white text-zinc-950 border border-zinc-200'
                                        : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                                )}
                            >
                                <ListBulletIcon className="w-4 h-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('grid')}
                                title="Vista en cuadrícula"
                                aria-label="Vista en cuadrícula"
                                aria-pressed={viewMode === 'grid'}
                                className={cn(
                                    'h-7 w-7 inline-flex items-center justify-center rounded transition-colors cursor-pointer',
                                    viewMode === 'grid'
                                        ? 'bg-white text-zinc-950 border border-zinc-200'
                                        : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                                )}
                            >
                                <Squares2X2Icon className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. Main Operational Data View (Table vs Grid) */}
            {filteredAndSortedItems.length === 0 ? (
                <section
                    aria-label="Estado sin resultados"
                    className="rounded-lg border border-dashed border-zinc-300 bg-white py-14 px-6 text-center"
                >
                    <TagIcon className="w-8 h-8 mx-auto text-zinc-400 stroke-1" />
                    <h2 className="mt-3 text-sm font-semibold text-zinc-950">
                        No se encontraron productos
                    </h2>
                    <p className="mt-1 text-xs text-zinc-600 max-w-sm mx-auto leading-relaxed">
                        {hasActiveFilters
                            ? 'No hay resultados que coincidan con los filtros aplicados.'
                            : 'Aún no hay productos registrados en el catálogo.'}
                    </p>
                    <div className="mt-4 flex items-center justify-center gap-2">
                        {hasActiveFilters ? (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-medium transition-colors cursor-pointer"
                            >
                                <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                                <span>Restablecer filtros</span>
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={() => router.push('/dashboard/market/products/new')}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors cursor-pointer"
                            >
                                <PlusIcon className="w-3.5 h-3.5" />
                                <span>Crear primer producto</span>
                            </button>
                        )}
                    </div>
                </section>
            ) : viewMode === 'table' ? (
                <section
                    aria-label="Listado de productos del catálogo"
                    className="rounded-lg border border-zinc-200 bg-white overflow-hidden"
                >
                    {/* Mobile two-line list (< sm) */}
                    <div className="sm:hidden divide-y divide-zinc-100">
                        {paginatedItems.map((prod) => {
                            const stock = prod.stock || 0;
                            const isOutOfStock = stock <= 0;
                            const isLowStock = stock > 0 && stock <= 5;
                            const precioVenta = prod.precioTurista || prod.precioVenta || 0;
                            const precioCompra = prod.precioCompra || 0;
                            const margin =
                                precioCompra > 0
                                    ? Math.round(((precioVenta - precioCompra) / precioCompra) * 100)
                                    : 0;
                            const shortId =
                                prod.id.length > 8 ? prod.id.slice(-6).toUpperCase() : prod.id;

                            return (
                                <div key={prod.id} className="p-4 space-y-2.5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            {prod.imagen ? (
                                                <img
                                                    src={prod.imagen}
                                                    alt={prod.nombre}
                                                    className="size-9 rounded-md object-cover border border-zinc-200 bg-zinc-50 shrink-0"
                                                />
                                            ) : (
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-xs">
                                                    {prod.nombre.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-zinc-950 truncate">
                                                    {prod.nombre}
                                                </p>
                                                <p className="text-xs text-zinc-600 truncate tabular-nums">
                                                    SKU-{shortId} ·{' '}
                                                    {prod.lugarVenta?.nombre || 'General'}
                                                    {prod.categoria?.nombre
                                                        ? ` · ${prod.categoria.nombre}`
                                                        : ''}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="text-right shrink-0 tabular-nums">
                                            <p className="text-sm font-semibold text-zinc-950">
                                                {formatPrice(precioVenta)}
                                            </p>
                                            {margin > 0 && (
                                                <p className="text-[11px] text-[#247b50]">
                                                    +{margin}%
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <div className="flex items-center gap-2 tabular-nums">
                                            {isOutOfStock ? (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[#ffedea] text-[#831c1e] border border-rose-200">
                                                    Agotado
                                                </span>
                                            ) : isLowStock ? (
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[#fffbeb] text-[#92400e] border border-[#fde68a]">
                                                    {stock} unids · Bajo
                                                </span>
                                            ) : (
                                                <span className="text-zinc-700 font-medium">
                                                    {NUMBER_FORMAT.format(stock)} unids
                                                </span>
                                            )}

                                            {!prod.activo && (
                                                <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
                                                    Inactivo
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => handleEditProduct(prod.id)}
                                                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-medium cursor-pointer"
                                            >
                                                <PencilSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>Editar</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteProduct(prod.id)}
                                                aria-label={`Eliminar ${prod.nombre}`}
                                                className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-zinc-300 bg-white hover:bg-[#ffedea] hover:border-rose-200 text-zinc-600 hover:text-[#c4242a] cursor-pointer"
                                            >
                                                <TrashIcon className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Desktop & Tablet Table (>= sm) */}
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
                                            {sortOption === 'nombre-asc' && (
                                                <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                            {sortOption === 'nombre-desc' && (
                                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium">Ubicación</th>
                                    <th className="py-3 px-4 font-medium text-right">
                                        <button
                                            type="button"
                                            onClick={togglePriceSort}
                                            className="inline-flex items-center justify-end gap-1 hover:text-zinc-950 transition-colors cursor-pointer ml-auto"
                                        >
                                            <span>Precio / Margen</span>
                                            {sortOption === 'precio-asc' && (
                                                <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                            {sortOption === 'precio-desc' && (
                                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium text-right">
                                        <button
                                            type="button"
                                            onClick={toggleStockSort}
                                            className="inline-flex items-center justify-end gap-1 hover:text-zinc-950 transition-colors cursor-pointer ml-auto"
                                        >
                                            <span>Stock</span>
                                            {sortOption === 'stock-asc' && (
                                                <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                            {sortOption === 'stock-desc' && (
                                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium">Estado</th>
                                    <th className="py-3 px-4 font-medium text-right">Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-zinc-100 text-xs">
                                {paginatedItems.map((prod) => {
                                    const stock = prod.stock || 0;
                                    const isOutOfStock = stock <= 0;
                                    const isLowStock = stock > 0 && stock <= 5;
                                    const precioVenta = prod.precioTurista || prod.precioVenta || 0;
                                    const precioCompra = prod.precioCompra || 0;
                                    const margin =
                                        precioCompra > 0
                                            ? Math.round(
                                                  ((precioVenta - precioCompra) / precioCompra) * 100
                                              )
                                            : 0;
                                    const shortId =
                                        prod.id.length > 8
                                            ? prod.id.slice(-6).toUpperCase()
                                            : prod.id;

                                    return (
                                        <tr
                                            key={prod.id}
                                            className="hover:bg-zinc-50 transition-colors"
                                        >
                                            {/* 1. Producto (Thumbnail, Name, SKU + copy, Category) */}
                                            <td className="py-3 px-4 align-middle">
                                                <div className="flex items-center gap-3 min-w-[230px]">
                                                    {prod.imagen ? (
                                                        <img
                                                            src={prod.imagen}
                                                            alt={prod.nombre}
                                                            className="size-10 rounded-md object-cover border border-zinc-200 bg-zinc-50 shrink-0"
                                                        />
                                                    ) : (
                                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-sm select-none">
                                                            {prod.nombre.charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleEditProduct(prod.id)
                                                            }
                                                            className="block font-medium text-zinc-950 hover:underline underline-offset-2 text-sm truncate max-w-[280px] text-left cursor-pointer"
                                                        >
                                                            {prod.nombre}
                                                        </button>
                                                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-600 mt-0.5 tabular-nums">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleCopyId(prod.id)
                                                                }
                                                                title="Copiar ID del producto"
                                                                className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                                            >
                                                                <span>SKU-{shortId}</span>
                                                                {copiedId === prod.id ? (
                                                                    <ClipboardDocumentCheckIcon className="w-3 h-3 text-[#247b50]" />
                                                                ) : (
                                                                    <DocumentDuplicateIcon className="w-3 h-3 text-zinc-500" />
                                                                )}
                                                            </button>
                                                            {prod.categoria?.nombre && (
                                                                <>
                                                                    <span className="text-zinc-400">
                                                                        ·
                                                                    </span>
                                                                    <span className="truncate max-w-[140px]">
                                                                        {prod.categoria.nombre}
                                                                    </span>
                                                                </>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 2. Ubicación (Quiet plain text, no redundant pill) */}
                                            <td className="py-3 px-4 align-middle text-zinc-700 whitespace-nowrap">
                                                {prod.lugarVenta?.nombre || 'General'}
                                            </td>

                                            {/* 3. Precio / Margen (Right-aligned tabular) */}
                                            <td className="py-3 px-4 align-middle text-right tabular-nums whitespace-nowrap">
                                                <div className="flex flex-col items-end gap-0.5">
                                                    <div className="flex items-baseline justify-end gap-1.5">
                                                        <span className="text-sm font-semibold text-zinc-950">
                                                            {formatPrice(precioVenta)}
                                                        </span>
                                                        {margin > 0 && (
                                                            <span className="text-[11px] text-[#247b50] font-medium">
                                                                +{margin}%
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-[11px] text-zinc-600">
                                                        Costo {formatPrice(precioCompra)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 4. Stock (Right-aligned; semantic tint only for low/out) */}
                                            <td className="py-3 px-4 align-middle text-right tabular-nums whitespace-nowrap">
                                                {isOutOfStock ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#ffedea] text-[#831c1e] border border-rose-200">
                                                        <span className="size-1.5 rounded-full bg-[#c4242a] shrink-0" />
                                                        <span>Agotado</span>
                                                    </span>
                                                ) : isLowStock ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#fffbeb] text-[#92400e] border border-[#fde68a]">
                                                        <span className="size-1.5 rounded-full bg-amber-600 shrink-0" />
                                                        <span>{stock} unids</span>
                                                    </span>
                                                ) : (
                                                    <div className="inline-flex items-baseline justify-end gap-1">
                                                        <span className="text-sm font-semibold text-zinc-950">
                                                            {NUMBER_FORMAT.format(stock)}
                                                        </span>
                                                        <span className="text-[11px] text-zinc-600">
                                                            unids
                                                        </span>
                                                    </div>
                                                )}
                                            </td>

                                            {/* 5. Estado */}
                                            <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                {prod.activo ? (
                                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-800">
                                                        <span className="size-1.5 rounded-full bg-[#247b50] shrink-0" />
                                                        <span>Activo</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
                                                        <span className="size-1.5 rounded-full bg-zinc-400 shrink-0" />
                                                        <span>Inactivo</span>
                                                    </span>
                                                )}
                                            </td>

                                            {/* 6. Acciones */}
                                            <td className="py-3 px-4 align-middle text-right whitespace-nowrap">
                                                <div className="inline-flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEditProduct(prod.id)}
                                                        title="Editar producto"
                                                        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs transition-colors cursor-pointer"
                                                    >
                                                        <PencilSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                        <span>Editar</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteProduct(prod.id)}
                                                        title="Eliminar producto"
                                                        aria-label={`Eliminar ${prod.nombre}`}
                                                        className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-zinc-300 bg-white hover:bg-[#ffedea] hover:border-rose-200 text-zinc-600 hover:text-[#c4242a] transition-colors cursor-pointer"
                                                    >
                                                        <TrashIcon className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>

                            {/* Arithmetic reconciliation footer */}
                            <tfoot className="border-t border-zinc-200 bg-zinc-50 text-xs">
                                <tr>
                                    <td colSpan={2} className="py-3 px-4 text-zinc-600 tabular-nums">
                                        Subtotal en página ({paginatedItems.length}{' '}
                                        {paginatedItems.length === 1 ? 'producto' : 'productos'})
                                        {filteredAndSortedItems.length > paginatedItems.length && (
                                            <span className="ml-2">
                                                · Total en vista ({stats.totalProducts}):{' '}
                                                <strong className="text-zinc-950 font-medium">
                                                    {formatPrice(stats.totalValuation)}
                                                </strong>
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                        {formatPrice(pageValuationTotal)}
                                    </td>
                                    <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                        {NUMBER_FORMAT.format(pageStockTotal)} unids
                                    </td>
                                    <td colSpan={2} className="py-3 px-4" />
                                </tr>
                            </tfoot>
                        </table>
                    </div>

                    {/* Integrated Pagination Bar (Table Mode) */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-zinc-200 bg-zinc-50 text-xs text-zinc-600">
                        <div className="flex items-center gap-3 tabular-nums">
                            <span>
                                Mostrando{' '}
                                <strong className="text-zinc-950 font-medium">
                                    {(page - 1) * rowsPerPage + 1}–
                                    {Math.min(page * rowsPerPage, filteredAndSortedItems.length)}
                                </strong>{' '}
                                de{' '}
                                <strong className="text-zinc-950 font-medium">
                                    {filteredAndSortedItems.length}
                                </strong>{' '}
                                {filteredAndSortedItems.length === 1 ? 'producto' : 'productos'}
                            </span>

                            <label className="hidden sm:inline-flex items-center gap-1.5 border-l border-zinc-200 pl-3">
                                <span>Filas:</span>
                                <select
                                    aria-label="Filas por página"
                                    value={rowsPerPage}
                                    onChange={(e) => {
                                        setRowsPerPage(Number(e.target.value));
                                        setPage(1);
                                    }}
                                    className="h-7 rounded border border-zinc-300 bg-white px-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-hidden cursor-pointer"
                                >
                                    <option value={8}>8</option>
                                    <option value={12}>12</option>
                                    <option value={24}>24</option>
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
                                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeftIcon className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Anterior</span>
                                </button>

                                <span className="px-2 text-xs text-zinc-700 tabular-nums">
                                    <strong className="text-zinc-950 font-medium">{page}</strong> /{' '}
                                    {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={page === totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    aria-label="Página siguiente"
                                >
                                    <span className="hidden sm:inline">Siguiente</span>
                                    <ChevronRightIcon className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        )}
                    </div>
                </section>
            ) : (
                /* Grid View Mode */
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {paginatedItems.map((prod) => {
                            const stock = prod.stock || 0;
                            const isOutOfStock = stock <= 0;
                            const isLowStock = stock > 0 && stock <= 5;
                            const precioVenta = prod.precioTurista || prod.precioVenta || 0;
                            const precioCompra = prod.precioCompra || 0;
                            const margin =
                                precioCompra > 0
                                    ? Math.round(
                                          ((precioVenta - precioCompra) / precioCompra) * 100
                                      )
                                    : 0;
                            const shortId =
                                prod.id.length > 8 ? prod.id.slice(-6).toUpperCase() : prod.id;

                            return (
                                <div
                                    key={prod.id}
                                    className="bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg p-4 transition-colors flex flex-col justify-between gap-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            {prod.imagen ? (
                                                <img
                                                    src={prod.imagen}
                                                    alt={prod.nombre}
                                                    className="size-10 rounded-md object-cover border border-zinc-200 bg-zinc-50 shrink-0"
                                                />
                                            ) : (
                                                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-sm select-none">
                                                    {prod.nombre.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <h2 className="font-semibold text-zinc-950 text-sm truncate">
                                                    {prod.nombre}
                                                </h2>
                                                <span className="text-[11px] text-zinc-600 tabular-nums truncate block">
                                                    SKU-{shortId}
                                                    {prod.categoria?.nombre
                                                        ? ` · ${prod.categoria.nombre}`
                                                        : ''}
                                                </span>
                                            </div>
                                        </div>

                                        {isOutOfStock ? (
                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#ffedea] text-[#831c1e] border border-rose-200 shrink-0">
                                                <span className="size-1.5 rounded-full bg-[#c4242a]" />
                                                <span>Agotado</span>
                                            </span>
                                        ) : isLowStock ? (
                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#fffbeb] text-[#92400e] border border-[#fde68a] shrink-0 tabular-nums">
                                                <span className="size-1.5 rounded-full bg-amber-600" />
                                                <span>{stock} unids</span>
                                            </span>
                                        ) : (
                                            <span className="text-xs font-medium text-zinc-700 tabular-nums shrink-0">
                                                {NUMBER_FORMAT.format(stock)} unids
                                            </span>
                                        )}
                                    </div>

                                    {/* Sub-strip with Location and Financials */}
                                    <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 flex flex-col gap-2 text-xs">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-zinc-600">Punto de venta</span>
                                            <span className="font-medium text-zinc-900 truncate max-w-[160px]">
                                                {prod.lugarVenta?.nombre || 'General'}
                                            </span>
                                        </div>
                                        <div className="flex items-center justify-between border-t border-zinc-200 pt-2 tabular-nums">
                                            <span className="text-zinc-600">Precio venta</span>
                                            <div className="flex items-baseline gap-1.5">
                                                <span className="font-semibold text-zinc-950 text-sm">
                                                    {formatPrice(precioVenta)}
                                                </span>
                                                {margin > 0 && (
                                                    <span className="text-[11px] text-[#247b50] font-medium">
                                                        +{margin}%
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Footer */}
                                    <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleCopyId(prod.id)}
                                            className="text-xs text-zinc-600 hover:text-zinc-950 transition-colors inline-flex items-center gap-1 cursor-pointer"
                                        >
                                            {copiedId === prod.id ? (
                                                <>
                                                    <ClipboardDocumentCheckIcon className="w-3.5 h-3.5 text-[#247b50]" />
                                                    <span className="text-[#247b50] font-medium">
                                                        Copiado
                                                    </span>
                                                </>
                                            ) : (
                                                <>
                                                    <DocumentDuplicateIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                    <span>Copiar ID</span>
                                                </>
                                            )}
                                        </button>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => handleEditProduct(prod.id)}
                                                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs transition-colors cursor-pointer"
                                            >
                                                <PencilSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>Editar</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteProduct(prod.id)}
                                                className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-zinc-300 bg-white hover:bg-[#ffedea] hover:border-rose-200 text-zinc-600 hover:text-[#c4242a] transition-colors cursor-pointer"
                                                title="Eliminar producto"
                                                aria-label={`Eliminar ${prod.nombre}`}
                                            >
                                                <TrashIcon className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Grid Pagination Bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-zinc-200 pt-4 text-xs text-zinc-600">
                        <div className="flex items-center gap-3 tabular-nums">
                            <span>
                                Mostrando{' '}
                                <strong className="text-zinc-950 font-medium">
                                    {(page - 1) * rowsPerPage + 1}–
                                    {Math.min(page * rowsPerPage, filteredAndSortedItems.length)}
                                </strong>{' '}
                                de{' '}
                                <strong className="text-zinc-950 font-medium">
                                    {filteredAndSortedItems.length}
                                </strong>{' '}
                                {filteredAndSortedItems.length === 1 ? 'producto' : 'productos'}
                            </span>

                            <label className="hidden sm:inline-flex items-center gap-1.5 border-l border-zinc-200 pl-3">
                                <span>Por página:</span>
                                <select
                                    aria-label="Productos por página"
                                    value={rowsPerPage}
                                    onChange={(e) => {
                                        setRowsPerPage(Number(e.target.value));
                                        setPage(1);
                                    }}
                                    className="h-7 rounded border border-zinc-300 bg-white px-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-hidden cursor-pointer"
                                >
                                    <option value={8}>8</option>
                                    <option value={12}>12</option>
                                    <option value={24}>24</option>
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
                                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeftIcon className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Anterior</span>
                                </button>

                                <span className="px-2 text-xs text-zinc-700 tabular-nums">
                                    <strong className="text-zinc-950 font-medium">{page}</strong> /{' '}
                                    {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={page === totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    aria-label="Página siguiente"
                                >
                                    <span className="hidden sm:inline">Siguiente</span>
                                    <ChevronRightIcon className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

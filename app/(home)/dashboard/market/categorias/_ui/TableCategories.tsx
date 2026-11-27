'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { cn, useDisclosure } from '@heroui/react';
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
    ShoppingBagIcon,
    CheckCircleIcon,
    ClipboardDocumentCheckIcon,
    DocumentDuplicateIcon,
    ArrowTopRightOnSquareIcon,
    ArchiveBoxXMarkIcon,
} from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';
import { categoryStore } from '@/store/categoryStore';
import { CategoriaProducto } from '@/interfaces';
import ModalNewCategoryForm from './ModalNewCategoryForm';
import ModalDeleteCategoria from './ModalDeleteCategoria';

interface TableCategoriesProps {
    categorias?: CategoriaProducto[];
}

type StatusFilter = 'all' | 'active' | 'inactive';
type ContentFilter = 'all' | 'with-products' | 'empty';
type SortOption =
    | 'nombre-asc'
    | 'nombre-desc'
    | 'productos-desc'
    | 'productos-asc'
    | 'estado-asc';

const NUMBER_FORMAT = new Intl.NumberFormat('es-PE');

const CONTENT_LABELS: Record<ContentFilter, string> = {
    all: 'Todo contenido',
    'with-products': 'Con productos',
    empty: 'Sin productos',
};

const SORT_LABELS: Record<SortOption, string> = {
    'nombre-asc': 'Nombre (A – Z)',
    'nombre-desc': 'Nombre (Z – A)',
    'productos-desc': 'Más productos',
    'productos-asc': 'Menos productos',
    'estado-asc': 'Activas primero',
};

export default function TableCategories({ categorias = [] }: TableCategoriesProps) {
    const router = useRouter();
    const { handleCategoryId, handleOpen } = categoryStore();
    const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [contentFilter, setContentFilter] = useState<ContentFilter>('all');
    const [sortOption, setSortOption] = useState<SortOption>('nombre-asc');
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Search + content scoped items (used for live status tab counts)
    const statusScopedItems = useMemo(() => {
        let result = categorias;

        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((cat) => {
                const nombre = (cat.nombre || '').toLowerCase();
                const id = (cat.id || '').toLowerCase();
                return nombre.includes(q) || id.includes(q);
            });
        }

        if (contentFilter === 'with-products') {
            result = result.filter((cat) => (cat.productos?.length || 0) > 0);
        } else if (contentFilter === 'empty') {
            result = result.filter((cat) => (cat.productos?.length || 0) === 0);
        }

        return result;
    }, [categorias, searchQuery, contentFilter]);

    const statusCounts = useMemo(() => {
        let active = 0;
        let inactive = 0;
        for (const cat of statusScopedItems) {
            if (cat.activo) active += 1;
            else inactive += 1;
        }
        return {
            all: statusScopedItems.length,
            active,
            inactive,
        };
    }, [statusScopedItems]);

    // Filtering and sorting logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...statusScopedItems];

        if (statusFilter === 'active') {
            result = result.filter((cat) => Boolean(cat.activo));
        } else if (statusFilter === 'inactive') {
            result = result.filter((cat) => !Boolean(cat.activo));
        }

        result.sort((a, b) => {
            if (sortOption === 'nombre-asc') {
                return a.nombre.localeCompare(b.nombre, 'es');
            }
            if (sortOption === 'nombre-desc') {
                return b.nombre.localeCompare(a.nombre, 'es');
            }
            if (sortOption === 'productos-desc') {
                return (b.productos?.length || 0) - (a.productos?.length || 0);
            }
            if (sortOption === 'productos-asc') {
                return (a.productos?.length || 0) - (b.productos?.length || 0);
            }
            if (sortOption === 'estado-asc') {
                return (b.activo ? 1 : 0) - (a.activo ? 1 : 0);
            }
            return 0;
        });

        return result;
    }, [statusScopedItems, statusFilter, sortOption]);

    // Operational KPIs reconciled from the current filtered view
    const stats = useMemo(() => {
        const totalCategorias = filteredAndSortedItems.length;
        const activosCount = filteredAndSortedItems.filter((c) => Boolean(c.activo)).length;
        const inactivosCount = totalCategorias - activosCount;
        const porcentajeActivos =
            totalCategorias > 0 ? Math.round((activosCount / totalCategorias) * 100) : 0;
        const totalProductos = filteredAndSortedItems.reduce(
            (acc, c) => acc + (c.productos?.length || 0),
            0
        );
        const sinProductosCount = filteredAndSortedItems.filter(
            (c) => (c.productos?.length || 0) === 0
        ).length;
        const promedioPorCategoria =
            totalCategorias > 0 ? (totalProductos / totalCategorias).toFixed(1) : '0.0';

        return {
            totalCategorias,
            activosCount,
            inactivosCount,
            porcentajeActivos,
            totalProductos,
            sinProductosCount,
            promedioPorCategoria,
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

    const pageProductosTotal = useMemo(() => {
        return paginatedItems.reduce((acc, c) => acc + (c.productos?.length || 0), 0);
    }, [paginatedItems]);

    // Handlers
    const handleEditCategory = useCallback(
        (id: string) => {
            router.push(`/dashboard/market/categorias/?id=${id}`);
            onOpen();
        },
        [router, onOpen]
    );

    const handleDeleteCategory = useCallback(
        (id: string) => {
            handleCategoryId(id);
            handleOpen(true);
        },
        [handleCategoryId, handleOpen]
    );

    const handleCopyId = useCallback((id: string) => {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    }, []);

    const handleViewProductsOfCategory = useCallback(
        (categoriaNombre: string) => {
            router.push(`/dashboard/market/products?search=${encodeURIComponent(categoriaNombre)}`);
        },
        [router]
    );

    const handleResetFilters = useCallback(() => {
        setSearchQuery('');
        setStatusFilter('all');
        setContentFilter('all');
        setSortOption('nombre-asc');
        setPage(1);
    }, []);

    const toggleNameSort = useCallback(() => {
        setSortOption((prev) => (prev === 'nombre-asc' ? 'nombre-desc' : 'nombre-asc'));
        setPage(1);
    }, []);

    const toggleProductsSort = useCallback(() => {
        setSortOption((prev) => (prev === 'productos-desc' ? 'productos-asc' : 'productos-desc'));
        setPage(1);
    }, []);

    const hasActiveFilters =
        searchQuery.trim() !== '' ||
        statusFilter !== 'all' ||
        contentFilter !== 'all' ||
        sortOption !== 'nombre-asc';

    const statusTabs: { id: StatusFilter; label: string; count: number }[] = [
        { id: 'all', label: 'Todas', count: statusCounts.all },
        { id: 'active', label: 'Activas', count: statusCounts.active },
        { id: 'inactive', label: 'Pausadas', count: statusCounts.inactive },
    ];

    return (
        <div className="w-full space-y-5 pb-10 font-sans text-zinc-950">
            {/* Modals */}
            <ModalDeleteCategoria />
            <ModalNewCategoryForm isOpen={isOpen} onOpenChange={onOpenChange} onClose={onClose} />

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
                    <span className="text-zinc-900 font-medium">Categorías</span>
                </nav>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Categorías de productos
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed tabular-nums">
                            {stats.totalCategorias > 0 ? (
                                <>
                                    <span className="font-medium text-zinc-950">
                                        {NUMBER_FORMAT.format(stats.totalCategorias)}
                                    </span>{' '}
                                    {stats.totalCategorias === 1 ? 'categoría' : 'categorías'} (
                                    {NUMBER_FORMAT.format(stats.activosCount)}{' '}
                                    {stats.activosCount === 1 ? 'activa' : 'activas'}) con{' '}
                                    <span className="font-medium text-zinc-950">
                                        {NUMBER_FORMAT.format(stats.totalProductos)}
                                    </span>{' '}
                                    {stats.totalProductos === 1
                                        ? 'producto asociado'
                                        : 'productos asociados'}
                                    {stats.sinProductosCount > 0
                                        ? ` · ${stats.sinProductosCount} sin productos asignados.`
                                        : ' · Todas cuentan con productos.'}
                                </>
                            ) : (
                                'Sin categorías coincidentes para los criterios seleccionados.'
                            )}
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                        <button
                            type="button"
                            onClick={onOpen}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                            <PlusIcon className="w-4 h-4 stroke-2" />
                            <span>Nueva categoría</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Divided Operational KPI Strip (Achromatic ledger: lead figure first, no icon circles) */}
            <section
                aria-label="Resumen de categorías del catálogo"
                className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200"
            >
                {/* Metric 1: Lead Answer Figure */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">Total categorías</span>
                    <div className="text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                        {NUMBER_FORMAT.format(stats.totalCategorias)}
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        <span className="font-medium text-zinc-900">
                            {NUMBER_FORMAT.format(stats.activosCount)}
                        </span>{' '}
                        {stats.activosCount === 1 ? 'activa' : 'activas'} en catálogo
                    </p>
                </div>

                {/* Metric 2: Productos Asociados */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">Productos asociados</span>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {NUMBER_FORMAT.format(stats.totalProductos)}
                        </span>
                        <span className="text-xs text-zinc-600">ítems</span>
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        {stats.promedioPorCategoria} promedio por categoría
                    </p>
                </div>

                {/* Metric 3: Cobertura Activa (Single data hue #1d5fbf) */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">Cobertura activa</span>
                    <div className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                        {stats.porcentajeActivos}%
                    </div>
                    <div className="space-y-1.5">
                        <div className="w-full h-1 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-[#1d5fbf] transition-[width] duration-200"
                                style={{ width: `${stats.porcentajeActivos}%` }}
                            />
                        </div>
                        <p className="text-xs text-zinc-600 tabular-nums">
                            {stats.inactivosCount}{' '}
                            {stats.inactivosCount === 1
                                ? 'categoría pausada'
                                : 'categorías pausadas'}
                        </p>
                    </div>
                </div>

                {/* Metric 4: Categorías sin productos */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Categorías sin productos
                    </span>
                    <div className="flex items-baseline gap-1.5">
                        <span
                            className={cn(
                                'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                stats.sinProductosCount > 0 ? 'text-amber-800' : 'text-zinc-950'
                            )}
                        >
                            {NUMBER_FORMAT.format(stats.sinProductosCount)}
                        </span>
                        <span className="text-xs text-zinc-600">
                            {stats.sinProductosCount === 1 ? 'vacía' : 'vacías'}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600">
                        {stats.sinProductosCount > 0
                            ? 'Requieren asignar inventario'
                            : 'Todas tienen productos'}
                    </p>
                </div>
            </section>

            {/* 3. Search, Segmented Status Filter, Content/Sort & View Switcher */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                {/* Left cluster: Search + Segmented Status Filter */}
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
                            aria-label="Buscar categoría por nombre o código"
                            placeholder="Buscar categoría por nombre o código..."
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

                    {/* Segmented Status Filter */}
                    <div
                        role="group"
                        aria-label="Filtrar por estado"
                        className="inline-flex items-center p-0.5 rounded-md bg-zinc-100 border border-zinc-200 overflow-x-auto self-start sm:self-auto"
                    >
                        {statusTabs.map((tab) => {
                            const isActive = statusFilter === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => {
                                        setStatusFilter(tab.id);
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

                {/* Right cluster: Content Filter + Sort + Reset + View Switcher */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Content Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 font-medium text-xs rounded-md px-2.5 transition-colors inline-flex items-center gap-1.5 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por contenido"
                        >
                            <ShoppingBagIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>{CONTENT_LABELS[contentFilter]}</span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        </MenuButton>
                        <MenuItems
                            transition
                            anchor={{ to: 'bottom end', gap: 4 }}
                            className="z-50 min-w-[180px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg focus:outline-hidden text-xs transition-[opacity,transform] duration-100 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                        >
                            {(Object.keys(CONTENT_LABELS) as ContentFilter[]).map((key) => (
                                <MenuItem key={key}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setContentFilter(key);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between cursor-pointer transition-colors',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                contentFilter === key && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{CONTENT_LABELS[key]}</span>
                                            {contentFilter === key && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-zinc-900 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Sort Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 font-medium text-xs rounded-md px-2.5 transition-colors inline-flex items-center gap-1.5 focus:outline-hidden cursor-pointer"
                            aria-label="Ordenar categorías"
                        >
                            <span className="text-zinc-500 font-normal">Ordenar:</span>
                            <span>{SORT_LABELS[sortOption]}</span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        </MenuButton>
                        <MenuItems
                            transition
                            anchor={{ to: 'bottom end', gap: 4 }}
                            className="z-50 min-w-[190px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg focus:outline-hidden text-xs transition-[opacity,transform] duration-100 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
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
                                                'w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between cursor-pointer transition-colors',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                sortOption === key && 'font-semibold text-zinc-950'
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

                    {/* View Switcher: Table vs Grid */}
                    <div
                        role="group"
                        aria-label="Modo de visualización"
                        className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-100 p-0.5 h-9"
                    >
                        <button
                            type="button"
                            onClick={() => setViewMode('table')}
                            className={cn(
                                'h-7 w-7 inline-flex items-center justify-center rounded transition-colors cursor-pointer',
                                viewMode === 'table'
                                    ? 'bg-white text-zinc-950 border border-zinc-200'
                                    : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                            )}
                            title="Vista en tabla"
                            aria-label="Vista en tabla"
                            aria-pressed={viewMode === 'table'}
                        >
                            <ListBulletIcon className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            className={cn(
                                'h-7 w-7 inline-flex items-center justify-center rounded transition-colors cursor-pointer',
                                viewMode === 'grid'
                                    ? 'bg-white text-zinc-950 border border-zinc-200'
                                    : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                            )}
                            title="Vista en cuadrícula"
                            aria-label="Vista en cuadrícula"
                            aria-pressed={viewMode === 'grid'}
                        >
                            <Squares2X2Icon className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* 4. Main Content Area */}
            {filteredAndSortedItems.length === 0 ? (
                <section
                    aria-label="Estado sin resultados"
                    className="rounded-lg border border-dashed border-zinc-300 bg-white py-14 px-6 text-center"
                >
                    <ArchiveBoxXMarkIcon className="w-8 h-8 mx-auto text-zinc-400 stroke-1" />
                    <h2 className="mt-3 text-sm font-semibold text-zinc-950">
                        No se encontraron categorías
                    </h2>
                    <p className="mt-1 text-xs text-zinc-600 max-w-sm mx-auto leading-relaxed">
                        {hasActiveFilters
                            ? 'Ninguna categoría coincide con los criterios de búsqueda o filtros aplicados.'
                            : 'Aún no has creado categorías para organizar el catálogo del market.'}
                    </p>
                    <div className="mt-4 flex items-center justify-center gap-2">
                        {hasActiveFilters ? (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-medium transition-colors cursor-pointer"
                            >
                                <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                                <span>Limpiar filtros</span>
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={onOpen}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors cursor-pointer"
                            >
                                <PlusIcon className="w-3.5 h-3.5" />
                                <span>Crear primera categoría</span>
                            </button>
                        )}
                    </div>
                </section>
            ) : viewMode === 'table' ? (
                /* Table View + Mobile Two-Line List */
                <section
                    aria-label="Listado de categorías"
                    className="border border-zinc-200 rounded-lg overflow-hidden bg-white"
                >
                    {/* Mobile list (< sm) */}
                    <div className="sm:hidden divide-y divide-zinc-100">
                        {paginatedItems.map((categoria) => {
                            const prodCount = categoria.productos?.length || 0;
                            const initial = categoria.nombre
                                ? categoria.nombre.charAt(0).toUpperCase()
                                : '?';

                            return (
                                <div key={categoria.id} className="p-4 space-y-2.5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-xs select-none">
                                                {initial}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-zinc-950 capitalize truncate">
                                                    {categoria.nombre}
                                                </p>
                                                <p className="text-xs text-zinc-600 tabular-nums truncate">
                                                    #{categoria.id.slice(0, 8)} ·{' '}
                                                    {prodCount === 0
                                                        ? 'Sin productos'
                                                        : `${NUMBER_FORMAT.format(prodCount)} ${
                                                              prodCount === 1
                                                                  ? 'producto'
                                                                  : 'productos'
                                                          }`}
                                                </p>
                                            </div>
                                        </div>

                                        {categoria.activo ? (
                                            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-700 shrink-0">
                                                <span className="size-1.5 rounded-full bg-[#247b50]" />
                                                <span>Activa</span>
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200 shrink-0">
                                                Pausada
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleViewProductsOfCategory(categoria.nombre)
                                            }
                                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 text-xs font-medium cursor-pointer"
                                        >
                                            <span>Catálogo</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleEditCategory(categoria.id)}
                                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-medium cursor-pointer"
                                        >
                                            <PencilSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                            <span>Editar</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteCategory(categoria.id)}
                                            aria-label={`Eliminar categoría ${categoria.nombre}`}
                                            className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-zinc-300 bg-white hover:bg-[#ffedea] hover:border-rose-200 text-zinc-600 hover:text-[#c4242a] cursor-pointer"
                                        >
                                            <TrashIcon className="w-3.5 h-3.5" />
                                        </button>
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
                                            <span>Categoría</span>
                                            {sortOption === 'nombre-asc' && (
                                                <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                            {sortOption === 'nombre-desc' && (
                                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium">Identificador</th>
                                    <th className="py-3 px-4 font-medium text-right">
                                        <button
                                            type="button"
                                            onClick={toggleProductsSort}
                                            className="inline-flex items-center justify-end gap-1 hover:text-zinc-950 transition-colors cursor-pointer ml-auto"
                                        >
                                            <span>Productos</span>
                                            {sortOption === 'productos-asc' && (
                                                <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                            {sortOption === 'productos-desc' && (
                                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium">Estado</th>
                                    <th className="py-3 px-4 font-medium text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100 text-xs">
                                {paginatedItems.map((categoria) => {
                                    const prodCount = categoria.productos?.length || 0;
                                    const initial = categoria.nombre
                                        ? categoria.nombre.charAt(0).toUpperCase()
                                        : '?';
                                    const sharePct =
                                        stats.totalProductos > 0
                                            ? (prodCount / stats.totalProductos) * 100
                                            : 0;

                                    return (
                                        <tr
                                            key={categoria.id}
                                            className="hover:bg-zinc-50 transition-colors"
                                        >
                                            {/* Column: Categoría */}
                                            <td className="py-3 px-4 align-middle">
                                                <div className="flex items-center gap-3 min-w-[200px]">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-sm select-none">
                                                        {initial}
                                                    </div>
                                                    <div className="flex flex-col min-w-0">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleViewProductsOfCategory(
                                                                    categoria.nombre
                                                                )
                                                            }
                                                            className="font-medium text-zinc-950 hover:underline underline-offset-2 text-sm capitalize truncate text-left cursor-pointer"
                                                        >
                                                            {categoria.nombre}
                                                        </button>
                                                        <span className="text-[11px] text-zinc-600 truncate">
                                                            {prodCount > 0
                                                                ? `${NUMBER_FORMAT.format(prodCount)} ${
                                                                      prodCount === 1
                                                                          ? 'producto vinculado'
                                                                          : 'productos vinculados'
                                                                  }`
                                                                : 'Sin productos vinculados'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Column: Identificador */}
                                            <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                <div className="inline-flex items-center gap-1.5 text-xs text-zinc-600 tabular-nums">
                                                    <span>#{categoria.id.slice(0, 8)}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopyId(categoria.id)}
                                                        className="text-zinc-500 hover:text-zinc-950 transition-colors p-0.5 rounded cursor-pointer"
                                                        title="Copiar ID completo"
                                                        aria-label={`Copiar ID de ${categoria.nombre}`}
                                                    >
                                                        {copiedId === categoria.id ? (
                                                            <ClipboardDocumentCheckIcon className="w-3.5 h-3.5 text-[#247b50]" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>

                                            {/* Column: Productos Asociados (Right-aligned tabular) */}
                                            <td className="py-3 px-4 align-middle text-right tabular-nums whitespace-nowrap">
                                                {prodCount > 0 ? (
                                                    <div className="flex flex-col items-end">
                                                        <span className="text-sm font-semibold text-zinc-950">
                                                            {NUMBER_FORMAT.format(prodCount)}
                                                        </span>
                                                        <span className="text-[11px] text-zinc-600">
                                                            {sharePct.toFixed(1)}% del catálogo
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-[#fffbeb] text-[#92400e] border border-[#fde68a]">
                                                        0 productos
                                                    </span>
                                                )}
                                            </td>

                                            {/* Column: Estado (Quiet neutral for active; muted badge for paused) */}
                                            <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                {categoria.activo ? (
                                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-800">
                                                        <span className="size-1.5 rounded-full bg-[#247b50] shrink-0" />
                                                        <span>Activa</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
                                                        <span className="size-1.5 rounded-full bg-zinc-400 shrink-0" />
                                                        <span>Pausada</span>
                                                    </span>
                                                )}
                                            </td>

                                            {/* Column: Acciones */}
                                            <td className="py-3 px-4 align-middle text-right whitespace-nowrap">
                                                <Menu as="div" className="relative inline-block text-left">
                                                    <MenuButton
                                                        className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-600 hover:text-zinc-950 transition-colors focus:outline-hidden cursor-pointer"
                                                        aria-label={`Acciones para ${categoria.nombre}`}
                                                    >
                                                        <span className="sr-only">Acciones</span>
                                                        <span className="text-base font-bold leading-none select-none">
                                                            ···
                                                        </span>
                                                    </MenuButton>
                                                    <MenuItems
                                                        transition
                                                        anchor={{ to: 'bottom end', gap: 4 }}
                                                        className="z-50 w-48 rounded-lg bg-white border border-zinc-200 p-1 shadow-lg focus:outline-hidden text-xs transition-[opacity,transform] duration-100 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                                                    >
                                                        <MenuItem>
                                                            {({ focus }) => (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleEditCategory(
                                                                            categoria.id
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'w-full text-left px-2.5 py-1.5 rounded flex items-center gap-2 cursor-pointer transition-colors',
                                                                        focus
                                                                            ? 'bg-zinc-100 text-zinc-950'
                                                                            : 'text-zinc-700'
                                                                    )}
                                                                >
                                                                    <PencilSquareIcon className="w-4 h-4 text-zinc-500" />
                                                                    <span>Editar categoría</span>
                                                                </button>
                                                            )}
                                                        </MenuItem>
                                                        <MenuItem>
                                                            {({ focus }) => (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleViewProductsOfCategory(
                                                                            categoria.nombre
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'w-full text-left px-2.5 py-1.5 rounded flex items-center gap-2 cursor-pointer transition-colors',
                                                                        focus
                                                                            ? 'bg-zinc-100 text-zinc-950'
                                                                            : 'text-zinc-700'
                                                                    )}
                                                                >
                                                                    <ArrowTopRightOnSquareIcon className="w-4 h-4 text-zinc-500" />
                                                                    <span className="tabular-nums">
                                                                        Ver productos ({prodCount})
                                                                    </span>
                                                                </button>
                                                            )}
                                                        </MenuItem>
                                                        <div className="my-1 border-t border-zinc-200" />
                                                        <MenuItem>
                                                            {({ focus }) => (
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleDeleteCategory(
                                                                            categoria.id
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        'w-full text-left px-2.5 py-1.5 rounded flex items-center gap-2 cursor-pointer transition-colors text-[#c4242a]',
                                                                        focus ? 'bg-[#ffedea]' : ''
                                                                    )}
                                                                >
                                                                    <TrashIcon className="w-4 h-4 text-[#c4242a]" />
                                                                    <span>Eliminar categoría</span>
                                                                </button>
                                                            )}
                                                        </MenuItem>
                                                    </MenuItems>
                                                </Menu>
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
                                        {paginatedItems.length === 1 ? 'categoría' : 'categorías'})
                                        {filteredAndSortedItems.length > paginatedItems.length && (
                                            <span className="ml-2">
                                                · Total en vista ({stats.totalCategorias}):{' '}
                                                <strong className="text-zinc-950 font-medium">
                                                    {NUMBER_FORMAT.format(stats.totalProductos)}{' '}
                                                    productos
                                                </strong>
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                        {NUMBER_FORMAT.format(pageProductosTotal)}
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
                                {filteredAndSortedItems.length === 1 ? 'categoría' : 'categorías'}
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
                                    <option value={6}>6</option>
                                    <option value={8}>8</option>
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                </select>
                            </label>
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page === 1}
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
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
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
                /* Grid Cards View */
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {paginatedItems.map((categoria) => {
                            const prodCount = categoria.productos?.length || 0;
                            const initial = categoria.nombre
                                ? categoria.nombre.charAt(0).toUpperCase()
                                : '?';

                            return (
                                <div
                                    key={categoria.id}
                                    className="rounded-lg border border-zinc-200 bg-white hover:border-zinc-300 p-4 flex flex-col justify-between transition-colors"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-sm select-none">
                                                    {initial}
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <h2 className="font-semibold text-zinc-950 text-sm capitalize truncate">
                                                        {categoria.nombre}
                                                    </h2>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopyId(categoria.id)}
                                                        className="inline-flex items-center gap-1 text-[11px] text-zinc-600 hover:text-zinc-950 transition-colors text-left cursor-pointer tabular-nums"
                                                        title="Copiar ID"
                                                    >
                                                        <span>#{categoria.id.slice(0, 8)}</span>
                                                        {copiedId === categoria.id ? (
                                                            <ClipboardDocumentCheckIcon className="w-3 h-3 text-[#247b50]" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-3 h-3 text-zinc-500" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>

                                            <Menu
                                                as="div"
                                                className="relative inline-block text-left shrink-0"
                                            >
                                                <MenuButton
                                                    className="h-7 w-7 inline-flex items-center justify-center rounded-md border border-zinc-200 bg-white hover:bg-zinc-100 text-zinc-600 hover:text-zinc-950 transition-colors focus:outline-hidden cursor-pointer"
                                                    aria-label={`Acciones para ${categoria.nombre}`}
                                                >
                                                    <span className="text-base font-bold leading-none select-none">
                                                        ···
                                                    </span>
                                                </MenuButton>
                                                <MenuItems
                                                    transition
                                                    anchor={{ to: 'bottom end', gap: 4 }}
                                                    className="z-50 w-44 rounded-lg bg-white border border-zinc-200 p-1 shadow-lg focus:outline-hidden text-xs transition-[opacity,transform] duration-100 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                                                >
                                                    <MenuItem>
                                                        {({ focus }) => (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleEditCategory(categoria.id)
                                                                }
                                                                className={cn(
                                                                    'w-full text-left px-2.5 py-1.5 rounded flex items-center gap-2 cursor-pointer transition-colors',
                                                                    focus
                                                                        ? 'bg-zinc-100 text-zinc-950'
                                                                        : 'text-zinc-700'
                                                                )}
                                                            >
                                                                <PencilSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                                <span>Editar</span>
                                                            </button>
                                                        )}
                                                    </MenuItem>
                                                    <MenuItem>
                                                        {({ focus }) => (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleViewProductsOfCategory(
                                                                        categoria.nombre
                                                                    )
                                                                }
                                                                className={cn(
                                                                    'w-full text-left px-2.5 py-1.5 rounded flex items-center gap-2 cursor-pointer transition-colors',
                                                                    focus
                                                                        ? 'bg-zinc-100 text-zinc-950'
                                                                        : 'text-zinc-700'
                                                                )}
                                                            >
                                                                <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                                <span>Ver productos</span>
                                                            </button>
                                                        )}
                                                    </MenuItem>
                                                    <div className="my-1 border-t border-zinc-200" />
                                                    <MenuItem>
                                                        {({ focus }) => (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleDeleteCategory(
                                                                        categoria.id
                                                                    )
                                                                }
                                                                className={cn(
                                                                    'w-full text-left px-2.5 py-1.5 rounded flex items-center gap-2 cursor-pointer transition-colors text-[#c4242a]',
                                                                    focus ? 'bg-[#ffedea]' : ''
                                                                )}
                                                            >
                                                                <TrashIcon className="w-3.5 h-3.5 text-[#c4242a]" />
                                                                <span>Eliminar</span>
                                                            </button>
                                                        )}
                                                    </MenuItem>
                                                </MenuItems>
                                            </Menu>
                                        </div>

                                        {/* Card Details */}
                                        <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-1.5 text-zinc-600 tabular-nums">
                                                <ShoppingBagIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>
                                                    <strong className="text-zinc-950 font-semibold">
                                                        {NUMBER_FORMAT.format(prodCount)}
                                                    </strong>{' '}
                                                    {prodCount === 1 ? 'producto' : 'productos'}
                                                </span>
                                            </div>

                                            {categoria.activo ? (
                                                <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-700">
                                                    <span className="size-1.5 rounded-full bg-[#247b50]" />
                                                    <span>Activa</span>
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200">
                                                    <span className="size-1.5 rounded-full bg-zinc-400" />
                                                    <span>Pausada</span>
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Card Footer CTA */}
                                    <div className="mt-3 pt-3 border-t border-zinc-100 flex items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleEditCategory(categoria.id)}
                                            className="inline-flex items-center gap-1.5 text-xs text-zinc-600 hover:text-zinc-950 transition-colors cursor-pointer"
                                        >
                                            <PencilSquareIcon className="w-3.5 h-3.5" />
                                            <span>Editar</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleViewProductsOfCategory(categoria.nombre)
                                            }
                                            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-900 hover:text-zinc-950 transition-colors cursor-pointer"
                                        >
                                            <span>Catálogo</span>
                                            <ChevronRightIcon className="w-3 h-3 text-zinc-500" />
                                        </button>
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
                                {filteredAndSortedItems.length === 1 ? 'categoría' : 'categorías'}
                            </span>

                            <label className="hidden sm:inline-flex items-center gap-1.5 border-l border-zinc-200 pl-3">
                                <span>Por página:</span>
                                <select
                                    aria-label="Categorías por página"
                                    value={rowsPerPage}
                                    onChange={(e) => {
                                        setRowsPerPage(Number(e.target.value));
                                        setPage(1);
                                    }}
                                    className="h-7 rounded border border-zinc-300 bg-white px-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-hidden cursor-pointer"
                                >
                                    <option value={6}>6</option>
                                    <option value={8}>8</option>
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                </select>
                            </label>
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    disabled={page === 1}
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
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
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

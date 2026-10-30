'use client';

import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { cn, useDisclosure } from '@heroui/react';
import {
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import {
    TagIcon,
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

export default function TableCategories({ categorias = [] }: TableCategoriesProps) {
    const router = useRouter();
    const { handleCategoryId, handleOpen } = categoryStore();
    const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

    // Filters, search & view state
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [contentFilter, setContentFilter] = useState<ContentFilter>('all');
    const [sortOption, setSortOption] = useState<SortOption>('nombre-asc');
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Operational Metrics calculation
    const stats = useMemo(() => {
        const totalCategorias = categorias.length;
        const activosCount = categorias.filter((c) => Boolean(c.activo)).length;
        const inactivosCount = totalCategorias - activosCount;
        const porcentajeActivos = totalCategorias > 0 ? Math.round((activosCount / totalCategorias) * 100) : 0;
        const totalProductos = categorias.reduce((acc, c) => acc + (c.productos?.length || 0), 0);
        const sinProductosCount = categorias.filter((c) => (c.productos?.length || 0) === 0).length;
        const promedioPorCategoria = totalCategorias > 0 ? (totalProductos / totalCategorias).toFixed(1) : '0';

        return {
            totalCategorias,
            activosCount,
            inactivosCount,
            porcentajeActivos,
            totalProductos,
            sinProductosCount,
            promedioPorCategoria,
        };
    }, [categorias]);

    // Filtering and sorting logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...categorias];

        // Search query filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((cat) => {
                const nombre = (cat.nombre || '').toLowerCase();
                const id = (cat.id || '').toLowerCase();
                return nombre.includes(q) || id.includes(q);
            });
        }

        // Status filter
        if (statusFilter === 'active') {
            result = result.filter((cat) => Boolean(cat.activo));
        } else if (statusFilter === 'inactive') {
            result = result.filter((cat) => !Boolean(cat.activo));
        }

        // Content filter (with or without products)
        if (contentFilter === 'with-products') {
            result = result.filter((cat) => (cat.productos?.length || 0) > 0);
        } else if (contentFilter === 'empty') {
            result = result.filter((cat) => (cat.productos?.length || 0) === 0);
        }

        // Sorting
        result.sort((a, b) => {
            if (sortOption === 'nombre-asc') {
                return a.nombre.localeCompare(b.nombre);
            }
            if (sortOption === 'nombre-desc') {
                return b.nombre.localeCompare(a.nombre);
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
    }, [categorias, searchQuery, statusFilter, contentFilter, sortOption]);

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
    const handleEditCategory = useCallback((id: string) => {
        router.push(`/dashboard/market/categorias/?id=${id}`);
        onOpen();
    }, [router, onOpen]);

    const handleDeleteCategory = useCallback((id: string) => {
        handleCategoryId(id);
        handleOpen(true);
    }, [handleCategoryId, handleOpen]);

    const handleCopyId = useCallback((id: string) => {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    }, []);

    const handleViewProductsOfCategory = useCallback((categoriaNombre: string) => {
        router.push(`/dashboard/market/products?search=${encodeURIComponent(categoriaNombre)}`);
    }, [router]);

    const hasActiveFilters =
        searchQuery !== '' ||
        statusFilter !== 'all' ||
        contentFilter !== 'all' ||
        sortOption !== 'nombre-asc';

    return (
        <div className="w-full space-y-6 pb-12 font-sans">
            {/* Modals */}
            <ModalDeleteCategoria />
            <ModalNewCategoryForm isOpen={isOpen} onOpenChange={onOpenChange} onClose={onClose} />

            {/* 1. Header: Page Title and Scope */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Categorías de Productos
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        Estructura de catálogo, agrupación comercial y distribución de productos para puntos de venta.
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setStatusFilter('all');
                                setContentFilter('all');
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
                        onClick={onOpen}
                        className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-stone-100 hover:bg-white text-stone-900 text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                    >
                        <PlusIcon className="w-4 h-4 stroke-[2.5]" />
                        <span>Nueva categoría</span>
                    </button>
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Total Categorías */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Total categorías
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {stats.totalCategorias}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.activosCount}</span> activas en catálogo
                        </p>
                    </div>
                </div>

                {/* Metric 2: Productos Clasificados */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Productos asociados
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-stone-100 tracking-tight tabular-nums font-mono">
                            {stats.totalProductos}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            {stats.promedioPorCategoria} productos promedio por categoría
                        </p>
                    </div>
                </div>

                {/* Metric 3: Cobertura Operativa */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Cobertura activa
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-stone-100 tracking-tight tabular-nums font-mono">
                            {stats.porcentajeActivos}%
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            {stats.inactivosCount} {stats.inactivosCount === 1 ? 'categoría pausada' : 'categorías pausadas'}
                        </p>
                    </div>
                </div>

                {/* Metric 4: Categorías sin productos */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Categorías sin productos
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className={cn(
                            'text-2xl sm:text-3xl font-bold tracking-tight tabular-nums font-mono',
                            stats.sinProductosCount > 0 ? 'text-amber-400' : 'text-stone-300'
                        )}>
                            {stats.sinProductosCount}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            {stats.sinProductosCount > 0 ? 'requieren asignar inventario' : 'todas tienen productos'}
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
                        placeholder="Buscar categoría por nombre o código..."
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
                    {/* Status Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por estado"
                        >
                            <FunnelIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>
                                {statusFilter === 'all'
                                    ? 'Todos los estados'
                                    : statusFilter === 'active'
                                    ? 'Solo activas'
                                    : 'Solo inactivas'}
                            </span>
                            <ChevronDownIcon className="w-3 h-3 text-stone-500" />
                        </MenuButton>
                        <MenuItems
                            transition
                            className="absolute right-0 z-30 mt-1 w-44 origin-top-right rounded-lg bg-stone-900 border border-stone-800 p-1 shadow-xl focus:outline-hidden text-xs transition data-closed:scale-95 data-closed:opacity-0"
                        >
                            <MenuItem>
                                {({ focus }) => (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStatusFilter('all');
                                            setPage(1);
                                        }}
                                        className={cn(
                                            'w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between cursor-pointer',
                                            focus ? 'bg-stone-800 text-white' : 'text-stone-300',
                                            statusFilter === 'all' && 'font-semibold text-white'
                                        )}
                                    >
                                        <span>Todos los estados</span>
                                        {statusFilter === 'all' && <CheckCircleIcon className="w-4 h-4 text-emerald-400" />}
                                    </button>
                                )}
                            </MenuItem>
                            <MenuItem>
                                {({ focus }) => (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStatusFilter('active');
                                            setPage(1);
                                        }}
                                        className={cn(
                                            'w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between cursor-pointer',
                                            focus ? 'bg-stone-800 text-white' : 'text-stone-300',
                                            statusFilter === 'active' && 'font-semibold text-white'
                                        )}
                                    >
                                        <span>Solo activas</span>
                                        {statusFilter === 'active' && <CheckCircleIcon className="w-4 h-4 text-emerald-400" />}
                                    </button>
                                )}
                            </MenuItem>
                            <MenuItem>
                                {({ focus }) => (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStatusFilter('inactive');
                                            setPage(1);
                                        }}
                                        className={cn(
                                            'w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between cursor-pointer',
                                            focus ? 'bg-stone-800 text-white' : 'text-stone-300',
                                            statusFilter === 'inactive' && 'font-semibold text-white'
                                        )}
                                    >
                                        <span>Solo inactivas</span>
                                        {statusFilter === 'inactive' && <CheckCircleIcon className="w-4 h-4 text-emerald-400" />}
                                    </button>
                                )}
                            </MenuItem>
                        </MenuItems>
                    </Menu>

                    {/* Content Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por contenido"
                        >
                            <ShoppingBagIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>
                                {contentFilter === 'all'
                                    ? 'Todo contenido'
                                    : contentFilter === 'with-products'
                                    ? 'Con productos'
                                    : 'Sin productos'}
                            </span>
                            <ChevronDownIcon className="w-3 h-3 text-stone-500" />
                        </MenuButton>
                        <MenuItems
                            transition
                            className="absolute right-0 z-30 mt-1 w-44 origin-top-right rounded-lg bg-stone-900 border border-stone-800 p-1 shadow-xl focus:outline-hidden text-xs transition data-closed:scale-95 data-closed:opacity-0"
                        >
                            <MenuItem>
                                {({ focus }) => (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setContentFilter('all');
                                            setPage(1);
                                        }}
                                        className={cn(
                                            'w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between cursor-pointer',
                                            focus ? 'bg-stone-800 text-white' : 'text-stone-300',
                                            contentFilter === 'all' && 'font-semibold text-white'
                                        )}
                                    >
                                        <span>Todo contenido</span>
                                        {contentFilter === 'all' && <CheckCircleIcon className="w-4 h-4 text-emerald-400" />}
                                    </button>
                                )}
                            </MenuItem>
                            <MenuItem>
                                {({ focus }) => (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setContentFilter('with-products');
                                            setPage(1);
                                        }}
                                        className={cn(
                                            'w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between cursor-pointer',
                                            focus ? 'bg-stone-800 text-white' : 'text-stone-300',
                                            contentFilter === 'with-products' && 'font-semibold text-white'
                                        )}
                                    >
                                        <span>Con productos</span>
                                        {contentFilter === 'with-products' && <CheckCircleIcon className="w-4 h-4 text-emerald-400" />}
                                    </button>
                                )}
                            </MenuItem>
                            <MenuItem>
                                {({ focus }) => (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setContentFilter('empty');
                                            setPage(1);
                                        }}
                                        className={cn(
                                            'w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between cursor-pointer',
                                            focus ? 'bg-stone-800 text-white' : 'text-stone-300',
                                            contentFilter === 'empty' && 'font-semibold text-white'
                                        )}
                                    >
                                        <span>Sin productos (vacías)</span>
                                        {contentFilter === 'empty' && <CheckCircleIcon className="w-4 h-4 text-emerald-400" />}
                                    </button>
                                )}
                            </MenuItem>
                        </MenuItems>
                    </Menu>

                    {/* Sort Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Ordenar categorías"
                        >
                            <span>
                                {sortOption === 'nombre-asc' && 'Nombre (A - Z)'}
                                {sortOption === 'nombre-desc' && 'Nombre (Z - A)'}
                                {sortOption === 'productos-desc' && 'Más productos'}
                                {sortOption === 'productos-asc' && 'Menos productos'}
                                {sortOption === 'estado-asc' && 'Activas primero'}
                            </span>
                            <ChevronDownIcon className="w-3 h-3 text-stone-500" />
                        </MenuButton>
                        <MenuItems
                            transition
                            className="absolute right-0 z-30 mt-1 w-48 origin-top-right rounded-lg bg-stone-900 border border-stone-800 p-1 shadow-xl focus:outline-hidden text-xs transition data-closed:scale-95 data-closed:opacity-0"
                        >
                            {[
                                { key: 'nombre-asc', label: 'Nombre (A - Z)' },
                                { key: 'nombre-desc', label: 'Nombre (Z - A)' },
                                { key: 'productos-desc', label: 'Más productos' },
                                { key: 'productos-asc', label: 'Menos productos' },
                                { key: 'estado-asc', label: 'Activas primero' },
                            ].map((opt) => (
                                <MenuItem key={opt.key}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => setSortOption(opt.key as SortOption)}
                                            className={cn(
                                                'w-full text-left px-2.5 py-1.5 rounded-md flex items-center justify-between cursor-pointer',
                                                focus ? 'bg-stone-800 text-white' : 'text-stone-300',
                                                sortOption === opt.key && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {sortOption === opt.key && <CheckCircleIcon className="w-4 h-4 text-emerald-400" />}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* View Switcher: Table vs Grid */}
                    <div className="flex items-center rounded-lg border border-stone-800 bg-stone-900 p-0.5">
                        <button
                            type="button"
                            onClick={() => setViewMode('table')}
                            className={cn(
                                'p-1.5 rounded-md transition-colors cursor-pointer',
                                viewMode === 'table'
                                    ? 'bg-stone-800 text-stone-100 shadow-xs'
                                    : 'text-stone-400 hover:text-stone-200'
                            )}
                            title="Vista en tabla"
                            aria-label="Vista en tabla"
                        >
                            <ListBulletIcon className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            className={cn(
                                'p-1.5 rounded-md transition-colors cursor-pointer',
                                viewMode === 'grid'
                                    ? 'bg-stone-800 text-stone-100 shadow-xs'
                                    : 'text-stone-400 hover:text-stone-200'
                            )}
                            title="Vista en cuadrícula"
                            aria-label="Vista en cuadrícula"
                        >
                            <Squares2X2Icon className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>

            {/* 4. Main Content Area */}
            {filteredAndSortedItems.length === 0 ? (
                /* Empty State */
                <div className="rounded-xl border border-stone-800 bg-stone-900/50 p-12 text-center">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-stone-800/80 border border-stone-700/60 text-stone-400">
                        <ArchiveBoxXMarkIcon className="w-6 h-6" />
                    </div>
                    <h3 className="mt-4 text-sm font-semibold text-stone-200">
                        No se encontraron categorías
                    </h3>
                    <p className="mt-1 text-xs text-stone-400 max-w-sm mx-auto leading-relaxed">
                        No hay registros que coincidan con los criterios de búsqueda o filtros aplicados.
                    </p>
                    {hasActiveFilters && (
                        <div className="mt-4">
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery('');
                                    setStatusFilter('all');
                                    setContentFilter('all');
                                    setSortOption('nombre-asc');
                                    setPage(1);
                                }}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-stone-700 bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-medium transition-colors cursor-pointer"
                            >
                                <ArrowPathIcon className="w-3.5 h-3.5" />
                                <span>Limpiar filtros</span>
                            </button>
                        </div>
                    )}
                </div>
            ) : viewMode === 'table' ? (
                /* Table View */
                <div className="border border-stone-800 rounded-xl overflow-hidden bg-stone-900/60 shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-stone-800 bg-stone-900/90 text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                                    <th className="py-3 px-4">Categoría</th>
                                    <th className="py-3 px-4">Identificador</th>
                                    <th className="py-3 px-4 text-center">Productos Asociados</th>
                                    <th className="py-3 px-4 text-center">Estado</th>
                                    <th className="py-3 px-4 text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-800/70 text-xs">
                                {paginatedItems.map((categoria) => {
                                    const prodCount = categoria.productos?.length || 0;
                                    const initial = categoria.nombre ? categoria.nombre.charAt(0).toUpperCase() : '?';

                                    return (
                                        <tr
                                            key={categoria.id}
                                            className="hover:bg-stone-800/40 transition-colors duration-150"
                                        >
                                            {/* Column: Categoría */}
                                            <td className="py-3.5 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-stone-800 border border-stone-700/60 text-stone-200 font-bold text-sm select-none">
                                                        {initial}
                                                    </div>
                                                    <div className="flex flex-col min-w-0">
                                                        <span className="font-semibold text-stone-100 text-sm capitalize truncate">
                                                            {categoria.nombre}
                                                        </span>
                                                        <span className="text-[11px] text-stone-500 font-normal truncate">
                                                            {prodCount > 0
                                                                ? `${prodCount} ${prodCount === 1 ? 'producto activo' : 'productos en catálogo'}`
                                                                : 'Sin productos vinculados'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Column: Identificador */}
                                            <td className="py-3.5 px-4">
                                                <div className="inline-flex items-center gap-1.5 font-mono text-xs text-stone-400 bg-stone-950/60 px-2 py-1 rounded-md border border-stone-800">
                                                    <span>#{categoria.id.slice(0, 8)}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopyId(categoria.id)}
                                                        className="text-stone-500 hover:text-stone-300 transition-colors p-0.5 rounded cursor-pointer"
                                                        title="Copiar ID completo"
                                                        aria-label="Copiar ID completo"
                                                    >
                                                        {copiedId === categoria.id ? (
                                                            <ClipboardDocumentCheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>

                                            {/* Column: Productos Asociados */}
                                            <td className="py-3.5 px-4 text-center">
                                                {prodCount > 0 ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium font-mono tabular-nums bg-stone-800/80 text-stone-200 border border-stone-700/60">
                                                        <ShoppingBagIcon className="w-3.5 h-3.5 text-stone-400" />
                                                        <span>{prodCount}</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium text-amber-400/90 bg-amber-950/30 border border-amber-900/40">
                                                        <span>0 ítems</span>
                                                    </span>
                                                )}
                                            </td>

                                            {/* Column: Estado */}
                                            <td className="py-3.5 px-4 text-center">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border',
                                                        categoria.activo
                                                            ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
                                                            : 'bg-stone-800/60 text-stone-400 border-stone-700/60'
                                                    )}
                                                >
                                                    <span
                                                        className={cn(
                                                            'size-1.5 rounded-full',
                                                            categoria.activo ? 'bg-emerald-400' : 'bg-stone-500'
                                                        )}
                                                    />
                                                    <span>{categoria.activo ? 'Activo' : 'Inactivo'}</span>
                                                </span>
                                            </td>

                                            {/* Column: Acciones */}
                                            <td className="py-3.5 px-4 text-right">
                                                <Menu as="div" className="relative inline-block text-left">
                                                    <MenuButton
                                                        className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-100 transition-colors focus:outline-hidden cursor-pointer"
                                                        aria-label="Acciones de categoría"
                                                    >
                                                        <span className="sr-only">Acciones</span>
                                                        <span className="text-base font-bold leading-none select-none">···</span>
                                                    </MenuButton>
                                                    <MenuItems
                                                        transition
                                                        className="absolute right-0 z-30 mt-1 w-48 origin-top-right rounded-xl bg-stone-900 border border-stone-800 p-1.5 shadow-2xl focus:outline-hidden text-xs transition data-closed:scale-95 data-closed:opacity-0"
                                                    >
                                                        <MenuItem>
                                                            {({ focus }) => (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleEditCategory(categoria.id)}
                                                                    className={cn(
                                                                        'w-full text-left px-2.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer transition-colors',
                                                                        focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300'
                                                                    )}
                                                                >
                                                                    <PencilSquareIcon className="w-4 h-4 text-stone-400" />
                                                                    <span>Editar categoría</span>
                                                                </button>
                                                            )}
                                                        </MenuItem>
                                                        <MenuItem>
                                                            {({ focus }) => (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleViewProductsOfCategory(categoria.nombre)}
                                                                    className={cn(
                                                                        'w-full text-left px-2.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer transition-colors',
                                                                        focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300'
                                                                    )}
                                                                >
                                                                    <ArrowTopRightOnSquareIcon className="w-4 h-4 text-stone-400" />
                                                                    <span>Ver productos ({prodCount})</span>
                                                                </button>
                                                            )}
                                                        </MenuItem>
                                                        <div className="my-1 border-t border-stone-800" />
                                                        <MenuItem>
                                                            {({ focus }) => (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDeleteCategory(categoria.id)}
                                                                    className={cn(
                                                                        'w-full text-left px-2.5 py-2 rounded-lg flex items-center gap-2 cursor-pointer transition-colors text-rose-400',
                                                                        focus ? 'bg-rose-950/40 text-rose-300' : ''
                                                                    )}
                                                                >
                                                                    <TrashIcon className="w-4 h-4 text-rose-400" />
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
                        </table>
                    </div>
                </div>
            ) : (
                /* Grid Cards View */
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {paginatedItems.map((categoria) => {
                        const prodCount = categoria.productos?.length || 0;
                        const initial = categoria.nombre ? categoria.nombre.charAt(0).toUpperCase() : '?';

                        return (
                            <div
                                key={categoria.id}
                                className="rounded-xl border border-stone-800 bg-stone-900/90 hover:border-stone-700/90 p-5 flex flex-col justify-between transition-all duration-150 shadow-xs group"
                            >
                                {/* Card Header */}
                                <div>
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-stone-800 border border-stone-700/60 text-stone-200 font-bold text-base select-none">
                                                {initial}
                                            </div>
                                            <div className="flex flex-col min-w-0">
                                                <h3 className="font-semibold text-stone-100 text-sm capitalize truncate group-hover:text-white transition-colors">
                                                    {categoria.nombre}
                                                </h3>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopyId(categoria.id)}
                                                    className="inline-flex items-center gap-1 font-mono text-[11px] text-stone-500 hover:text-stone-300 transition-colors text-left cursor-pointer"
                                                    title="Copiar ID"
                                                >
                                                    <span>#{categoria.id.slice(0, 8)}</span>
                                                    {copiedId === categoria.id ? (
                                                        <ClipboardDocumentCheckIcon className="w-3 h-3 text-emerald-400" />
                                                    ) : (
                                                        <DocumentDuplicateIcon className="w-3 h-3" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        <Menu as="div" className="relative inline-block text-left shrink-0">
                                            <MenuButton
                                                className="h-8 w-8 inline-flex items-center justify-center rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-100 transition-colors focus:outline-hidden cursor-pointer"
                                                aria-label="Acciones"
                                            >
                                                <span className="text-base font-bold leading-none select-none">···</span>
                                            </MenuButton>
                                            <MenuItems
                                                transition
                                                className="absolute right-0 z-30 mt-1 w-44 origin-top-right rounded-xl bg-stone-900 border border-stone-800 p-1.5 shadow-2xl focus:outline-hidden text-xs transition data-closed:scale-95 data-closed:opacity-0"
                                            >
                                                <MenuItem>
                                                    {({ focus }) => (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleEditCategory(categoria.id)}
                                                            className={cn(
                                                                'w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer transition-colors',
                                                                focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300'
                                                            )}
                                                        >
                                                            <PencilSquareIcon className="w-3.5 h-3.5 text-stone-400" />
                                                            <span>Editar</span>
                                                        </button>
                                                    )}
                                                </MenuItem>
                                                <MenuItem>
                                                    {({ focus }) => (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleViewProductsOfCategory(categoria.nombre)}
                                                            className={cn(
                                                                'w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer transition-colors',
                                                                focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300'
                                                            )}
                                                        >
                                                            <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-stone-400" />
                                                            <span>Ver productos</span>
                                                        </button>
                                                    )}
                                                </MenuItem>
                                                <div className="my-1 border-t border-stone-800" />
                                                <MenuItem>
                                                    {({ focus }) => (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteCategory(categoria.id)}
                                                            className={cn(
                                                                'w-full text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 cursor-pointer transition-colors text-rose-400',
                                                                focus ? 'bg-rose-950/40 text-rose-300' : ''
                                                            )}
                                                        >
                                                            <TrashIcon className="w-3.5 h-3.5 text-rose-400" />
                                                            <span>Eliminar</span>
                                                        </button>
                                                    )}
                                                </MenuItem>
                                            </MenuItems>
                                        </Menu>
                                    </div>

                                    {/* Card Info Details */}
                                    <div className="mt-4 pt-3 border-t border-stone-800/80 flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-1.5 text-stone-400">
                                            <ShoppingBagIcon className="w-4 h-4 text-stone-500" />
                                            <span>
                                                <strong className="text-stone-200 font-mono">{prodCount}</strong>{' '}
                                                {prodCount === 1 ? 'producto' : 'productos'}
                                            </span>
                                        </div>

                                        <span
                                            className={cn(
                                                'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border',
                                                categoria.activo
                                                    ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
                                                    : 'bg-stone-800/60 text-stone-400 border-stone-700/60'
                                            )}
                                        >
                                            <span
                                                className={cn(
                                                    'size-1.5 rounded-full',
                                                    categoria.activo ? 'bg-emerald-400' : 'bg-stone-500'
                                                )}
                                            />
                                            <span>{categoria.activo ? 'Activa' : 'Pausada'}</span>
                                        </span>
                                    </div>
                                </div>

                                {/* Card Footer CTA */}
                                <div className="mt-4 pt-3 border-t border-stone-800/80 flex items-center justify-between gap-2">
                                    <button
                                        type="button"
                                        onClick={() => handleEditCategory(categoria.id)}
                                        className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                                    >
                                        <PencilSquareIcon className="w-3.5 h-3.5" />
                                        <span>Editar</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => handleViewProductsOfCategory(categoria.nombre)}
                                        className="inline-flex items-center gap-1 text-xs font-medium text-stone-300 hover:text-white transition-colors cursor-pointer"
                                    >
                                        <span>Catálogo</span>
                                        <ChevronRightIcon className="w-3 h-3 text-stone-500" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* 5. Pagination Bar */}
            {filteredAndSortedItems.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-stone-800/80 pt-4 text-xs text-stone-400">
                    <div className="flex items-center gap-3">
                        <span>
                            Mostrando <span className="font-semibold text-stone-200">{paginatedItems.length}</span> de{' '}
                            <span className="font-semibold text-stone-200">{filteredAndSortedItems.length}</span> categorías
                        </span>

                        <div className="flex items-center gap-1.5 border-l border-stone-800 pl-3">
                            <span>Filas:</span>
                            <select
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="h-7 rounded border border-stone-800 bg-stone-900 px-2 text-xs text-stone-200 focus:border-stone-600 focus:outline-hidden cursor-pointer"
                            >
                                <option value={6}>6</option>
                                <option value={8}>8</option>
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center gap-1">
                        <button
                            type="button"
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            disabled={page === 1}
                            className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            aria-label="Página anterior"
                        >
                            <ChevronLeftIcon className="w-4 h-4" />
                        </button>

                        <span className="px-3 py-1 text-xs text-stone-300 font-mono">
                            {page} / {totalPages}
                        </span>

                        <button
                            type="button"
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            disabled={page === totalPages}
                            className="inline-flex items-center justify-center h-8 w-8 rounded-lg border border-stone-800 bg-stone-900 text-stone-300 hover:bg-stone-800 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            aria-label="Página siguiente"
                        >
                            <ChevronRightIcon className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

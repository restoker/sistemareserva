'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { cn, useDisclosure } from '@heroui/react';
import {
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import {
    BuildingStorefrontIcon,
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
    CheckCircleIcon,
    ClipboardDocumentCheckIcon,
    DocumentDuplicateIcon,
} from '@heroicons/react/24/outline';
import { lugarStore } from '@/store/lugarStore';
import { Lugar } from '@/interfaces';
import ModalNewLugarForm from './ModalNewLugarForm';
import ModalDeleteLugar from './ModalDeleteLugar';

interface TableLugarProps {
    lugares: Lugar[];
}

type StatusFilter = 'all' | 'active' | 'inactive';
type SortOption =
    | 'nombre-asc'
    | 'nombre-desc'
    | 'productos-desc'
    | 'productos-asc'
    | 'estado-asc';

const NUMBER_FORMAT = new Intl.NumberFormat('es-PE');

const SORT_LABELS: Record<SortOption, string> = {
    'nombre-asc': 'Nombre (A – Z)',
    'nombre-desc': 'Nombre (Z – A)',
    'productos-desc': 'Mayor catálogo',
    'productos-asc': 'Menor catálogo',
    'estado-asc': 'Activos primero',
};

export default function TableLugar({ lugares = [] }: TableLugarProps) {
    const { handleLugarId, handleOpen } = lugarStore();
    const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

    const [editingLugar, setEditingLugar] = useState<Lugar | null>(null);
    const [modalSession, setModalSession] = useState(0);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [sortOption, setSortOption] = useState<SortOption>('nombre-asc');
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Search-scoped items to compute live counts on the underline status tabs
    const searchScopedItems = useMemo(() => {
        if (!searchQuery.trim()) return lugares;
        const q = searchQuery.toLowerCase().trim();
        return lugares.filter((lugar) => {
            const nombre = (lugar.nombre || '').toLowerCase();
            const id = (lugar.id || '').toLowerCase();
            return nombre.includes(q) || id.includes(q);
        });
    }, [lugares, searchQuery]);

    const statusTabCounts = useMemo(() => {
        let active = 0;
        let inactive = 0;
        for (const l of searchScopedItems) {
            if (l.activo) active += 1;
            else inactive += 1;
        }
        return {
            all: searchScopedItems.length,
            active,
            inactive,
        };
    }, [searchScopedItems]);

    // Filtering and sorting logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...searchScopedItems];

        if (statusFilter === 'active') {
            result = result.filter((lugar) => Boolean(lugar.activo));
        } else if (statusFilter === 'inactive') {
            result = result.filter((lugar) => !Boolean(lugar.activo));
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
    }, [searchScopedItems, statusFilter, sortOption]);

    // Operational KPIs reconciled from the current filtered view
    const stats = useMemo(() => {
        const totalLugares = filteredAndSortedItems.length;
        let activosCount = 0;
        let totalProductos = 0;
        let productosActivos = 0;
        let conCatalogoCount = 0;
        let maxProductosPorLugar = 0;

        for (const l of filteredAndSortedItems) {
            if (l.activo) activosCount += 1;
            const prods = l.productos ?? [];
            const count = prods.length;
            if (count > 0) conCatalogoCount += 1;
            if (count > maxProductosPorLugar) maxProductosPorLugar = count;
            totalProductos += count;
            for (const p of prods) {
                if (p.activo !== false) productosActivos += 1;
            }
        }

        const inactivosCount = totalLugares - activosCount;
        const porcentajeActivos =
            totalLugares > 0 ? Math.round((activosCount / totalLugares) * 100) : 0;

        return {
            totalLugares,
            activosCount,
            inactivosCount,
            porcentajeActivos,
            totalProductos,
            productosActivos,
            conCatalogoCount,
            maxProductosPorLugar,
        };
    }, [filteredAndSortedItems]);

    // Pagination calculations
    const totalPages = Math.ceil(filteredAndSortedItems.length / rowsPerPage) || 1;
    const currentPage = Math.min(page, totalPages);

    const paginatedItems = useMemo(() => {
        const start = (currentPage - 1) * rowsPerPage;
        return filteredAndSortedItems.slice(start, start + rowsPerPage);
    }, [filteredAndSortedItems, currentPage, rowsPerPage]);

    // Page-level totals for table footer arithmetic reconciliation
    const pageTotals = useMemo(() => {
        let productos = 0;
        let productosActivos = 0;
        for (const l of paginatedItems) {
            const prods = l.productos ?? [];
            productos += prods.length;
            for (const p of prods) {
                if (p.activo !== false) productosActivos += 1;
            }
        }
        return { productos, productosActivos };
    }, [paginatedItems]);

    // Handlers
    const handleEditLugar = useCallback(
        (lugar: Lugar) => {
            setEditingLugar(lugar);
            setModalSession((prev) => prev + 1);
            onOpen();
        },
        [onOpen]
    );

    const handleDeleteLugar = useCallback(
        (id: string) => {
            handleLugarId(id);
            handleOpen(true);
        },
        [handleLugarId, handleOpen]
    );

    const handleCreateNew = useCallback(() => {
        setEditingLugar(null);
        setModalSession((prev) => prev + 1);
        onOpen();
    }, [onOpen]);

    const handleCopyId = useCallback((id: string) => {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    }, []);

    const handleResetFilters = useCallback(() => {
        setSearchQuery('');
        setStatusFilter('all');
        setSortOption('nombre-asc');
        setPage(1);
    }, []);

    const toggleNameSort = useCallback(() => {
        setSortOption((prev) => (prev === 'nombre-asc' ? 'nombre-desc' : 'nombre-asc'));
        setPage(1);
    }, []);

    const toggleProductsSort = useCallback(() => {
        setSortOption((prev) =>
            prev === 'productos-desc' ? 'productos-asc' : 'productos-desc'
        );
        setPage(1);
    }, []);

    const hasActiveFilters =
        searchQuery.trim() !== '' ||
        statusFilter !== 'all' ||
        sortOption !== 'nombre-asc';

    const statusTabs: { id: StatusFilter; label: string; count: number }[] = [
        { id: 'all', label: 'Todos', count: statusTabCounts.all },
        { id: 'active', label: 'Activos', count: statusTabCounts.active },
        { id: 'inactive', label: 'Inactivos', count: statusTabCounts.inactive },
    ];

    return (
        <div className="w-full space-y-5 pb-10 font-sans text-zinc-950">
            {/* Modal Dialogs */}
            <ModalDeleteLugar />
            <ModalNewLugarForm
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                onClose={onClose}
                lugar={editingLugar}
                sessionKey={modalSession}
            />

            {/* 1. Header: Breadcrumb, Noun Title, Live Operational Finding & Primary Action */}
            <header className="space-y-2 border-b border-zinc-200 pb-5">
                <nav
                    aria-label="Ruta de navegación"
                    className="flex items-center gap-1.5 text-xs text-zinc-600"
                >
                    <Link
                        href="/dashboard/market"
                        className="hover:text-zinc-950 transition-colors"
                    >
                        Market
                    </Link>
                    <span className="text-zinc-400" aria-hidden="true">
                        /
                    </span>
                    <span className="text-zinc-900 font-medium">Lugares de venta</span>
                </nav>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Puntos de venta
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed tabular-nums">
                            {stats.totalLugares > 0 ? (
                                <>
                                    <span className="font-medium text-zinc-950">
                                        {NUMBER_FORMAT.format(stats.activosCount)}
                                    </span>{' '}
                                    de{' '}
                                    <span className="font-medium text-zinc-950">
                                        {NUMBER_FORMAT.format(stats.totalLugares)}
                                    </span>{' '}
                                    {stats.totalLugares === 1 ? 'punto operativo' : 'puntos operativos'}{' '}
                                    ({stats.porcentajeActivos}%) con{' '}
                                    <span className="font-medium text-zinc-950">
                                        {NUMBER_FORMAT.format(stats.totalProductos)}
                                    </span>{' '}
                                    {stats.totalProductos === 1
                                        ? 'producto vinculado'
                                        : 'productos vinculados'}
                                    {stats.inactivosCount > 0
                                        ? ` · ${stats.inactivosCount} fuera de servicio.`
                                        : ' · Toda la red comercial habilitada.'}
                                </>
                            ) : (
                                'Sin puntos de venta coincidentes para los criterios seleccionados.'
                            )}
                        </p>
                    </div>

                    <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                        <button
                            type="button"
                            onClick={handleCreateNew}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                            <PlusIcon className="w-4 h-4 stroke-2" />
                            <span>Nuevo punto de venta</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. Divided Operational KPI Strip (Achromatic ledger: lead figure first, single data hue) */}
            <section
                aria-label="Resumen operativo de puntos de venta"
                className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200"
            >
                {/* Metric 1: Lead Answer Figure — Puntos operativos */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Puntos operativos
                    </span>
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight">
                            {NUMBER_FORMAT.format(stats.activosCount)}
                        </span>
                        <span className="text-xs text-zinc-600">
                            / {NUMBER_FORMAT.format(stats.totalLugares)}
                        </span>
                    </div>
                    <div className="space-y-1.5">
                        <div className="w-full h-1 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-[#1d5fbf] transition-[width] duration-200"
                                style={{ width: `${stats.porcentajeActivos}%` }}
                            />
                        </div>
                        <p className="text-xs text-zinc-600 tabular-nums">
                            <span className="font-medium text-zinc-900">
                                {stats.porcentajeActivos}%
                            </span>{' '}
                            habilitados para órdenes
                        </p>
                    </div>
                </div>

                {/* Metric 2: Total registrados */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Total registrados
                    </span>
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight">
                            {NUMBER_FORMAT.format(stats.totalLugares)}
                        </span>
                        <span className="text-xs text-zinc-600">
                            {stats.totalLugares === 1 ? 'ubicación' : 'ubicaciones'}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        {NUMBER_FORMAT.format(stats.conCatalogoCount)} con catálogo asignado
                    </p>
                </div>

                {/* Metric 3: Fuera de servicio (Amber only when > 0, neutral on 0) */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Fuera de servicio
                    </span>
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span
                            className={cn(
                                'text-xl sm:text-2xl font-semibold tracking-tight',
                                stats.inactivosCount > 0
                                    ? 'text-amber-800'
                                    : 'text-zinc-950'
                            )}
                        >
                            {NUMBER_FORMAT.format(stats.inactivosCount)}
                        </span>
                        <span className="text-xs text-zinc-600">
                            {stats.inactivosCount === 1 ? 'punto' : 'puntos'}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600">
                        {stats.inactivosCount > 0
                            ? 'Pausados para facturación y venta'
                            : 'Sin ubicaciones pausadas'}
                    </p>
                </div>

                {/* Metric 4: Catálogo vinculado */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Catálogo vinculado
                    </span>
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight">
                            {NUMBER_FORMAT.format(stats.totalProductos)}
                        </span>
                        <span className="text-xs text-zinc-600">
                            {stats.totalProductos === 1 ? 'producto' : 'productos'}
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        <span className="font-medium text-zinc-900">
                            {NUMBER_FORMAT.format(stats.productosActivos)}
                        </span>{' '}
                        activos en esta vista
                    </p>
                </div>
            </section>

            {/* 3. Underline State Tabs + Search & Secondary Filters Toolbar */}
            <div className="space-y-3">
                {/* Underline Tabs for Operational Status */}
                <div
                    role="tablist"
                    aria-label="Filtrar por estado operativo"
                    className="flex items-center gap-5 border-b border-zinc-200 overflow-x-auto"
                >
                    {statusTabs.map((tab) => {
                        const isActive = statusFilter === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => {
                                    setStatusFilter(tab.id);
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
                                        isActive ? 'text-zinc-900' : 'text-zinc-600'
                                    )}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Search & Filter Controls */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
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
                            aria-label="Buscar por nombre o ID de punto de venta"
                            placeholder="Buscar por nombre o ID de punto de venta..."
                            className="w-full h-9 pl-9 pr-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-md text-xs text-zinc-950 placeholder:text-zinc-600 focus:outline-hidden transition-colors"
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

                    {/* Right Cluster: Sort, Reset & View Switcher */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {/* Sort Order Menu */}
                        <Menu as="div" className="relative inline-block text-left">
                            <MenuButton
                                className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 font-medium text-xs rounded-md px-2.5 transition-colors inline-flex items-center gap-1.5 focus:outline-hidden cursor-pointer"
                                aria-label="Ordenar lugares"
                            >
                                <span className="text-zinc-600 font-normal">Ordenar:</span>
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

            {/* 4. Main Operational Data View (Empty vs Table vs Grid) */}
            {filteredAndSortedItems.length === 0 ? (
                <section
                    aria-label="Estado sin resultados"
                    className="rounded-lg border border-dashed border-zinc-300 bg-white py-14 px-6 text-center"
                >
                    <BuildingStorefrontIcon className="w-8 h-8 mx-auto text-zinc-400 stroke-1" />
                    <h2 className="mt-3 text-sm font-semibold text-zinc-950">
                        No se encontraron puntos de venta
                    </h2>
                    <p className="mt-1 text-xs text-zinc-600 max-w-sm mx-auto leading-relaxed">
                        {hasActiveFilters
                            ? 'No hay resultados que coincidan con los filtros aplicados.'
                            : 'Aún no hay puntos de venta registrados en el hotel.'}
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
                                onClick={handleCreateNew}
                                className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors cursor-pointer"
                            >
                                <PlusIcon className="w-3.5 h-3.5" />
                                <span>Crear primer punto</span>
                            </button>
                        )}
                    </div>
                </section>
            ) : viewMode === 'table' ? (
                <section
                    aria-label="Listado de puntos de venta"
                    className="rounded-lg border border-zinc-200 bg-white overflow-hidden"
                >
                    {/* Mobile two-line list (< sm) */}
                    <div className="sm:hidden divide-y divide-zinc-100">
                        {paginatedItems.map((lugar) => {
                            const prods = lugar.productos ?? [];
                            const prodCount = prods.length;
                            const activeProds = prods.filter((p) => p.activo !== false).length;
                            const shortId =
                                lugar.id.length > 8
                                    ? lugar.id.slice(-6).toUpperCase()
                                    : lugar.id;

                            return (
                                <div key={lugar.id} className="p-4 space-y-2.5">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            {lugar.imagen ? (
                                                <img
                                                    src={lugar.imagen}
                                                    alt={lugar.nombre}
                                                    className="size-9 rounded-md object-cover border border-zinc-200 bg-zinc-50 shrink-0"
                                                />
                                            ) : (
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-xs select-none">
                                                    {lugar.nombre.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-zinc-950 truncate">
                                                    {lugar.nombre}
                                                </p>
                                                <p className="text-xs text-zinc-600 truncate tabular-nums">
                                                    ID-{shortId} ·{' '}
                                                    {NUMBER_FORMAT.format(prodCount)}{' '}
                                                    {prodCount === 1 ? 'producto' : 'productos'}
                                                    {prodCount > 0 ? ` (${activeProds} activos)` : ''}
                                                </p>
                                            </div>
                                        </div>

                                        {lugar.activo ? (
                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-800 shrink-0">
                                                <span className="size-1.5 rounded-full bg-[#247b50] shrink-0" />
                                                <span>Activo</span>
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200 shrink-0">
                                                <span className="size-1.5 rounded-full bg-zinc-400 shrink-0" />
                                                <span>Inactivo</span>
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <button
                                            type="button"
                                            onClick={() => handleCopyId(lugar.id)}
                                            className="inline-flex items-center gap-1 text-xs text-zinc-600 hover:text-zinc-950 transition-colors cursor-pointer"
                                        >
                                            {copiedId === lugar.id ? (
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
                                                onClick={() => handleEditLugar(lugar)}
                                                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-medium cursor-pointer"
                                            >
                                                <PencilSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>Editar</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteLugar(lugar.id)}
                                                aria-label={`Eliminar ${lugar.nombre}`}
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
                                            <span>Punto de venta</span>
                                            {sortOption === 'nombre-asc' && (
                                                <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                            {sortOption === 'nombre-desc' && (
                                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium">Estado</th>
                                    <th className="py-3 px-4 font-medium text-right">
                                        <button
                                            type="button"
                                            onClick={toggleProductsSort}
                                            className="inline-flex items-center justify-end gap-1 hover:text-zinc-950 transition-colors cursor-pointer ml-auto"
                                        >
                                            <span>Catálogo vinculado</span>
                                            {sortOption === 'productos-asc' && (
                                                <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                            {sortOption === 'productos-desc' && (
                                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium text-right">Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-zinc-100 text-xs">
                                {paginatedItems.map((lugar) => {
                                    const prods = lugar.productos ?? [];
                                    const prodCount = prods.length;
                                    const activeProds = prods.filter(
                                        (p) => p.activo !== false
                                    ).length;
                                    const shortId =
                                        lugar.id.length > 8
                                            ? lugar.id.slice(-6).toUpperCase()
                                            : lugar.id;
                                    const barRatio =
                                        stats.maxProductosPorLugar > 0
                                            ? Math.round(
                                                  (prodCount / stats.maxProductosPorLugar) * 100
                                              )
                                            : 0;
                                    const catalogShare =
                                        stats.totalProductos > 0
                                            ? Math.round((prodCount / stats.totalProductos) * 100)
                                            : 0;

                                    return (
                                        <tr
                                            key={lugar.id}
                                            className="hover:bg-zinc-50 transition-colors"
                                        >
                                            {/* 1. Punto de venta (Media, Name, Short ID + copy) */}
                                            <td className="py-3 px-4 align-middle">
                                                <div className="flex items-center gap-3 min-w-[220px]">
                                                    {lugar.imagen ? (
                                                        <img
                                                            src={lugar.imagen}
                                                            alt={lugar.nombre}
                                                            className="size-10 rounded-md object-cover border border-zinc-200 bg-zinc-50 shrink-0"
                                                        />
                                                    ) : (
                                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-sm select-none">
                                                            {lugar.nombre.charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleEditLugar(lugar)
                                                            }
                                                            className="block font-medium text-zinc-950 hover:underline underline-offset-2 text-sm truncate max-w-[300px] text-left cursor-pointer"
                                                        >
                                                            {lugar.nombre}
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopyId(lugar.id)}
                                                            title="Copiar ID completo"
                                                            className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-zinc-600 hover:text-zinc-950 transition-colors cursor-pointer tabular-nums"
                                                        >
                                                            <span>ID-{shortId}</span>
                                                            {copiedId === lugar.id ? (
                                                                <ClipboardDocumentCheckIcon className="w-3 h-3 text-[#247b50]" />
                                                            ) : (
                                                                <DocumentDuplicateIcon className="w-3 h-3 text-zinc-500" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 2. Estado */}
                                            <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                {lugar.activo ? (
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

                                            {/* 3. Catálogo vinculado (Right-aligned tabular + thin proportional share bar) */}
                                            <td className="py-3 px-4 align-middle text-right tabular-nums whitespace-nowrap">
                                                <div className="inline-flex flex-col items-end gap-1 min-w-[140px]">
                                                    <div className="flex items-baseline justify-end gap-1">
                                                        <span className="text-sm font-semibold text-zinc-950">
                                                            {NUMBER_FORMAT.format(prodCount)}
                                                        </span>
                                                        <span className="text-[11px] text-zinc-600">
                                                            {prodCount === 1
                                                                ? 'producto'
                                                                : 'productos'}
                                                        </span>
                                                    </div>
                                                    {stats.maxProductosPorLugar > 0 && (
                                                        <div className="w-28 h-0.5 rounded-full bg-zinc-100 overflow-hidden">
                                                            {barRatio > 0 && (
                                                                <div
                                                                    className="h-full rounded-full bg-[#1d5fbf]"
                                                                    style={{ width: `${barRatio}%` }}
                                                                />
                                                            )}
                                                        </div>
                                                    )}
                                                    <span className="text-[11px] text-zinc-600">
                                                        {prodCount > 0
                                                            ? `${NUMBER_FORMAT.format(activeProds)} activos · ${catalogShare}%`
                                                            : 'Sin productos'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 4. Acciones */}
                                            <td className="py-3 px-4 align-middle text-right whitespace-nowrap">
                                                <div className="inline-flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEditLugar(lugar)}
                                                        title="Editar punto de venta"
                                                        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs transition-colors cursor-pointer"
                                                    >
                                                        <PencilSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                        <span>Editar</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteLugar(lugar.id)}
                                                        title="Eliminar punto de venta"
                                                        aria-label={`Eliminar ${lugar.nombre}`}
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
                                    <td
                                        colSpan={2}
                                        className="py-3 px-4 text-zinc-600 tabular-nums"
                                    >
                                        Subtotal en página ({paginatedItems.length}{' '}
                                        {paginatedItems.length === 1 ? 'punto' : 'puntos'})
                                        {filteredAndSortedItems.length > paginatedItems.length && (
                                            <span className="ml-2">
                                                · Total en vista ({stats.totalLugares}):{' '}
                                                <strong className="text-zinc-950 font-medium">
                                                    {NUMBER_FORMAT.format(stats.totalProductos)}{' '}
                                                    productos
                                                </strong>
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                        {NUMBER_FORMAT.format(pageTotals.productos)}{' '}
                                        {pageTotals.productos === 1 ? 'producto' : 'productos'}{' '}
                                        <span className="font-normal text-zinc-600">
                                            ({NUMBER_FORMAT.format(pageTotals.productosActivos)}{' '}
                                            activos)
                                        </span>
                                    </td>
                                    <td className="py-3 px-4" />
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
                                    {(currentPage - 1) * rowsPerPage + 1}–
                                    {Math.min(
                                        currentPage * rowsPerPage,
                                        filteredAndSortedItems.length
                                    )}
                                </strong>{' '}
                                de{' '}
                                <strong className="text-zinc-950 font-medium">
                                    {filteredAndSortedItems.length}
                                </strong>{' '}
                                {filteredAndSortedItems.length === 1 ? 'punto' : 'puntos'}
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
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                    <option value={50}>50</option>
                                </select>
                            </label>
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() => setPage((p) => Math.max(1, Math.min(p, totalPages) - 1))}
                                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeftIcon className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Anterior</span>
                                </button>

                                <span className="px-2 text-xs text-zinc-700 tabular-nums">
                                    <strong className="text-zinc-950 font-medium">{currentPage}</strong> /{' '}
                                    {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={currentPage === totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, Math.min(p, totalPages) + 1))}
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
                        {paginatedItems.map((lugar) => {
                            const prods = lugar.productos ?? [];
                            const prodCount = prods.length;
                            const activeProds = prods.filter((p) => p.activo !== false).length;
                            const shortId =
                                lugar.id.length > 8
                                    ? lugar.id.slice(-6).toUpperCase()
                                    : lugar.id;
                            const barRatio =
                                stats.maxProductosPorLugar > 0
                                    ? Math.round((prodCount / stats.maxProductosPorLugar) * 100)
                                    : 0;

                            return (
                                <div
                                    key={lugar.id}
                                    className="bg-white border border-zinc-200 hover:border-zinc-300 rounded-lg p-4 transition-colors flex flex-col justify-between gap-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            {lugar.imagen ? (
                                                <img
                                                    src={lugar.imagen}
                                                    alt={lugar.nombre}
                                                    className="size-10 rounded-md object-cover border border-zinc-200 bg-zinc-50 shrink-0"
                                                />
                                            ) : (
                                                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-zinc-100 border border-zinc-200 text-zinc-800 font-semibold text-sm select-none">
                                                    {lugar.nombre.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <h2 className="font-semibold text-zinc-950 text-sm truncate">
                                                    {lugar.nombre}
                                                </h2>
                                                <span className="text-[11px] text-zinc-600 tabular-nums block truncate">
                                                    ID-{shortId}
                                                </span>
                                            </div>
                                        </div>

                                        {lugar.activo ? (
                                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-800 shrink-0">
                                                <span className="size-1.5 rounded-full bg-[#247b50]" />
                                                <span>Activo</span>
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-700 border border-zinc-200 shrink-0">
                                                <span className="size-1.5 rounded-full bg-zinc-400" />
                                                <span>Inactivo</span>
                                            </span>
                                        )}
                                    </div>

                                    {/* Sub-strip with Catalog info */}
                                    <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 space-y-2 text-xs">
                                        <div className="flex items-baseline justify-between gap-2 tabular-nums">
                                            <span className="text-zinc-600">Catálogo asignado</span>
                                            <div className="flex items-baseline gap-1">
                                                <span className="font-semibold text-zinc-950 text-sm">
                                                    {NUMBER_FORMAT.format(prodCount)}
                                                </span>
                                                <span className="text-[11px] text-zinc-600">
                                                    {prodCount === 1 ? 'producto' : 'productos'}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="w-full h-1 rounded-full bg-zinc-200/70 overflow-hidden">
                                            {barRatio > 0 && (
                                                <div
                                                    className="h-full rounded-full bg-[#1d5fbf]"
                                                    style={{ width: `${barRatio}%` }}
                                                />
                                            )}
                                        </div>
                                        <p className="text-[11px] text-zinc-600 tabular-nums">
                                            {prodCount > 0
                                                ? `${NUMBER_FORMAT.format(activeProds)} activos disponibles para venta`
                                                : 'Sin productos vinculados aún'}
                                        </p>
                                    </div>

                                    {/* Action Footer */}
                                    <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleCopyId(lugar.id)}
                                            className="text-xs text-zinc-600 hover:text-zinc-950 transition-colors inline-flex items-center gap-1 cursor-pointer"
                                        >
                                            {copiedId === lugar.id ? (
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
                                                onClick={() => handleEditLugar(lugar)}
                                                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs transition-colors cursor-pointer"
                                            >
                                                <PencilSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>Editar</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteLugar(lugar.id)}
                                                className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-zinc-300 bg-white hover:bg-[#ffedea] hover:border-rose-200 text-zinc-600 hover:text-[#c4242a] transition-colors cursor-pointer"
                                                title="Eliminar punto de venta"
                                                aria-label={`Eliminar ${lugar.nombre}`}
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
                                    {(currentPage - 1) * rowsPerPage + 1}–
                                    {Math.min(
                                        currentPage * rowsPerPage,
                                        filteredAndSortedItems.length
                                    )}
                                </strong>{' '}
                                de{' '}
                                <strong className="text-zinc-950 font-medium">
                                    {filteredAndSortedItems.length}
                                </strong>{' '}
                                {filteredAndSortedItems.length === 1 ? 'punto' : 'puntos'}
                            </span>

                            <label className="hidden sm:inline-flex items-center gap-1.5 border-l border-zinc-200 pl-3">
                                <span>Por página:</span>
                                <select
                                    aria-label="Puntos por página"
                                    value={rowsPerPage}
                                    onChange={(e) => {
                                        setRowsPerPage(Number(e.target.value));
                                        setPage(1);
                                    }}
                                    className="h-7 rounded border border-zinc-300 bg-white px-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-hidden cursor-pointer"
                                >
                                    <option value={6}>6</option>
                                    <option value={10}>10</option>
                                    <option value={20}>20</option>
                                    <option value={50}>50</option>
                                </select>
                            </label>
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={currentPage === 1}
                                    onClick={() => setPage((p) => Math.max(1, Math.min(p, totalPages) - 1))}
                                    className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeftIcon className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">Anterior</span>
                                </button>

                                <span className="px-2 text-xs text-zinc-700 tabular-nums">
                                    <strong className="text-zinc-950 font-medium">{currentPage}</strong> /{' '}
                                    {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={currentPage === totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, Math.min(p, totalPages) + 1))}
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

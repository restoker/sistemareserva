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
    BuildingStorefrontIcon,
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
} from '@heroicons/react/24/outline';
import { useRouter } from 'next/navigation';
import { lugarStore } from '@/store/lugarStore';
import { Lugar } from '@/interfaces';
import ModalNewLugarForm from './ModalNewLugarForm';
import ModalDeleteLugar from './ModalDeleteLugar';

interface TableLugarProps {
    lugares: Lugar[];
}

type StatusFilter = 'all' | 'active' | 'inactive';
type SortOption = 'nombre-asc' | 'nombre-desc' | 'productos-desc' | 'productos-asc' | 'estado-asc';

export default function TableLugar({ lugares = [] }: TableLugarProps) {
    const router = useRouter();
    const { handleLugarId, handleOpen } = lugarStore();
    const { isOpen, onOpen, onOpenChange, onClose } = useDisclosure();

    // Filtering, sorting and pagination state
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [sortOption, setSortOption] = useState<SortOption>('nombre-asc');
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [copiedId, setCopiedId] = useState<string | null>(null);

    // Operational Metrics calculation
    const stats = useMemo(() => {
        const totalLugares = lugares.length;
        const activosCount = lugares.filter((l) => Boolean(l.activo)).length;
        const inactivosCount = totalLugares - activosCount;
        const porcentajeActivos = totalLugares > 0 ? Math.round((activosCount / totalLugares) * 100) : 0;
        const totalProductos = lugares.reduce((acc, l) => acc + (l.productos?.length || 0), 0);

        return {
            totalLugares,
            activosCount,
            inactivosCount,
            porcentajeActivos,
            totalProductos,
        };
    }, [lugares]);

    // Filtering and sorting logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...lugares];

        // Search query filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((lugar) => {
                const nombre = (lugar.nombre || '').toLowerCase();
                const id = (lugar.id || '').toLowerCase();
                return nombre.includes(q) || id.includes(q);
            });
        }

        // Status filter
        if (statusFilter === 'active') {
            result = result.filter((lugar) => Boolean(lugar.activo));
        } else if (statusFilter === 'inactive') {
            result = result.filter((lugar) => !Boolean(lugar.activo));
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
    }, [lugares, searchQuery, statusFilter, sortOption]);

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
    const handleEditLugar = useCallback((id: string) => {
        router.push(`/dashboard/market/lugar?id=${id}`);
        onOpen();
    }, [router, onOpen]);

    const handleDeleteLugar = useCallback((id: string) => {
        handleLugarId(id);
        handleOpen(true);
    }, [handleLugarId, handleOpen]);

    const handleCreateNew = useCallback(() => {
        router.push('/dashboard/market/lugar');
        onOpen();
    }, [router, onOpen]);

    const handleCopyId = useCallback((id: string) => {
        navigator.clipboard.writeText(id);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    }, []);

    const hasActiveFilters = searchQuery !== '' || statusFilter !== 'all' || sortOption !== 'nombre-asc';

    return (
        <div className="w-full space-y-6 pb-12 font-sans">
            {/* Modal Dialogs */}
            <ModalDeleteLugar />
            <ModalNewLugarForm isOpen={isOpen} onOpenChange={onOpenChange} onClose={onClose} />

            {/* 1. Header: Page Title and Scope */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Puntos de Venta
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        Control y administración de los puntos de venta, almacenes y áreas operativas asignadas para facturación y consumo del hotel.
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setStatusFilter('all');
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
                        onClick={handleCreateNew}
                        className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg bg-stone-100 hover:bg-white text-stone-900 text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                    >
                        <PlusIcon className="w-4 h-4 stroke-[2.5]" />
                        <span>Nuevo punto de venta</span>
                    </button>
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Total Registrados */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Total registrados
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {stats.totalLugares}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            {stats.totalLugares === 1 ? 'ubicación configurada' : 'ubicaciones configuradas'} en el sistema
                        </p>
                    </div>
                </div>

                {/* Metric 2: Puntos Activos */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Puntos operativos
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-emerald-400 tracking-tight tabular-nums font-mono">
                            {stats.activosCount}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.porcentajeActivos}%</span> habilitados para registrar órdenes
                        </p>
                    </div>
                </div>

                {/* Metric 3: Puntos Inactivos */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Fuera de servicio
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className={cn(
                            'text-2xl sm:text-3xl font-bold tracking-tight tabular-nums font-mono',
                            stats.inactivosCount > 0 ? 'text-amber-400' : 'text-stone-300'
                        )}>
                            {stats.inactivosCount}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            pausados temporalmente o en ajuste
                        </p>
                    </div>
                </div>

                {/* Metric 4: Catálogo Vinculado */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Catálogo vinculado
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-stone-100 tracking-tight tabular-nums font-mono">
                            {stats.totalProductos}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            artículos distribuidos entre los puntos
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
                        placeholder="Buscar por nombre o ID de punto de venta..."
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
                                        ? 'Solo activos'
                                        : 'Solo inactivos'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems className="absolute right-0 z-30 mt-1 w-44 origin-top-right rounded-xl border border-stone-800 bg-stone-900 py-1.5 shadow-2xl focus:outline-hidden text-xs">
                            <MenuItem>
                                {({ focus }) => (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setStatusFilter('all');
                                            setPage(1);
                                        }}
                                        className={cn(
                                            'w-full text-left px-3.5 py-2 transition-colors cursor-pointer flex items-center justify-between',
                                            focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300',
                                            statusFilter === 'all' && 'font-semibold text-emerald-400'
                                        )}
                                    >
                                        <span>Todos los estados</span>
                                        {statusFilter === 'all' && <CheckCircleIcon className="w-4 h-4" />}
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
                                            'w-full text-left px-3.5 py-2 transition-colors cursor-pointer flex items-center justify-between',
                                            focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300',
                                            statusFilter === 'active' && 'font-semibold text-emerald-400'
                                        )}
                                    >
                                        <span>Solo activos</span>
                                        {statusFilter === 'active' && <CheckCircleIcon className="w-4 h-4" />}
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
                                            'w-full text-left px-3.5 py-2 transition-colors cursor-pointer flex items-center justify-between',
                                            focus ? 'bg-stone-800 text-stone-100' : 'text-stone-300',
                                            statusFilter === 'inactive' && 'font-semibold text-emerald-400'
                                        )}
                                    >
                                        <span>Solo inactivos</span>
                                        {statusFilter === 'inactive' && <CheckCircleIcon className="w-4 h-4" />}
                                    </button>
                                )}
                            </MenuItem>
                        </MenuItems>
                    </Menu>

                    {/* Sort Order Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Ordenar lugares"
                        >
                            <span>
                                {sortOption === 'nombre-asc'
                                    ? 'Nombre (A - Z)'
                                    : sortOption === 'nombre-desc'
                                        ? 'Nombre (Z - A)'
                                        : sortOption === 'productos-desc'
                                            ? 'Más productos'
                                            : sortOption === 'productos-asc'
                                                ? 'Menos productos'
                                                : 'Activos primero'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems className="absolute right-0 z-30 mt-1 w-48 origin-top-right rounded-xl border border-stone-800 bg-stone-900 py-1.5 shadow-2xl focus:outline-hidden text-xs">
                            {[
                                { key: 'nombre-asc', label: 'Nombre (A - Z)' },
                                { key: 'nombre-desc', label: 'Nombre (Z - A)' },
                                { key: 'productos-desc', label: 'Más productos' },
                                { key: 'productos-asc', label: 'Menos productos' },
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
                        {filteredAndSortedItems.length} {filteredAndSortedItems.length === 1 ? 'punto' : 'puntos'}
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
                                    <th className="py-3 px-4">Punto de venta</th>
                                    <th className="py-3 px-4">Identificador</th>
                                    <th className="py-3 px-4">Estado</th>
                                    <th className="py-3 px-4">Catálogo vinculado</th>
                                    <th className="py-3 px-4 text-right">Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-stone-800/60">
                                {paginatedItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="py-16 text-center text-stone-400 space-y-2">
                                            <BuildingStorefrontIcon className="w-9 h-9 mx-auto text-stone-600 stroke-1" />
                                            <p className="text-sm font-semibold text-stone-200">
                                                No se encontraron puntos de venta
                                            </p>
                                            <p className="text-xs text-stone-500 max-w-sm mx-auto">
                                                {searchQuery
                                                    ? 'No hay resultados que coincidan con tu búsqueda. Prueba con otros términos.'
                                                    : 'No hay puntos registrados aún. Puedes registrar el primero haciendo clic en "Nuevo punto de venta".'}
                                            </p>
                                            {searchQuery && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSearchQuery('');
                                                        setStatusFilter('all');
                                                    }}
                                                    className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-stone-300 hover:text-white border border-stone-800 bg-stone-900 rounded-lg transition-colors cursor-pointer"
                                                >
                                                    <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                                                    <span>Limpiar filtros</span>
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedItems.map((lugar) => {
                                        const prodCount = lugar.productos?.length || 0;
                                        const shortId = lugar.id.length > 12 ? lugar.id.slice(0, 8) + '...' : lugar.id;

                                        return (
                                            <tr key={lugar.id} className="hover:bg-stone-800/30 transition-colors">
                                                {/* 1. Punto de Venta */}
                                                <td className="py-3.5 px-4 align-middle">
                                                    <div className="flex items-center gap-3">
                                                        {lugar.imagen ? (
                                                            <img
                                                                src={lugar.imagen}
                                                                alt={lugar.nombre}
                                                                className="h-10 w-10 rounded-lg object-cover border border-stone-800 bg-stone-950 shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-stone-800 border border-stone-700/60 text-stone-200 font-semibold text-sm">
                                                                {lugar.nombre.charAt(0).toUpperCase()}
                                                            </div>
                                                        )}
                                                        <div className="min-w-0">
                                                            <span className="block font-semibold text-stone-100 text-sm truncate">
                                                                {lugar.nombre}
                                                            </span>
                                                            <span className="text-[11px] text-stone-500">
                                                                Ubicación comercial
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* 2. Identificador */}
                                                <td className="py-3.5 px-4 align-middle">
                                                    <div className="inline-flex items-center gap-1.5 font-mono text-xs text-stone-400 bg-stone-950 px-2 py-1 rounded border border-stone-800">
                                                        <span>#{shortId}</span>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopyId(lugar.id)}
                                                            title="Copiar ID completo"
                                                            className="text-stone-500 hover:text-stone-300 transition-colors cursor-pointer"
                                                        >
                                                            {copiedId === lugar.id ? (
                                                                <ClipboardDocumentCheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                            ) : (
                                                                <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                            )}
                                                        </button>
                                                    </div>
                                                </td>

                                                {/* 3. Estado */}
                                                <td className="py-3.5 px-4 align-middle">
                                                    {lugar.activo ? (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-950/40 border border-emerald-800/50 text-emerald-300">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                            Activo
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-900 border border-stone-800 text-stone-400">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-stone-500"></span>
                                                            Inactivo
                                                        </span>
                                                    )}
                                                </td>

                                                {/* 4. Catálogo vinculado */}
                                                <td className="py-3.5 px-4 align-middle">
                                                    <div className="flex items-center gap-2 text-stone-300">
                                                        <ShoppingBagIcon className="w-4 h-4 text-stone-500 shrink-0" />
                                                        <span className="tabular-nums font-mono font-medium text-stone-200">
                                                            {prodCount}
                                                        </span>
                                                        <span className="text-stone-500 text-xs">
                                                            {prodCount === 1 ? 'producto' : 'productos'}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* 5. Acciones */}
                                                <td className="py-3.5 px-4 align-middle text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleEditLugar(lugar.id)}
                                                            title="Editar punto de venta"
                                                            className="px-2.5 py-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                                        >
                                                            <PencilSquareIcon className="w-3.5 h-3.5 text-stone-400" />
                                                            <span>Editar</span>
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteLugar(lugar.id)}
                                                            title="Eliminar punto de venta"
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
                            <BuildingStorefrontIcon className="w-9 h-9 mx-auto text-stone-600 stroke-1" />
                            <p className="text-sm font-semibold text-stone-200">
                                No se encontraron puntos de venta
                            </p>
                            <p className="text-xs text-stone-500 max-w-sm mx-auto">
                                Prueba ajustando los términos de búsqueda o filtros.
                            </p>
                        </div>
                    ) : (
                        paginatedItems.map((lugar) => {
                            const prodCount = lugar.productos?.length || 0;
                            const shortId = lugar.id.length > 12 ? lugar.id.slice(0, 8) + '...' : lugar.id;

                            return (
                                <div
                                    key={lugar.id}
                                    className="bg-stone-900/80 border border-stone-800 hover:border-stone-700 rounded-xl p-5 transition-colors flex flex-col justify-between space-y-4"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            {lugar.imagen ? (
                                                <img
                                                    src={lugar.imagen}
                                                    alt={lugar.nombre}
                                                    className="h-11 w-11 rounded-lg object-cover border border-stone-800 bg-stone-950 shrink-0"
                                                />
                                            ) : (
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-stone-800 border border-stone-700/60 text-stone-200 font-semibold text-base">
                                                    {lugar.nombre.charAt(0).toUpperCase()}
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <h3 className="font-semibold text-stone-100 text-sm truncate">
                                                    {lugar.nombre}
                                                </h3>
                                                <span className="font-mono text-[11px] text-stone-500">
                                                    #{shortId}
                                                </span>
                                            </div>
                                        </div>

                                        {lugar.activo ? (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-950/40 border border-emerald-800/50 text-emerald-300 shrink-0">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                                Activo
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-stone-900 border border-stone-800 text-stone-400 shrink-0">
                                                <span className="w-1.5 h-1.5 rounded-full bg-stone-500"></span>
                                                Inactivo
                                            </span>
                                        )}
                                    </div>

                                    {/* Sub-strip with Catalog info */}
                                    <div className="rounded-lg border border-stone-800/80 bg-stone-950/50 px-3.5 py-2.5 flex items-center justify-between text-xs">
                                        <span className="text-stone-400">Catálogo asignado:</span>
                                        <div className="flex items-center gap-1.5">
                                            <ShoppingBagIcon className="w-3.5 h-3.5 text-stone-500" />
                                            <span className="font-mono font-semibold text-stone-200 tabular-nums">
                                                {prodCount}
                                            </span>
                                            <span className="text-stone-500 text-[11px]">
                                                {prodCount === 1 ? 'ítem' : 'ítems'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="pt-2 border-t border-stone-800/60 flex items-center justify-between">
                                        <button
                                            type="button"
                                            onClick={() => handleCopyId(lugar.id)}
                                            className="text-[11px] font-mono text-stone-500 hover:text-stone-300 transition-colors inline-flex items-center gap-1 cursor-pointer"
                                        >
                                            {copiedId === lugar.id ? (
                                                <>
                                                    <ClipboardDocumentCheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                    <span className="text-emerald-400">ID copiado</span>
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
                                                onClick={() => handleEditLugar(lugar.id)}
                                                className="px-2.5 py-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                                            >
                                                <PencilSquareIcon className="w-3.5 h-3.5 text-stone-400" />
                                                <span>Editar</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteLugar(lugar.id)}
                                                className="p-1.5 rounded-lg border border-stone-800 hover:border-rose-900/50 bg-stone-900 hover:bg-rose-950/40 text-stone-400 hover:text-rose-300 transition-colors cursor-pointer"
                                                title="Eliminar punto de venta"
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
                        <option value={6}>6</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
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

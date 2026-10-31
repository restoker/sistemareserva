'use client';

import React, { useMemo, useState, useCallback, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { cn, addToast } from '@heroui/react';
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
    BuildingOfficeIcon,
    PlusIcon,
    PencilSquareIcon,
    TrashIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
    FunnelIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ArrowPathIcon,
    UserGroupIcon,
    PhotoIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon,
    TableCellsIcon,
    Squares2X2Icon,
} from '@heroicons/react/24/outline';
import { useAction } from 'next-safe-action/hooks';
import { deleteTipoHabitacionAction } from '@/server/actions/delete-tipo-habitacion-action';
import formatPrice from '@/lib/format-price';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

export interface HabitacionEnCategoria {
    id: string;
    numero: number;
    nombre?: string | null;
    precio: number;
    capacidad: number;
    estado?: string | null;
    is_active?: boolean | null;
}

export interface TipoHabitacionItem {
    id: string;
    nombre: string;
    imagen: string | null;
    habitaciones?: HabitacionEnCategoria[];
}

interface TablaListTipoHabitacionProps {
    tipoHabitacion: TipoHabitacionItem[];
}

type CoberturaFilter = 'all' | 'con-habitaciones' | 'sin-habitaciones' | 'con-foto' | 'sin-foto';
type OrdenamientoKey =
    | 'nombre-asc'
    | 'nombre-desc'
    | 'habitaciones-desc'
    | 'habitaciones-asc'
    | 'capacidad-desc'
    | 'tarifa-desc';

export default function TablaListTipoHabitacion({
    tipoHabitacion = [],
}: TablaListTipoHabitacionProps) {
    const router = useRouter();
    const containerRef = useRef<HTMLDivElement>(null);
    const hasAnimatedRef = useRef(false);

    // Filter and display state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCobertura, setSelectedCobertura] = useState<CoberturaFilter>('all');
    const [selectedOrden, setSelectedOrden] = useState<OrdenamientoKey>('nombre-asc');
    const [rowsPerPage, setRowsPerPage] = useState(8);
    const [page, setPage] = useState(1);
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

    // Deletion Modal state
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [categoriaToDelete, setCategoriaToDelete] = useState<TipoHabitacionItem | null>(null);

    // Subtle entrance animation
    useGSAP(
        () => {
            if (hasAnimatedRef.current) return;
            hasAnimatedRef.current = true;

            gsap.fromTo(
                '.gsap-fade-in',
                { opacity: 0, y: 10 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.35,
                    stagger: 0.06,
                    ease: 'power2.out',
                }
            );
        },
        { scope: containerRef }
    );

    // Operational Metrics calculation
    const stats = useMemo(() => {
        const totalCategorias = tipoHabitacion.length;
        let totalHabitaciones = 0;
        let habitacionesActivas = 0;
        let totalCapacidad = 0;
        let conFoto = 0;
        let sinHabitaciones = 0;
        const precios: number[] = [];

        tipoHabitacion.forEach((cat) => {
            if (cat.imagen) conFoto += 1;
            const habs = cat.habitaciones || [];
            if (habs.length === 0) {
                sinHabitaciones += 1;
            } else {
                totalHabitaciones += habs.length;
                habs.forEach((h) => {
                    if (h.is_active !== false) habitacionesActivas += 1;
                    totalCapacidad += Number(h.capacidad || 1);
                    if (h.precio > 0) precios.push(Number(h.precio));
                });
            }
        });

        const tarifaMinima = precios.length > 0 ? Math.min(...precios) : 0;
        const tarifaMaxima = precios.length > 0 ? Math.max(...precios) : 0;
        const tarifaPromedio =
            precios.length > 0 ? precios.reduce((acc, p) => acc + p, 0) / precios.length : 0;

        return {
            totalCategorias,
            totalHabitaciones,
            habitacionesActivas,
            totalCapacidad,
            conFoto,
            sinHabitaciones,
            tarifaMinima,
            tarifaMaxima,
            tarifaPromedio,
        };
    }, [tipoHabitacion]);

    // Helpers to compute metrics per category item
    const getItemMetrics = useCallback((item: TipoHabitacionItem) => {
        const habs = item.habitaciones || [];
        const count = habs.length;
        const capacidadMaxima = habs.reduce((max, h) => Math.max(max, Number(h.capacidad || 1)), 0);
        const precios = habs.map((h) => Number(h.precio || 0)).filter((p) => p > 0);
        const minPrecio = precios.length ? Math.min(...precios) : 0;
        const maxPrecio = precios.length ? Math.max(...precios) : 0;

        return {
            count,
            capacidadMaxima,
            minPrecio,
            maxPrecio,
            habs,
        };
    }, []);

    // Filter and Sort Pipeline
    const filteredAndSortedItems = useMemo(() => {
        let result = [...tipoHabitacion];

        // Search filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((item) => {
                const nombreMatch = item.nombre.toLowerCase().includes(q);
                const idMatch = item.id.toLowerCase().includes(q);
                const habNumberMatch = (item.habitaciones || []).some((h) =>
                    String(h.numero).includes(q)
                );
                return nombreMatch || idMatch || habNumberMatch;
            });
        }

        // Coverage filter
        if (selectedCobertura !== 'all') {
            result = result.filter((item) => {
                const habsCount = (item.habitaciones || []).length;
                if (selectedCobertura === 'con-habitaciones') return habsCount > 0;
                if (selectedCobertura === 'sin-habitaciones') return habsCount === 0;
                if (selectedCobertura === 'con-foto') return Boolean(item.imagen);
                if (selectedCobertura === 'sin-foto') return !item.imagen;
                return true;
            });
        }

        // Sorting
        result.sort((a, b) => {
            const metricsA = getItemMetrics(a);
            const metricsB = getItemMetrics(b);

            switch (selectedOrden) {
                case 'nombre-asc':
                    return a.nombre.localeCompare(b.nombre);
                case 'nombre-desc':
                    return b.nombre.localeCompare(a.nombre);
                case 'habitaciones-desc':
                    return metricsB.count - metricsA.count;
                case 'habitaciones-asc':
                    return metricsA.count - metricsB.count;
                case 'capacidad-desc':
                    return metricsB.capacidadMaxima - metricsA.capacidadMaxima;
                case 'tarifa-desc':
                    return metricsB.maxPrecio - metricsA.maxPrecio;
                default:
                    return 0;
            }
        });

        return result;
    }, [tipoHabitacion, searchQuery, selectedCobertura, selectedOrden, getItemMetrics]);

    // Pagination
    const totalPages = Math.ceil(filteredAndSortedItems.length / rowsPerPage) || 1;

    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filteredAndSortedItems.slice(start, start + rowsPerPage);
    }, [filteredAndSortedItems, page, rowsPerPage]);

    // Handle delete action
    const { execute: executeDelete, status: deleteStatus } = useAction(deleteTipoHabitacionAction, {
        onSuccess: ({ data }) => {
            if (data?.ok) {
                addToast({
                    title: 'Operación exitosa',
                    description: data.msg || 'Categoría eliminada del catálogo',
                    timeout: 2500,
                    color: 'success',
                });
                setIsDeleteModalOpen(false);
                setCategoriaToDelete(null);
                router.refresh();
            } else {
                addToast({
                    title: 'Aviso',
                    description: data?.msg || 'No se pudo eliminar la categoría',
                    timeout: 3000,
                    color: 'danger',
                });
            }
        },
        onError: ({ error }) => {
            addToast({
                title: 'Error de conexión',
                description: error?.serverError || 'No se pudo completar la eliminación',
                timeout: 3000,
                color: 'danger',
            });
        },
    });

    const handleConfirmDelete = () => {
        if (!categoriaToDelete) return;
        executeDelete({ id: categoriaToDelete.id });
    };

    const hasActiveFilters =
        searchQuery !== '' || selectedCobertura !== 'all' || selectedOrden !== 'nombre-asc';

    const handleResetFilters = useCallback(() => {
        setSearchQuery('');
        setSelectedCobertura('all');
        setSelectedOrden('nombre-asc');
        setPage(1);
    }, []);

    return (
        <div ref={containerRef} className="w-full space-y-6 pb-12 font-sans">
            {/* 1. Header: Page Title & Primary Actions */}
            <div className="gsap-fade-in flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Categorías de Habitación
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        Catálogo maestro de tipologías de hospedaje, tarifas base referenciales y vinculación física con el inventario de habitaciones.
                    </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                            <span>Restablecer</span>
                        </button>
                    )}
                    <Link
                        href="/dashboard/habitacion/categorias/new"
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-stone-100 hover:bg-white text-stone-950 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                        <PlusIcon className="w-4 h-4 text-stone-950 stroke-2" />
                        <span>Nueva Categoría</span>
                    </Link>
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="gsap-fade-in grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Categorías registradas */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Tipologías registradas
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {stats.totalCategorias}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">tipos</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.conFoto}</span> con imagen de catálogo
                        </p>
                    </div>
                </div>

                {/* Metric 2: Habitaciones vinculadas */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Habitaciones en catálogo
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-stone-100 tracking-tight tabular-nums font-mono">
                            {stats.totalHabitaciones}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">físicas</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.habitacionesActivas}</span> habitaciones activas
                        </p>
                    </div>
                </div>

                {/* Metric 3: Capacidad instalada de huéspedes */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Aforo total de huéspedes
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-stone-100 tracking-tight tabular-nums font-mono">
                            {stats.totalCapacidad}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">plazas</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            capacidad máxima simultánea
                        </p>
                    </div>
                </div>

                {/* Metric 4: Rango o cobertura tarifaria */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Tarifas base referenciales
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-lg sm:text-xl font-bold text-stone-100 tracking-tight tabular-nums font-mono truncate">
                            {stats.tarifaMinima > 0 ? (
                                stats.tarifaMinima === stats.tarifaMaxima ? (
                                    formatPrice(stats.tarifaMinima)
                                ) : (
                                    `${formatPrice(stats.tarifaMinima)} – ${formatPrice(stats.tarifaMaxima)}`
                                )
                            ) : (
                                'S/ 0.00'
                            )}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            {stats.sinHabitaciones > 0 ? (
                                <span className="text-amber-400 font-medium">
                                    {stats.sinHabitaciones} {stats.sinHabitaciones === 1 ? 'categoría sin asignar' : 'categorías sin asignar'}
                                </span>
                            ) : (
                                'todas con habitaciones vinculadas'
                            )}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Search & Compound Filters Toolbar */}
            <div className="gsap-fade-in flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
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
                        placeholder="Buscar por categoría, código o número de habitación..."
                        className="w-full h-9 pl-9 pr-8 bg-stone-900 border border-stone-800 hover:border-stone-700 focus:border-stone-600 rounded-lg text-xs text-stone-100 placeholder:text-stone-500 focus:outline-hidden transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setPage(1);
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-stone-400 hover:text-stone-200 transition-colors"
                            aria-label="Limpiar búsqueda"
                        >
                            <XMarkIcon className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                {/* Filter Controls & View Switcher */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Coverage Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por cobertura"
                        >
                            <FunnelIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>
                                {selectedCobertura === 'all'
                                    ? 'Todas las categorías'
                                    : selectedCobertura === 'con-habitaciones'
                                        ? 'Con habitaciones'
                                        : selectedCobertura === 'sin-habitaciones'
                                            ? 'Sin habitaciones'
                                            : selectedCobertura === 'con-foto'
                                                ? 'Con fotografía'
                                                : 'Sin fotografía'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[210px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            {[
                                { id: 'all', label: 'Todas las categorías' },
                                { id: 'con-habitaciones', label: 'Con habitaciones asociadas' },
                                { id: 'sin-habitaciones', label: 'Sin habitaciones (pendientes)' },
                                { id: 'con-foto', label: 'Con fotografía registrada' },
                                { id: 'sin-foto', label: 'Sin fotografía registrada' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedCobertura(opt.id as CoberturaFilter);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedCobertura === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedCobertura === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-stone-200 shrink-0" />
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
                                {selectedOrden === 'nombre-asc'
                                    ? 'Nombre (A-Z)'
                                    : selectedOrden === 'nombre-desc'
                                        ? 'Nombre (Z-A)'
                                        : selectedOrden === 'habitaciones-desc'
                                            ? 'Más habitaciones'
                                            : selectedOrden === 'habitaciones-asc'
                                                ? 'Menos habitaciones'
                                                : selectedOrden === 'capacidad-desc'
                                                    ? 'Mayor capacidad'
                                                    : 'Mayor tarifa'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[200px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            {[
                                { id: 'nombre-asc', label: 'Nombre (A-Z)' },
                                { id: 'nombre-desc', label: 'Nombre (Z-A)' },
                                { id: 'habitaciones-desc', label: 'Más habitaciones vinculadas' },
                                { id: 'habitaciones-asc', label: 'Menos habitaciones vinculadas' },
                                { id: 'capacidad-desc', label: 'Mayor capacidad de huéspedes' },
                                { id: 'tarifa-desc', label: 'Mayor tarifa base' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedOrden(opt.id as OrdenamientoKey);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedOrden === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedOrden === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-stone-200 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* View Switcher */}
                    <div className="h-9 p-0.5 rounded-lg border border-stone-800 bg-stone-900 inline-flex items-center">
                        <button
                            type="button"
                            onClick={() => setViewMode('table')}
                            className={cn(
                                'h-7 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer',
                                viewMode === 'table'
                                    ? 'bg-stone-800 text-stone-100 shadow-xs'
                                    : 'text-stone-400 hover:text-stone-200'
                            )}
                            title="Vista de tabla"
                        >
                            <TableCellsIcon className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Tabla</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            className={cn(
                                'h-7 px-2.5 rounded-md inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer',
                                viewMode === 'grid'
                                    ? 'bg-stone-800 text-stone-100 shadow-xs'
                                    : 'text-stone-400 hover:text-stone-200'
                            )}
                            title="Vista de cuadrícula"
                        >
                            <Squares2X2Icon className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Tarjetas</span>
                        </button>
                    </div>

                    {/* Count Tag */}
                    <div className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900/60 text-stone-400 text-xs font-medium inline-flex items-center tabular-nums">
                        {filteredAndSortedItems.length} {filteredAndSortedItems.length === 1 ? 'categoría' : 'categorías'}
                    </div>
                </div>
            </div>

            {/* 4. Main Operational Content (Table or Grid View) */}
            {filteredAndSortedItems.length === 0 ? (
                /* Empty States */
                <div className="gsap-fade-in rounded-xl border border-stone-800 bg-stone-900/40 p-12 text-center">
                    {tipoHabitacion.length === 0 ? (
                        <div className="max-w-md mx-auto space-y-3">
                            <div className="w-12 h-12 rounded-xl bg-stone-800 border border-stone-700/80 flex items-center justify-center mx-auto text-stone-400">
                                <BuildingOfficeIcon className="w-6 h-6 stroke-1.5" />
                            </div>
                            <h3 className="text-base font-semibold text-stone-100">
                                Catálogo sin categorías registradas
                            </h3>
                            <p className="text-xs text-stone-400 leading-relaxed">
                                Para comenzar a organizar el hotel, cree las tipologías de hospedaje (por ejemplo: Simple, Matrimonial, Doble o Suite) y luego asigne sus habitaciones físicas.
                            </p>
                            <div className="pt-2">
                                <Link
                                    href="/dashboard/habitacion/categorias/new"
                                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-stone-100 hover:bg-white text-stone-950 text-xs font-semibold shadow-xs transition-colors"
                                >
                                    <PlusIcon className="w-4 h-4 text-stone-950 stroke-2" />
                                    <span>Crear primera categoría</span>
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <div className="max-w-md mx-auto space-y-3">
                            <div className="w-12 h-12 rounded-xl bg-stone-800 border border-stone-700/80 flex items-center justify-center mx-auto text-stone-400">
                                <MagnifyingGlassIcon className="w-6 h-6 stroke-1.5" />
                            </div>
                            <h3 className="text-base font-semibold text-stone-100">
                                No se encontraron categorías
                            </h3>
                            <p className="text-xs text-stone-400 leading-relaxed">
                                No hay registros que coincidan con la búsqueda o con los filtros activos. Modifique los términos para visualizar resultados.
                            </p>
                            <div className="pt-2">
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-medium transition-colors cursor-pointer"
                                >
                                    <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                                    <span>Restablecer filtros</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            ) : viewMode === 'table' ? (
                /* Table View */
                <div className="gsap-fade-in rounded-xl border border-stone-800 bg-stone-900/60 overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-stone-800 bg-stone-950/90 text-stone-400 text-[11px] font-semibold uppercase tracking-wider">
                                    <th className="py-3 px-4 w-16">Portada</th>
                                    <th className="py-3 px-4 min-w-[200px]">Tipo de habitación</th>
                                    <th className="py-3 px-4 min-w-[220px]">Habitaciones vinculadas</th>
                                    <th className="py-3 px-4 min-w-[130px]">Capacidad máxima</th>
                                    <th className="py-3 px-4 text-right min-w-[150px]">Tarifa referencial</th>
                                    <th className="py-3 px-4 text-right min-w-[110px]">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-800/60">
                                {paginatedItems.map((item) => {
                                    const { count, capacidadMaxima, minPrecio, maxPrecio, habs } =
                                        getItemMetrics(item);
                                    return (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-stone-800/30 transition-colors"
                                        >
                                            {/* Portada */}
                                            <td className="py-3 px-4">
                                                {item.imagen ? (
                                                    <div className="w-14 h-10 rounded-md overflow-hidden border border-stone-800 bg-stone-950 shrink-0">
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img
                                                            src={item.imagen}
                                                            alt={item.nombre}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="w-14 h-10 rounded-md border border-stone-800 bg-stone-950 flex items-center justify-center text-stone-600 shrink-0">
                                                        <PhotoIcon className="w-4 h-4" />
                                                    </div>
                                                )}
                                            </td>

                                            {/* Tipo de habitación */}
                                            <td className="py-3 px-4">
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-stone-100 text-sm capitalize">
                                                        {item.nombre}
                                                    </span>
                                                    <span className="font-mono text-[11px] text-stone-500">
                                                        ID: #{String(item.id).slice(-8)}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Habitaciones vinculadas */}
                                            <td className="py-3 px-4">
                                                {count > 0 ? (
                                                    <div className="flex flex-col gap-1.5">
                                                        <div className="flex items-center gap-1.5">
                                                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-stone-800 text-stone-200 border border-stone-700/80 tabular-nums">
                                                                {count} {count === 1 ? 'habitación' : 'habitaciones'}
                                                            </span>
                                                        </div>
                                                        <div className="flex flex-wrap items-center gap-1">
                                                            {habs.slice(0, 4).map((h) => (
                                                                <span
                                                                    key={h.id}
                                                                    className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-stone-950 border border-stone-800 text-stone-300"
                                                                >
                                                                    #{h.numero}
                                                                </span>
                                                            ))}
                                                            {habs.length > 4 && (
                                                                <span className="text-[10px] text-stone-500 font-mono">
                                                                    +{habs.length - 4} más
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                                        Sin habitaciones asignadas
                                                    </span>
                                                )}
                                            </td>

                                            {/* Capacidad máxima */}
                                            <td className="py-3 px-4">
                                                {capacidadMaxima > 0 ? (
                                                    <div className="inline-flex items-center gap-1.5 text-stone-300 text-xs font-medium">
                                                        <UserGroupIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                                        <span>Hasta {capacidadMaxima} {capacidadMaxima === 1 ? 'huésped' : 'huéspedes'}</span>
                                                    </div>
                                                ) : (
                                                    <span className="text-stone-500 text-xs">—</span>
                                                )}
                                            </td>

                                            {/* Tarifa referencial */}
                                            <td className="py-3 px-4 text-right">
                                                {minPrecio > 0 ? (
                                                    <div className="flex flex-col items-end">
                                                        <span className="font-mono text-stone-200 text-xs font-semibold tabular-nums">
                                                            {minPrecio === maxPrecio
                                                                ? formatPrice(minPrecio)
                                                                : `${formatPrice(minPrecio)} – ${formatPrice(maxPrecio)}`}
                                                        </span>
                                                        <span className="text-[10px] text-stone-500">
                                                            por noche
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-stone-500 text-xs font-mono">
                                                        Sin tarifa fija
                                                    </span>
                                                )}
                                            </td>

                                            {/* Acciones */}
                                            <td className="py-3 px-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <Link
                                                        href={`/dashboard/habitacion/categorias/new?id=${item.id}`}
                                                        className="h-8 px-2.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 hover:border-stone-700 text-stone-300 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                                        title="Editar categoría"
                                                    >
                                                        <PencilSquareIcon className="w-3.5 h-3.5 text-stone-400" />
                                                        <span className="hidden lg:inline">Editar</span>
                                                    </Link>

                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setCategoriaToDelete(item);
                                                            setIsDeleteModalOpen(true);
                                                        }}
                                                        className="h-8 w-8 rounded-lg border border-stone-800 bg-stone-900 hover:bg-rose-950/40 hover:border-rose-900/60 text-stone-400 hover:text-rose-400 inline-flex items-center justify-center transition-colors cursor-pointer"
                                                        title="Eliminar categoría"
                                                    >
                                                        <TrashIcon className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            ) : (
                /* Grid / Cards View */
                <div className="gsap-fade-in grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {paginatedItems.map((item) => {
                        const { count, capacidadMaxima, minPrecio, maxPrecio, habs } =
                            getItemMetrics(item);
                        return (
                            <div
                                key={item.id}
                                className="rounded-xl border border-stone-800 bg-stone-900/60 overflow-hidden flex flex-col justify-between hover:border-stone-700/80 transition-all duration-200 group"
                            >
                                {/* Card Photo Header */}
                                <div className="relative h-44 w-full bg-stone-950 overflow-hidden border-b border-stone-800/80">
                                    {item.imagen ? (
                                        /* eslint-disable-next-line @next/next/no-img-element */
                                        <img
                                            src={item.imagen}
                                            alt={item.nombre}
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-stone-600 gap-1.5">
                                            <PhotoIcon className="w-8 h-8 stroke-1" />
                                            <span className="text-[11px] text-stone-500 font-medium">Sin imagen</span>
                                        </div>
                                    )}

                                    {/* Overlay Tags */}
                                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-950/80 text-stone-200 border border-stone-800/80 backdrop-blur-xs tabular-nums">
                                            {count} {count === 1 ? 'habitación' : 'habitaciones'}
                                        </span>
                                        {capacidadMaxima > 0 && (
                                            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-950/80 text-stone-200 border border-stone-800/80 backdrop-blur-xs flex items-center gap-1">
                                                <UserGroupIcon className="w-3 h-3 text-stone-400" />
                                                <span>Hasta {capacidadMaxima}</span>
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-baseline justify-between gap-2">
                                            <h3 className="font-semibold text-stone-100 text-sm capitalize truncate">
                                                {item.nombre}
                                            </h3>
                                            <span className="font-mono text-[10px] text-stone-500 shrink-0">
                                                #{String(item.id).slice(-6)}
                                            </span>
                                        </div>

                                        {/* Room Tags */}
                                        <div className="mt-2.5 min-h-6">
                                            {count > 0 ? (
                                                <div className="flex flex-wrap items-center gap-1">
                                                    {habs.slice(0, 4).map((h) => (
                                                        <span
                                                            key={h.id}
                                                            className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-stone-950 border border-stone-800 text-stone-300"
                                                        >
                                                            #{h.numero}
                                                        </span>
                                                    ))}
                                                    {habs.length > 4 && (
                                                        <span className="text-[10px] text-stone-500 font-mono">
                                                            +{habs.length - 4} más
                                                        </span>
                                                    )}
                                                </div>
                                            ) : (
                                                <span className="text-[11px] text-amber-400 font-medium">
                                                    Sin habitaciones asociadas
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Pricing Row */}
                                    <div className="pt-2 border-t border-stone-800/60 flex items-baseline justify-between">
                                        <span className="text-[10px] uppercase font-semibold text-stone-500">
                                            Tarifa base
                                        </span>
                                        <span className="text-xs font-mono font-semibold text-stone-200 tabular-nums">
                                            {minPrecio > 0 ? (
                                                minPrecio === maxPrecio ? (
                                                    formatPrice(minPrecio)
                                                ) : (
                                                    `${formatPrice(minPrecio)} – ${formatPrice(maxPrecio)}`
                                                )
                                            ) : (
                                                <span className="text-stone-500 text-[11px]">No configurada</span>
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* Card Footer Actions */}
                                <div className="p-3 bg-stone-950/80 border-t border-stone-800/80 flex items-center justify-end gap-1.5">
                                    <Link
                                        href={`/dashboard/habitacion/categorias/new?id=${item.id}`}
                                        className="flex-1 h-8 px-2 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                        <PencilSquareIcon className="w-3.5 h-3.5 text-stone-400" />
                                        <span>Editar</span>
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setCategoriaToDelete(item);
                                            setIsDeleteModalOpen(true);
                                        }}
                                        className="h-8 w-8 rounded-lg border border-stone-800 bg-stone-900 hover:bg-rose-950/40 hover:border-rose-900/60 text-stone-400 hover:text-rose-400 inline-flex items-center justify-center transition-colors cursor-pointer"
                                        title="Eliminar categoría"
                                    >
                                        <TrashIcon className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* 5. Pagination Toolbar */}
            {filteredAndSortedItems.length > 0 && (
                <div className="gsap-fade-in rounded-xl border border-stone-800 bg-stone-900/60 px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-400">
                    <div className="flex items-center gap-3">
                        <span>
                            Mostrando <strong className="text-stone-200">{paginatedItems.length}</strong> de{' '}
                            <strong className="text-stone-200">{filteredAndSortedItems.length}</strong> categorías
                        </span>
                        <div className="hidden sm:flex items-center gap-1.5 border-l border-stone-800 pl-3">
                            <span>Filas:</span>
                            <select
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="h-7 rounded border border-stone-800 bg-stone-900 px-2 text-xs text-stone-200 focus:outline-hidden cursor-pointer"
                            >
                                <option value="6">6</option>
                                <option value="8">8</option>
                                <option value="12">12</option>
                                <option value="24">24</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={page === 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="h-8 px-2.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center gap-1 cursor-pointer"
                        >
                            <ChevronLeftIcon className="w-3.5 h-3.5" />
                            <span>Anterior</span>
                        </button>
                        <span className="px-2 font-mono tabular-nums text-stone-300">
                            Página {page} de {totalPages}
                        </span>
                        <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            className="h-8 px-2.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 disabled:opacity-40 disabled:pointer-events-none transition-colors inline-flex items-center gap-1 cursor-pointer"
                        >
                            <span>Siguiente</span>
                            <ChevronRightIcon className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            )}

            {/* 6. Confirmation Deletion Dialog (Headless UI) */}
            <Dialog
                open={isDeleteModalOpen}
                onClose={() => {
                    if (deleteStatus !== 'executing') {
                        setIsDeleteModalOpen(false);
                        setCategoriaToDelete(null);
                    }
                }}
                className="relative z-50 font-sans"
            >
                <div className="fixed inset-0 bg-black/75 backdrop-blur-xs" aria-hidden="true" />
                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <DialogPanel className="w-full max-w-md rounded-xl border border-stone-800 bg-stone-950 p-6 shadow-2xl text-stone-200 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 shrink-0">
                                <ExclamationTriangleIcon className="w-5 h-5" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-bold text-white">
                                    Eliminar categoría
                                </DialogTitle>
                                <span className="text-xs text-stone-400">
                                    Confirmación de retiro del catálogo
                                </span>
                            </div>
                        </div>

                        <div className="text-xs text-stone-400 space-y-2 leading-relaxed">
                            <p>
                                ¿Está seguro de que desea eliminar la categoría{' '}
                                <strong className="text-white font-semibold">
                                    {categoriaToDelete?.nombre}
                                </strong>
                                ?
                            </p>
                            {(categoriaToDelete?.habitaciones || []).length > 0 && (
                                <div className="p-3 rounded-lg border border-amber-500/20 bg-amber-500/10 text-amber-300 text-[11px]">
                                    <strong>Atención:</strong> Esta categoría cuenta actualmente con{' '}
                                    <strong className="underline">
                                        {(categoriaToDelete?.habitaciones || []).length} habitación(es)
                                    </strong>{' '}
                                    asignada(s). Deberá reasignarlas antes de que puedan quedar operativas sin tipo.
                                </div>
                            )}
                            <p>
                                Esta acción eliminará el registro de la base de datos de manera definitiva.
                            </p>
                        </div>

                        <div className="pt-3 border-t border-stone-800 flex items-center justify-end gap-2.5">
                            <button
                                type="button"
                                disabled={deleteStatus === 'executing'}
                                onClick={() => {
                                    setIsDeleteModalOpen(false);
                                    setCategoriaToDelete(null);
                                }}
                                className="h-9 px-3.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                disabled={deleteStatus === 'executing'}
                                onClick={handleConfirmDelete}
                                className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                                {deleteStatus === 'executing' ? (
                                    <>
                                        <ArrowPathIcon className="w-3.5 h-3.5 animate-spin" />
                                        <span>Eliminando...</span>
                                    </>
                                ) : (
                                    <span>Eliminar definitivamente</span>
                                )}
                            </button>
                        </div>
                    </DialogPanel>
                </div>
            </Dialog>
        </div>
    );
}

'use client';

import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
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
    MagnifyingGlassIcon,
    XMarkIcon,
    FunnelIcon,
    ChevronDownIcon,
    CheckCircleIcon,
    ArrowPathIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    PencilSquareIcon,
    TrashIcon,
    UserGroupIcon,
    PlusIcon,
    TagIcon,
    ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import formatPrice from '@/lib/format-price';
import { useAction } from 'next-safe-action/hooks';
import { deleteHabitacionAction } from '@/server/actions/delete-habitacion-action';
import Loader from './Loader';

export interface HabitacionItem {
    id: string;
    numero: number;
    nivel: number;
    nombre?: string | null;
    descripcion?: string | null;
    precio: number;
    capacidad?: number | null;
    estado?: string | null;
    is_active?: boolean | null;
    imagenes?: string[] | null;
    idTipo?: string;
    tipoHabitacion?: {
        id?: string;
        nombre: string;
        imagen?: string | null;
    } | null;
    amenitiesHabitacion?: {
        id?: string;
        habitacionId?: string;
        amenitiesId?: string;
        amenities?: {
            id?: string;
            nombre: string;
        } | null;
    }[];
    estadias?: {
        id?: string;
        fechaEntrada?: Date | string;
        fechaSalida?: Date | string;
        estadoPago?: string;
    }[];
}

interface NivelItem {
    id?: string;
    nivel: number;
}

interface CategoriaItem {
    id: string;
    nombre: string;
    imagen?: string | null;
}

interface TablaProps {
    habitaciones: HabitacionItem[];
    nivelesHotel?: NivelItem[];
    categorias?: CategoriaItem[];
}

type EstadoFilter = 'all' | 'libre' | 'ocupado' | 'reservado' | 'limpieza' | 'mantenimiento';
type OrdenamientoKey = 'numero-asc' | 'numero-desc' | 'precio-desc' | 'precio-asc' | 'nivel-asc';

const statusConfig: Record<string, { label: string; badgeClass: string; dotClass: string }> = {
    libre: {
        label: 'Libre',
        badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80',
        dotClass: 'bg-emerald-400',
    },
    disponible: {
        label: 'Disponible',
        badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80',
        dotClass: 'bg-emerald-400',
    },
    ocupado: {
        label: 'Ocupada',
        badgeClass: 'bg-rose-950/70 text-rose-300 border-rose-800/80',
        dotClass: 'bg-rose-400',
    },
    ocupada: {
        label: 'Ocupada',
        badgeClass: 'bg-rose-950/70 text-rose-300 border-rose-800/80',
        dotClass: 'bg-rose-400',
    },
    reservado: {
        label: 'Reservada',
        badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-800/80',
        dotClass: 'bg-amber-400',
    },
    reservada: {
        label: 'Reservada',
        badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-800/80',
        dotClass: 'bg-amber-400',
    },
    limpieza: {
        label: 'Limpieza',
        badgeClass: 'bg-sky-950/70 text-sky-300 border-sky-800/80',
        dotClass: 'bg-sky-400',
    },
    mantenimiento: {
        label: 'Mantenimiento',
        badgeClass: 'bg-stone-800/80 text-stone-300 border-stone-700/80',
        dotClass: 'bg-stone-400',
    },
};

export default function Tabla({
    habitaciones = [],
    nivelesHotel = [],
    categorias = [],
}: TablaProps) {
    const router = useRouter();

    // Filters and search state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedEstado, setSelectedEstado] = useState<EstadoFilter>('all');
    const [selectedNivel, setSelectedNivel] = useState<string>('all');
    const [selectedCategoria, setSelectedCategoria] = useState<string>('all');
    const [selectedOrden, setSelectedOrden] = useState<OrdenamientoKey>('numero-asc');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);

    // Modal state for delete confirmation
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [roomToDelete, setRoomToDelete] = useState<HabitacionItem | null>(null);

    // Delete action
    const { execute: executeDelete, status: deleteStatus } = useAction(deleteHabitacionAction, {
        onSuccess: ({ data }) => {
            if (data?.ok) {
                addToast({
                    title: 'Éxito',
                    description: data.msg,
                    color: 'success',
                });
                setIsDeleteOpen(false);
                setRoomToDelete(null);
            } else {
                addToast({
                    title: 'Error',
                    description: data?.msg || 'Error al eliminar la habitación',
                    color: 'danger',
                });
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Error al procesar la solicitud de eliminación',
                color: 'danger',
            });
        },
    });

    const confirmDelete = useCallback(() => {
        if (!roomToDelete?.id) return;
        executeDelete({ id: roomToDelete.id });
    }, [roomToDelete, executeDelete]);

    // Available floors list for filtering
    const availableNiveles = useMemo(() => {
        if (nivelesHotel.length > 0) {
            return nivelesHotel.map((n) => n.nivel).sort((a, b) => a - b);
        }
        const set = new Set<number>();
        habitaciones.forEach((h) => {
            if (h.nivel) set.add(Number(h.nivel));
        });
        return Array.from(set).sort((a, b) => a - b);
    }, [nivelesHotel, habitaciones]);

    // Available categories list for filtering
    const availableCategorias = useMemo(() => {
        if (categorias.length > 0) return categorias;
        const map = new Map<string, { id: string; nombre: string }>();
        habitaciones.forEach((h) => {
            if (h.tipoHabitacion?.nombre) {
                const id = h.idTipo || h.tipoHabitacion.id || h.tipoHabitacion.nombre;
                map.set(id, { id, nombre: h.tipoHabitacion.nombre });
            }
        });
        return Array.from(map.values());
    }, [categorias, habitaciones]);

    // Operational statistics calculation
    const stats = useMemo(() => {
        const total = habitaciones.length;
        let libres = 0;
        let ocupadas = 0;
        let reservadas = 0;
        let limpieza = 0;
        let mantenimiento = 0;
        let totalTarifas = 0;
        const nivelesSet = new Set<number>();

        habitaciones.forEach((item) => {
            const st = (item.estado || 'libre').toLowerCase();
            if (st === 'libre' || st === 'disponible') libres++;
            else if (st === 'ocupado' || st === 'ocupada') ocupadas++;
            else if (st === 'reservado' || st === 'reservada') reservadas++;
            else if (st === 'limpieza') limpieza++;
            else if (st === 'mantenimiento') mantenimiento++;
            else libres++;

            totalTarifas += Number(item.precio || 0);
            if (item.nivel) nivelesSet.add(Number(item.nivel));
        });

        const totalNiveles = nivelesHotel.length || (nivelesSet.size > 0 ? nivelesSet.size : 1);
        const porcentajeDisponibilidad = total > 0 ? Math.round((libres / total) * 100) : 0;
        const noOperativas = limpieza + mantenimiento;
        const tarifaPromedio = total > 0 ? totalTarifas / total : 0;

        return {
            total,
            libres,
            ocupadas,
            reservadas,
            limpieza,
            mantenimiento,
            noOperativas,
            totalNiveles,
            porcentajeDisponibilidad,
            tarifaPromedio,
        };
    }, [habitaciones, nivelesHotel]);

    // Filtering and sorting logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...habitaciones];

        // Search query filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((item) => {
                const roomNum = String(item.numero || '');
                const roomName = (item.nombre || '').toLowerCase();
                const catName = (item.tipoHabitacion?.nombre || '').toLowerCase();
                const desc = (item.descripcion || '').toLowerCase();
                const floor = `nivel ${item.nivel} piso ${item.nivel}`;

                return (
                    roomNum.includes(q) ||
                    roomName.includes(q) ||
                    catName.includes(q) ||
                    desc.includes(q) ||
                    floor.includes(q)
                );
            });
        }

        // Estado filter
        if (selectedEstado !== 'all') {
            result = result.filter((item) => {
                const st = (item.estado || 'libre').toLowerCase();
                if (selectedEstado === 'libre') return st === 'libre' || st === 'disponible';
                if (selectedEstado === 'ocupado') return st === 'ocupado' || st === 'ocupada';
                if (selectedEstado === 'reservado') return st === 'reservado' || st === 'reservada';
                if (selectedEstado === 'limpieza') return st === 'limpieza';
                if (selectedEstado === 'mantenimiento') return st === 'mantenimiento';
                return true;
            });
        }

        // Nivel filter
        if (selectedNivel !== 'all') {
            const targetNivel = Number(selectedNivel);
            result = result.filter((item) => Number(item.nivel) === targetNivel);
        }

        // Categoria filter
        if (selectedCategoria !== 'all') {
            result = result.filter((item) => {
                const catId = item.idTipo || item.tipoHabitacion?.id;
                return catId === selectedCategoria || item.tipoHabitacion?.nombre === selectedCategoria;
            });
        }

        // Sorting
        result.sort((a, b) => {
            const numA = Number(a.numero || 0);
            const numB = Number(b.numero || 0);
            const priceA = Number(a.precio || 0);
            const priceB = Number(b.precio || 0);
            const nivelA = Number(a.nivel || 0);
            const nivelB = Number(b.nivel || 0);

            if (selectedOrden === 'numero-asc') return numA - numB;
            if (selectedOrden === 'numero-desc') return numB - numA;
            if (selectedOrden === 'precio-desc') return priceB - priceA;
            if (selectedOrden === 'precio-asc') return priceA - priceB;
            if (selectedOrden === 'nivel-asc') {
                if (nivelA !== nivelB) return nivelA - nivelB;
                return numA - numB;
            }
            return 0;
        });

        return result;
    }, [habitaciones, searchQuery, selectedEstado, selectedNivel, selectedCategoria, selectedOrden]);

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

    const hasActiveFilters =
        searchQuery !== '' ||
        selectedEstado !== 'all' ||
        selectedNivel !== 'all' ||
        selectedCategoria !== 'all' ||
        selectedOrden !== 'numero-asc';

    return (
        <div className="w-full space-y-6 pb-12 font-sans">
            {deleteStatus === 'executing' && <Loader />}

            {/* 1. Header: Page Title and Scope (Refined Typography Hierarchy matching porcobrar) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Inventario de Habitaciones
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        Administración de habitaciones, asignación por pisos, tarifas por noche y control del estado operativo del hotel.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start sm:self-auto">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedEstado('all');
                                setSelectedNivel('all');
                                setSelectedCategoria('all');
                                setSelectedOrden('numero-asc');
                                setPage(1);
                            }}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                            <span>Restablecer filtros</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/habitacion/categorias')}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                        <TagIcon className="w-3.5 h-3.5 text-stone-400" />
                        <span>Categorías</span>
                    </button>

                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/habitacion/new')}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-stone-100 hover:bg-white text-stone-900 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                        <PlusIcon className="w-3.5 h-3.5 text-stone-900 stroke-2" />
                        <span>Nueva Habitación</span>
                    </button>
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Total Registradas */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Total de habitaciones</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {stats.total}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            en <span className="font-semibold text-stone-200">{stats.totalNiveles}</span> {stats.totalNiveles === 1 ? 'nivel' : 'niveles'} {stats.total > 0 ? `• Tarifa prom. ${formatPrice(stats.tarifaPromedio)}` : ''}
                        </p>
                    </div>
                </div>

                {/* Metric 2: Disponibles (Libres) */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Disponibles (Libres)</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-emerald-400 tracking-tight tabular-nums font-mono">
                            {stats.libres}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">hab.</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.porcentajeDisponibilidad}%</span> de disponibilidad inmediata
                        </p>
                    </div>
                </div>

                {/* Metric 3: Ocupadas / Reservadas */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Ocupadas / En Estadía</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-stone-100 tracking-tight tabular-nums font-mono">
                            {stats.ocupadas}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">activas</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.reservadas}</span> {stats.reservadas === 1 ? 'reserva confirmada' : 'reservas confirmadas'}
                        </p>
                    </div>
                </div>

                {/* Metric 4: Limpieza y Mantenimiento */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Fuera de servicio</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className={cn(
                            'text-2xl sm:text-3xl font-bold tracking-tight tabular-nums font-mono',
                            stats.noOperativas > 0 ? 'text-amber-400' : 'text-stone-300'
                        )}>
                            {stats.noOperativas}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">hab.</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            {stats.limpieza} en limpieza • {stats.mantenimiento} en mant.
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
                        placeholder="Buscar por número, categoría o descripción..."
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
                    {/* Estado Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer">
                            <FunnelIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>
                                {selectedEstado === 'all'
                                    ? 'Todos los estados'
                                    : selectedEstado === 'libre'
                                        ? 'Libres (Disponibles)'
                                        : selectedEstado === 'ocupado'
                                            ? 'Ocupadas'
                                            : selectedEstado === 'reservado'
                                                ? 'Reservadas'
                                                : selectedEstado === 'limpieza'
                                                    ? 'En Limpieza'
                                                    : 'En Mantenimiento'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>
                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[200px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            {[
                                { id: 'all', label: 'Todos los estados' },
                                { id: 'libre', label: 'Libres (Disponibles)' },
                                { id: 'ocupado', label: 'Ocupadas' },
                                { id: 'reservado', label: 'Reservadas' },
                                { id: 'limpieza', label: 'En Limpieza' },
                                { id: 'mantenimiento', label: 'En Mantenimiento' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedEstado(opt.id as EstadoFilter);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedEstado === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedEstado === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Nivel / Piso Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer">
                            <span>
                                {selectedNivel === 'all' ? 'Todos los pisos' : `Nivel ${selectedNivel}`}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>
                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[170px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            <MenuItem>
                                {({ focus }) => (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedNivel('all');
                                            setPage(1);
                                        }}
                                        className={cn(
                                            'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                            focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                            selectedNivel === 'all' && 'font-semibold text-white'
                                        )}
                                    >
                                        <span>Todos los pisos</span>
                                        {selectedNivel === 'all' && (
                                            <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                        )}
                                    </button>
                                )}
                            </MenuItem>
                            {availableNiveles.map((lvl) => (
                                <MenuItem key={lvl}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedNivel(String(lvl));
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedNivel === String(lvl) && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>Nivel {lvl}</span>
                                            {selectedNivel === String(lvl) && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Categoria Filter Menu */}
                    {availableCategorias.length > 0 && (
                        <Menu as="div" className="relative inline-block text-left">
                            <MenuButton className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer">
                                <span className="truncate max-w-[130px]">
                                    {selectedCategoria === 'all'
                                        ? 'Categorías'
                                        : availableCategorias.find((c) => c.id === selectedCategoria)?.nombre || 'Categoría'}
                                </span>
                                <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            </MenuButton>
                            <MenuItems
                                transition
                                anchor={{ to: 'bottom start', gap: 4 }}
                                className="z-50 min-w-[200px] max-h-60 overflow-y-auto rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                            >
                                <MenuItem>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedCategoria('all');
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedCategoria === 'all' && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>Todas las categorías</span>
                                            {selectedCategoria === 'all' && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                                {availableCategorias.map((cat) => (
                                    <MenuItem key={cat.id}>
                                        {({ focus }) => (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedCategoria(cat.id);
                                                    setPage(1);
                                                }}
                                                className={cn(
                                                    'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                    focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                    selectedCategoria === cat.id && 'font-semibold text-white'
                                                )}
                                            >
                                                <span className="truncate">{cat.nombre}</span>
                                                {selectedCategoria === cat.id && (
                                                    <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                                )}
                                            </button>
                                        )}
                                    </MenuItem>
                                ))}
                            </MenuItems>
                        </Menu>
                    )}

                    {/* Sorting Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer">
                            <span>
                                {selectedOrden === 'numero-asc'
                                    ? 'N° habitación: menor a mayor'
                                    : selectedOrden === 'numero-desc'
                                        ? 'N° habitación: mayor a menor'
                                        : selectedOrden === 'precio-desc'
                                            ? 'Precio: mayor primero'
                                            : selectedOrden === 'precio-asc'
                                                ? 'Precio: menor primero'
                                                : 'Por piso / nivel'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>
                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[210px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            {[
                                { id: 'numero-asc', label: 'N° habitación: menor a mayor' },
                                { id: 'numero-desc', label: 'N° habitación: mayor a menor' },
                                { id: 'precio-desc', label: 'Precio: mayor primero' },
                                { id: 'precio-asc', label: 'Precio: menor primero' },
                                { id: 'nivel-asc', label: 'Por nivel de piso' },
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
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Counter Tag */}
                    <div className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900/60 text-stone-400 text-xs font-medium inline-flex items-center tabular-nums">
                        {filteredAndSortedItems.length} {filteredAndSortedItems.length === 1 ? 'habitación' : 'habitaciones'}
                    </div>
                </div>
            </div>

            {/* 4. Main Operational Data Table */}
            <div className="rounded-xl border border-stone-800 bg-stone-900/60 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b border-stone-800 bg-stone-950/90 text-stone-400 text-[11px] font-semibold uppercase tracking-wider">
                                <th className="py-3 px-4">Habitación</th>
                                <th className="py-3 px-4">Nivel / Piso</th>
                                <th className="py-3 px-4">Categoría & Detalles</th>
                                <th className="py-3 px-4">Capacidad</th>
                                <th className="py-3 px-4 text-right">Tarifa / Noche</th>
                                <th className="py-3 px-4 text-center">Estado</th>
                                <th className="py-3 px-4 text-right">Acciones</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-stone-800/60">
                            {paginatedItems.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-stone-400 space-y-3">
                                        <BuildingOfficeIcon className="w-10 h-10 mx-auto text-stone-600 stroke-1" />
                                        <p className="text-sm font-semibold text-stone-200">
                                            {habitaciones.length === 0
                                                ? 'No hay habitaciones registradas en el hotel'
                                                : 'No se encontraron habitaciones para los filtros aplicados'}
                                        </p>
                                        <p className="text-xs text-stone-500 max-w-sm mx-auto">
                                            {habitaciones.length === 0
                                                ? 'Empieza registrando la primera habitación para administrar tarifas, estados y reservas.'
                                                : 'Prueba ajustando los términos de búsqueda o limpiando los filtros seleccionados.'}
                                        </p>
                                        {habitaciones.length === 0 ? (
                                            <button
                                                type="button"
                                                onClick={() => router.push('/dashboard/habitacion/new')}
                                                className="mt-2 inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-stone-100 hover:bg-white text-stone-900 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                                            >
                                                <PlusIcon className="w-3.5 h-3.5 stroke-2" />
                                                <span>Registrar primera habitación</span>
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSearchQuery('');
                                                    setSelectedEstado('all');
                                                    setSelectedNivel('all');
                                                    setSelectedCategoria('all');
                                                    setSelectedOrden('numero-asc');
                                                    setPage(1);
                                                }}
                                                className="mt-2 inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs font-medium transition-colors cursor-pointer"
                                            >
                                                <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                                                <span>Restablecer filtros</span>
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ) : (
                                paginatedItems.map((room) => {
                                    const statusKey = (room.estado || 'libre').toLowerCase();
                                    const status = statusConfig[statusKey] || {
                                        label: room.estado || 'N/D',
                                        badgeClass: 'bg-stone-800/80 text-stone-300 border-stone-700/80',
                                        dotClass: 'bg-stone-400',
                                    };

                                    const amenitiesList = (room.amenitiesHabitacion || [])
                                        .map((a) => a.amenities?.nombre)
                                        .filter(Boolean) as string[];

                                    return (
                                        <tr
                                            key={room.id}
                                            className="hover:bg-stone-800/30 transition-colors"
                                        >
                                            {/* 1. Habitación (N°) */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="flex items-center gap-2.5">
                                                    <span className="font-mono text-sm font-bold text-stone-100 bg-stone-950 px-2.5 py-1 rounded border border-stone-800 shrink-0">
                                                        N° {room.numero}
                                                    </span>
                                                    {room.nombre && (
                                                        <span className="font-medium text-stone-300 text-xs truncate max-w-[120px]" title={room.nombre}>
                                                            {room.nombre}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* 2. Nivel / Piso */}
                                            <td className="py-3.5 px-4 align-top">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium text-stone-300 bg-stone-950/80 border border-stone-800 font-mono">
                                                    Piso {room.nivel}
                                                </span>
                                            </td>

                                            {/* 3. Categoría & Detalles */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="flex items-start gap-3">
                                                    {room.tipoHabitacion?.imagen ? (
                                                        <div className="relative size-10 rounded-lg overflow-hidden border border-stone-800 bg-stone-950 shrink-0">
                                                            <Image
                                                                src={room.tipoHabitacion.imagen}
                                                                alt={room.tipoHabitacion.nombre}
                                                                fill
                                                                className="object-cover"
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div className="size-10 rounded-lg bg-stone-950 border border-stone-800 flex items-center justify-center shrink-0 text-stone-400">
                                                            <BuildingOfficeIcon className="size-5 text-stone-400" />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0 space-y-1">
                                                        <span className="block font-semibold text-stone-100 text-xs">
                                                            {room.tipoHabitacion?.nombre || 'Sin categoría'}
                                                        </span>
                                                        {amenitiesList.length > 0 && (
                                                            <div className="flex flex-wrap items-center gap-1">
                                                                {amenitiesList.slice(0, 3).map((am, i) => (
                                                                    <span
                                                                        key={i}
                                                                        className="text-[10px] text-stone-400 bg-stone-950 px-1.5 py-0.5 rounded border border-stone-800/80"
                                                                    >
                                                                        {am}
                                                                    </span>
                                                                ))}
                                                                {amenitiesList.length > 3 && (
                                                                    <span className="text-[10px] text-stone-500 font-mono">
                                                                        +{amenitiesList.length - 3} más
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                        {room.descripcion && (
                                                            <p className="text-[11px] text-stone-400 truncate max-w-xs" title={room.descripcion}>
                                                                {room.descripcion}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 4. Capacidad */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="inline-flex items-center gap-1.5 text-xs text-stone-300 font-mono">
                                                    <UserGroupIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                                    <span>{room.capacidad ?? 1} {room.capacidad === 1 ? 'huésped' : 'huéspedes'}</span>
                                                </div>
                                            </td>

                                            {/* 5. Tarifa / Noche */}
                                            <td className="py-3.5 px-4 align-top text-right">
                                                <span className="text-sm font-bold text-stone-100 font-mono tabular-nums tracking-tight">
                                                    {formatPrice(room.precio)}
                                                </span>
                                                <span className="block text-[11px] text-stone-400 font-mono">por noche</span>
                                            </td>

                                            {/* 6. Estado */}
                                            <td className="py-3.5 px-4 align-top text-center">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] font-medium border',
                                                        status.badgeClass
                                                    )}
                                                >
                                                    <span className={cn('size-1.5 rounded-full shrink-0', status.dotClass)} />
                                                    <span>{status.label}</span>
                                                </span>
                                            </td>

                                            {/* 7. Acciones */}
                                            <td className="py-3.5 px-4 align-top text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => router.push(`/dashboard/habitacion/new?id=${room.id}`)}
                                                        title="Editar habitación"
                                                        aria-label={`Editar habitación ${room.numero}`}
                                                        className="p-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-100 hover:border-stone-700 transition-colors cursor-pointer"
                                                    >
                                                        <PencilSquareIcon className="size-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setRoomToDelete(room);
                                                            setIsDeleteOpen(true);
                                                        }}
                                                        title="Eliminar habitación"
                                                        aria-label={`Eliminar habitación ${room.numero}`}
                                                        className="p-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-rose-950/40 hover:border-rose-800/60 text-stone-400 hover:text-rose-400 transition-colors cursor-pointer"
                                                    >
                                                        <TrashIcon className="size-4" />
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

                {/* Table Footer: Rows per page & Pagination */}
                {filteredAndSortedItems.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 border-t border-stone-800/80 bg-stone-950/50 text-xs text-stone-400">
                        <div className="flex items-center gap-2">
                            <span>Filas por página:</span>
                            <select
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="h-8 px-2 rounded-lg bg-stone-900 border border-stone-800 text-stone-200 text-xs focus:outline-hidden focus:border-stone-600 cursor-pointer"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                            <span className="hidden sm:inline text-stone-500">•</span>
                            <span className="tabular-nums">
                                Mostrando {Math.min((page - 1) * rowsPerPage + 1, filteredAndSortedItems.length)} - {Math.min(page * rowsPerPage, filteredAndSortedItems.length)} de {filteredAndSortedItems.length}
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="h-8 px-2.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 disabled:opacity-40 disabled:cursor-not-allowed text-xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                            >
                                <ChevronLeftIcon className="size-3.5" />
                                <span>Anterior</span>
                            </button>
                            <span className="px-2 font-mono text-stone-300 tabular-nums">
                                {page} / {totalPages}
                            </span>
                            <button
                                type="button"
                                disabled={page >= totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="h-8 px-2.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 disabled:opacity-40 disabled:cursor-not-allowed text-xs transition-colors inline-flex items-center gap-1 cursor-pointer"
                            >
                                <span>Siguiente</span>
                                <ChevronRightIcon className="size-3.5" />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* 5. Confirmation Modal: Eliminar Habitación (matching porcobrar dialogs) */}
            <Dialog
                open={isDeleteOpen}
                onClose={() => {
                    setIsDeleteOpen(false);
                    setRoomToDelete(null);
                }}
                className="relative z-50"
            >
                <div className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity" aria-hidden="true" />
                <div className="fixed inset-0 flex items-center justify-center p-4">
                    <DialogPanel className="w-full max-w-md rounded-2xl bg-stone-950 border border-stone-800 p-6 shadow-2xl text-left">
                        <div className="flex items-start gap-4">
                            <div className="size-10 rounded-xl bg-rose-950/70 border border-rose-800/80 flex items-center justify-center text-rose-400 shrink-0">
                                <ExclamationTriangleIcon className="size-5" />
                            </div>
                            <div className="space-y-1">
                                <DialogTitle className="text-base font-bold text-stone-100">
                                    Eliminar Habitación N° {roomToDelete?.numero}
                                </DialogTitle>
                                <p className="text-xs text-stone-400 leading-relaxed">
                                    ¿Estás seguro de que deseas eliminar la habitación{' '}
                                    <span className="font-semibold text-stone-200">#{roomToDelete?.numero}</span>
                                    {roomToDelete?.tipoHabitacion?.nombre ? ` (${roomToDelete.tipoHabitacion.nombre})` : ''}?
                                    Esta acción es irreversible y removerá el registro de inventario.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex items-center justify-end gap-2.5">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsDeleteOpen(false);
                                    setRoomToDelete(null);
                                }}
                                className="h-9 px-3.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                onClick={confirmDelete}
                                className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center gap-1.5"
                            >
                                <TrashIcon className="size-3.5" />
                                <span>Confirmar Eliminación</span>
                            </button>
                        </div>
                    </DialogPanel>
                </div>
            </Dialog>
        </div>
    );
}

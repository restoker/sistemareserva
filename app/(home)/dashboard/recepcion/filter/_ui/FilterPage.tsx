'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import {
    ArrowLeftIcon,
    ArrowsUpDownIcon,
    BuildingOffice2Icon,
    ChevronDownIcon,
    ListBulletIcon,
    MagnifyingGlassIcon,
    Squares2X2Icon,
    UserGroupIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { Habitacion } from '@/interfaces';
import formatPrice from '@/lib/format-price';

interface FilterPageProps {
    rooms: Habitacion[];
}

type SortOption = 'numero-asc' | 'numero-desc' | 'precio-asc' | 'precio-desc';
type ViewMode = 'grid' | 'list';

interface EstadoConfig {
    value: string;
    label: string;
    dotClass: string;
    badgeClass: string;
}

const ESTADOS_CONFIG: EstadoConfig[] = [
    {
        value: 'todos',
        label: 'Todos',
        dotClass: 'bg-zinc-500',
        badgeClass: 'bg-zinc-100 text-zinc-800 border-zinc-200',
    },
    {
        value: 'libre',
        label: 'Libre',
        dotClass: 'bg-emerald-600',
        badgeClass: 'bg-emerald-50 text-emerald-950 border-emerald-200',
    },
    {
        value: 'ocupado',
        label: 'Ocupado',
        dotClass: 'bg-rose-600',
        badgeClass: 'bg-rose-50 text-rose-950 border-rose-200',
    },
    {
        value: 'reservado',
        label: 'Reservado',
        dotClass: 'bg-amber-600',
        badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
    },
    {
        value: 'limpieza',
        label: 'Limpieza',
        dotClass: 'bg-sky-600',
        badgeClass: 'bg-sky-50 text-sky-950 border-sky-200',
    },
    {
        value: 'mantenimiento',
        label: 'Mantenimiento',
        dotClass: 'bg-orange-600',
        badgeClass: 'bg-orange-50 text-orange-950 border-orange-200',
    },
];

const SORT_LABELS: Record<SortOption, string> = {
    'numero-asc': 'Número (menor a mayor)',
    'numero-desc': 'Número (mayor a menor)',
    'precio-asc': 'Tarifa (menor a mayor)',
    'precio-desc': 'Tarifa (mayor a menor)',
};

const DEFAULT_ROOM_IMAGE = '/img/room.webp';
const MISSING_VALUE = '-';

function classNames(...classes: (string | boolean | undefined)[]) {
    return classes.filter(Boolean).join(' ');
}

function getEstadoConfig(estado: Habitacion['estado']): EstadoConfig {
    return (
        ESTADOS_CONFIG.find((item) => item.value === estado) ?? {
            value: estado || 'desconocido',
            label: estado || 'Sin estado',
            dotClass: 'bg-zinc-500',
            badgeClass: 'bg-zinc-100 text-zinc-800 border-zinc-200',
        }
    );
}

function getRoomImage(room: Habitacion): string {
    return room.imagenes?.[0] || room.tipoHabitacion?.imagen || DEFAULT_ROOM_IMAGE;
}

const FilterPage = ({ rooms = [] }: FilterPageProps) => {
    const [selectedEstado, setSelectedEstado] = useState<string>('todos');
    const [selectedTipo, setSelectedTipo] = useState<string>('todos');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [sortBy, setSortBy] = useState<SortOption>('numero-asc');
    const [viewMode, setViewMode] = useState<ViewMode>('grid');

    const availableTipos = useMemo(() => {
        const set = new Set<string>();
        rooms.forEach((room) => {
            if (room.tipoHabitacion?.nombre) {
                set.add(room.tipoHabitacion.nombre);
            }
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
    }, [rooms]);

    const estadoCounts = useMemo(() => {
        const counts: Record<string, number> = { todos: rooms.length };
        rooms.forEach((room) => {
            if (room.estado) {
                counts[room.estado] = (counts[room.estado] ?? 0) + 1;
            }
        });
        return counts;
    }, [rooms]);

    const tipoCounts = useMemo(() => {
        const counts: Record<string, number> = { todos: rooms.length };
        rooms.forEach((room) => {
            const nombre = room.tipoHabitacion?.nombre;
            if (nombre) {
                counts[nombre] = (counts[nombre] ?? 0) + 1;
            }
        });
        return counts;
    }, [rooms]);

    const hasActiveFilters =
        selectedEstado !== 'todos' ||
        selectedTipo !== 'todos' ||
        searchQuery.trim().length > 0;

    const clearAllFilters = () => {
        setSelectedEstado('todos');
        setSelectedTipo('todos');
        setSearchQuery('');
    };

    const filteredRooms = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();

        const result = rooms.filter((room) => {
            const matchEstado = selectedEstado === 'todos' || room.estado === selectedEstado;
            const matchTipo =
                selectedTipo === 'todos' ||
                room.tipoHabitacion?.nombre?.toLowerCase() === selectedTipo.toLowerCase() ||
                room.idTipo === selectedTipo;

            if (!matchEstado || !matchTipo) return false;
            if (!query) return true;

            const numberText = String(room.numero);
            const nameText = (room.nombre || '').toLowerCase();
            const typeText = (room.tipoHabitacion?.nombre || '').toLowerCase();

            return (
                numberText.includes(query) ||
                nameText.includes(query) ||
                typeText.includes(query)
            );
        });

        result.sort((a, b) => {
            switch (sortBy) {
                case 'numero-desc':
                    return b.numero - a.numero;
                case 'precio-asc':
                    return a.precio - b.precio;
                case 'precio-desc':
                    return b.precio - a.precio;
                case 'numero-asc':
                default:
                    return a.numero - b.numero;
            }
        });

        return result;
    }, [rooms, selectedEstado, selectedTipo, searchQuery, sortBy]);

    return (
        <div className="light-form w-full max-w-7xl mx-auto space-y-6 pb-6">
            {/* Page Header */}
            <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-5 border-b border-zinc-200">
                <div className="flex items-start gap-3.5 min-w-0">
                    <Link
                        href="/dashboard/recepcion"
                        aria-label="Volver a recepción"
                        className="mt-0.5 size-9 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 flex items-center justify-center transition-colors shrink-0"
                    >
                        <ArrowLeftIcon className="size-4" aria-hidden="true" />
                    </Link>

                    <div className="min-w-0">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Explorar habitaciones
                        </h1>
                        <p className="mt-1 text-sm text-zinc-600">
                            Filtra el catálogo por estado operativo, tipo de habitación y tarifa por noche.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-end shrink-0">
                    <span className="text-sm text-zinc-600 tabular-nums">
                        Mostrando <strong className="font-semibold text-zinc-950">{filteredRooms.length}</strong> de{' '}
                        <strong className="font-semibold text-zinc-950">{rooms.length}</strong>
                    </span>
                </div>
            </header>

            {/* Filter & Toolbar Panel */}
            <section
                aria-label="Filtros de habitaciones"
                className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4 sm:p-5 space-y-4"
            >
                {/* Row 1: Search, Sort, View Toggle, Reset */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-md">
                        <MagnifyingGlassIcon
                            className="size-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                            aria-hidden="true"
                        />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar por número, nombre o tipo..."
                            aria-label="Buscar habitaciones"
                            className="h-9 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-8 text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors"
                        />
                        {searchQuery.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label="Limpiar búsqueda"
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-zinc-500 hover:text-zinc-950 cursor-pointer"
                            >
                                <XMarkIcon className="size-4" aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearAllFilters}
                                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-zinc-300 bg-white text-xs sm:text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:text-zinc-950 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                            >
                                <XMarkIcon className="size-4 text-zinc-500" aria-hidden="true" />
                                Restablecer
                            </button>
                        )}

                        <Menu as="div" className="relative">
                            <MenuButton className="inline-flex items-center gap-2 h-9 px-3 rounded-md border border-zinc-300 bg-white text-xs sm:text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:text-zinc-950 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer">
                                <ArrowsUpDownIcon className="size-4 text-zinc-500" aria-hidden="true" />
                                <span>{SORT_LABELS[sortBy]}</span>
                                <ChevronDownIcon className="size-4 text-zinc-500" aria-hidden="true" />
                            </MenuButton>

                            <MenuItems
                                transition
                                className="absolute right-0 z-20 mt-1.5 w-56 origin-top-right rounded-lg border border-zinc-200 bg-white p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                            >
                                {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                                    <MenuItem key={option}>
                                        <button
                                            type="button"
                                            onClick={() => setSortBy(option)}
                                            className={classNames(
                                                'w-full text-left rounded-md px-3 py-2 text-xs sm:text-sm transition-colors cursor-pointer',
                                                sortBy === option
                                                    ? 'bg-zinc-100 text-zinc-950 font-medium'
                                                    : 'text-zinc-700 data-focus:bg-zinc-100 data-focus:text-zinc-950'
                                            )}
                                        >
                                            {SORT_LABELS[option]}
                                        </button>
                                    </MenuItem>
                                ))}
                            </MenuItems>
                        </Menu>

                        <div
                            role="group"
                            aria-label="Modo de visualización"
                            className="inline-flex h-9 items-center rounded-md border border-zinc-300 bg-zinc-100 p-0.5"
                        >
                            <button
                                type="button"
                                onClick={() => setViewMode('grid')}
                                aria-label="Vista en cuadrícula"
                                aria-pressed={viewMode === 'grid'}
                                className={classNames(
                                    'inline-flex items-center gap-1.5 h-7 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer',
                                    viewMode === 'grid'
                                        ? 'bg-white text-zinc-950 border border-zinc-200'
                                        : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                                )}
                            >
                                <Squares2X2Icon className="size-4" aria-hidden="true" />
                                <span className="hidden sm:inline">Tarjetas</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('list')}
                                aria-label="Vista en tabla"
                                aria-pressed={viewMode === 'list'}
                                className={classNames(
                                    'inline-flex items-center gap-1.5 h-7 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer',
                                    viewMode === 'list'
                                        ? 'bg-white text-zinc-950 border border-zinc-200'
                                        : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                                )}
                            >
                                <ListBulletIcon className="size-4" aria-hidden="true" />
                                <span className="hidden sm:inline">Lista</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Row 2: Estado & Tipo Filters */}
                <div className="pt-3.5 border-t border-zinc-200 flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Estado Filter */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-medium text-zinc-600 mr-1.5">
                            Estado
                        </span>
                        {ESTADOS_CONFIG.map((est) => {
                            const isSelected = selectedEstado === est.value;
                            const count = estadoCounts[est.value] ?? 0;

                            return (
                                <button
                                    key={est.value}
                                    type="button"
                                    onClick={() => setSelectedEstado(est.value)}
                                    aria-pressed={isSelected}
                                    className={classNames(
                                        'inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900',
                                        isSelected
                                            ? 'bg-zinc-900 text-white border-zinc-900'
                                            : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-400 hover:text-zinc-950'
                                    )}
                                >
                                    {est.value !== 'todos' && (
                                        <span
                                            className={classNames('size-1.5 rounded-full shrink-0', est.dotClass)}
                                            aria-hidden="true"
                                        />
                                    )}
                                    <span>{est.label}</span>
                                    <span
                                        className={classNames(
                                            'tabular-nums text-xs',
                                            isSelected ? 'text-zinc-300' : 'text-zinc-500'
                                        )}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {availableTipos.length > 0 && (
                        <>
                            <div className="hidden lg:block h-5 w-px bg-zinc-200 shrink-0" />

                            {/* Tipo Filter */}
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-medium text-zinc-600 mr-1.5">
                                    Tipo
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSelectedTipo('todos')}
                                    aria-pressed={selectedTipo === 'todos'}
                                    className={classNames(
                                        'inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900',
                                        selectedTipo === 'todos'
                                            ? 'bg-zinc-900 text-white border-zinc-900'
                                            : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-400 hover:text-zinc-950'
                                    )}
                                >
                                    <span>Todos</span>
                                    <span
                                        className={classNames(
                                            'tabular-nums text-xs',
                                            selectedTipo === 'todos' ? 'text-zinc-300' : 'text-zinc-500'
                                        )}
                                    >
                                        {tipoCounts.todos ?? 0}
                                    </span>
                                </button>

                                {availableTipos.map((tipo) => {
                                    const isSelected = selectedTipo === tipo;
                                    const count = tipoCounts[tipo] ?? 0;

                                    return (
                                        <button
                                            key={tipo}
                                            type="button"
                                            onClick={() => setSelectedTipo(tipo)}
                                            aria-pressed={isSelected}
                                            className={classNames(
                                                'inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-900',
                                                isSelected
                                                    ? 'bg-zinc-900 text-white border-zinc-900'
                                                    : 'bg-white text-zinc-700 border-zinc-300 hover:border-zinc-400 hover:text-zinc-950'
                                            )}
                                        >
                                            <span>{tipo}</span>
                                            <span
                                                className={classNames(
                                                    'tabular-nums text-xs',
                                                    isSelected ? 'text-zinc-300' : 'text-zinc-500'
                                                )}
                                            >
                                                {count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </>
                    )}
                </div>
            </section>

            {/* Rooms Display / Empty State */}
            {filteredRooms.length === 0 ? (
                <section className="rounded-lg border border-dashed border-zinc-300 bg-zinc-50/70 p-10 text-center">
                    <BuildingOffice2Icon className="size-5 text-zinc-500 mx-auto" aria-hidden="true" />
                    <h2 className="mt-3 text-base font-semibold text-zinc-950">
                        {rooms.length === 0
                            ? 'No hay habitaciones registradas'
                            : 'Sin habitaciones para este filtro'}
                    </h2>
                    <p className="mt-1.5 text-sm text-zinc-600 max-w-md mx-auto">
                        {rooms.length === 0
                            ? 'Aún no existen habitaciones registradas en el sistema.'
                            : 'Ninguna habitación coincide con la búsqueda o los filtros seleccionados.'}
                    </p>
                    {hasActiveFilters && (
                        <div className="mt-5">
                            <button
                                type="button"
                                onClick={clearAllFilters}
                                className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                            >
                                Restablecer filtros
                            </button>
                        </div>
                    )}
                </section>
            ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredRooms.map((room) => {
                        const estadoConfig = getEstadoConfig(room.estado);
                        const roomImg = getRoomImage(room);

                        return (
                            <article
                                key={room.id}
                                className="flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white hover:border-zinc-300 transition-colors"
                            >
                                <div className="aspect-16/10 w-full bg-zinc-100 relative overflow-hidden border-b border-zinc-200">
                                    <Image
                                        fill
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                                        src={roomImg}
                                        alt={`Habitación ${room.numero}`}
                                        className="object-cover object-center"
                                    />
                                </div>

                                <div className="flex flex-1 flex-col justify-between gap-4 p-4">
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-medium text-zinc-600 tabular-nums">
                                                Hab. {room.numero}
                                                {room.nivel ? ` · Piso ${room.nivel}` : ''}
                                            </span>

                                            <span
                                                className={classNames(
                                                    'inline-flex flex-none whitespace-nowrap items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium border',
                                                    estadoConfig.badgeClass
                                                )}
                                            >
                                                <span
                                                    className={classNames('size-1.5 rounded-full', estadoConfig.dotClass)}
                                                    aria-hidden="true"
                                                />
                                                {estadoConfig.label}
                                            </span>
                                        </div>

                                        <div>
                                            <h2 className="text-base font-semibold text-zinc-950 leading-snug">
                                                {room.nombre || `Habitación ${room.numero}`}
                                            </h2>
                                            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-zinc-600">
                                                <span className="truncate">
                                                    {room.tipoHabitacion?.nombre || 'General'}
                                                </span>
                                                <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
                                                    <UserGroupIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                    {room.capacidad} pers.
                                                </span>
                                            </div>
                                        </div>

                                        {room.descripcion && (
                                            <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed">
                                                {room.descripcion}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-t border-zinc-200 pt-3">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-zinc-600">
                                                Tarifa / noche
                                            </span>
                                            <span className="text-base font-semibold text-zinc-950 tabular-nums">
                                                {formatPrice(room.precio)}
                                            </span>
                                        </div>

                                        {room.estado === 'libre' && (
                                            <Link
                                                href={`/dashboard/recepcion/new?roomId=${room.id}`}
                                                className="inline-flex h-8 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-950 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                                            >
                                                Hospedar
                                            </Link>
                                        )}

                                        {room.estado === 'ocupado' && (
                                            <Link
                                                href={`/dashboard/reservas/new?room=${room.id}`}
                                                className="inline-flex h-8 items-center justify-center rounded-md border border-zinc-300 bg-zinc-50 px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-100 hover:text-zinc-950 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                                            >
                                                Reservar
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            ) : (
                <section className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
                    {/* Mobile compact list (< sm) */}
                    <ul className="divide-y divide-zinc-200 sm:hidden">
                        {filteredRooms.map((room) => {
                            const estadoConfig = getEstadoConfig(room.estado);

                            return (
                                <li key={room.id} className="p-4 flex items-center justify-between gap-3">
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-semibold text-zinc-950 tabular-nums">
                                                Hab. {room.numero}
                                            </span>
                                            <span
                                                className={classNames(
                                                    'inline-flex flex-none whitespace-nowrap items-center gap-1 rounded px-2 py-0.5 text-xs font-medium border',
                                                    estadoConfig.badgeClass
                                                )}
                                            >
                                                <span
                                                    className={classNames('size-1.5 rounded-full', estadoConfig.dotClass)}
                                                    aria-hidden="true"
                                                />
                                                {estadoConfig.label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-600 truncate">
                                            {room.tipoHabitacion?.nombre || 'General'} · {room.capacidad} pers. ·{' '}
                                            <span className="text-zinc-950 font-medium tabular-nums">
                                                {formatPrice(room.precio)}
                                            </span>
                                        </p>
                                    </div>

                                    <div className="shrink-0">
                                        {room.estado === 'libre' && (
                                            <Link
                                                href={`/dashboard/recepcion/new?roomId=${room.id}`}
                                                className="inline-flex h-8 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-950 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-colors"
                                            >
                                                Hospedar
                                            </Link>
                                        )}
                                        {room.estado === 'ocupado' && (
                                            <Link
                                                href={`/dashboard/reservas/new?room=${room.id}`}
                                                className="inline-flex h-8 items-center justify-center rounded-md border border-zinc-300 bg-zinc-50 px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
                                            >
                                                Reservar
                                            </Link>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    {/* Desktop table (>= sm) */}
                    <div className="hidden sm:block overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                                    <th className="py-3 px-4 font-medium">Habitación</th>
                                    <th className="py-3 px-4 font-medium">Tipo</th>
                                    <th className="py-3 px-4 font-medium text-right">Piso</th>
                                    <th className="py-3 px-4 font-medium text-right">Capacidad</th>
                                    <th className="py-3 px-4 font-medium">Estado</th>
                                    <th className="py-3 px-4 font-medium text-right">Tarifa / noche</th>
                                    <th className="py-3 px-4 font-medium text-right">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100 text-sm">
                                {filteredRooms.map((room) => {
                                    const estadoConfig = getEstadoConfig(room.estado);
                                    const roomImg = getRoomImage(room);

                                    return (
                                        <tr key={room.id} className="hover:bg-zinc-50/80 transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative w-11 h-8 rounded overflow-hidden border border-zinc-200 bg-zinc-100 shrink-0">
                                                        <Image
                                                            fill
                                                            sizes="44px"
                                                            src={roomImg}
                                                            alt={`Habitación ${room.numero}`}
                                                            className="object-cover"
                                                        />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-medium text-zinc-950 tabular-nums">
                                                            Hab. {room.numero}
                                                            {room.nombre && room.nombre !== `Habitación ${room.numero}`
                                                                ? ` · ${room.nombre}`
                                                                : ''}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-zinc-700">
                                                {room.tipoHabitacion?.nombre || 'General'}
                                            </td>
                                            <td className="py-3 px-4 text-right text-zinc-700 tabular-nums">
                                                {room.nivel ?? MISSING_VALUE}
                                            </td>
                                            <td className="py-3 px-4 text-right text-zinc-700 tabular-nums">
                                                {room.capacidad} pers.
                                            </td>
                                            <td className="py-3 px-4">
                                                <span
                                                    className={classNames(
                                                        'inline-flex flex-none whitespace-nowrap items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium border',
                                                        estadoConfig.badgeClass
                                                    )}
                                                >
                                                    <span
                                                        className={classNames('size-1.5 rounded-full', estadoConfig.dotClass)}
                                                        aria-hidden="true"
                                                    />
                                                    {estadoConfig.label}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-right font-medium text-zinc-950 tabular-nums">
                                                {formatPrice(room.precio)}
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                {room.estado === 'libre' ? (
                                                    <Link
                                                        href={`/dashboard/recepcion/new?roomId=${room.id}`}
                                                        className="inline-flex h-8 items-center justify-center rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-950 hover:bg-zinc-900 hover:text-white hover:border-zinc-900 transition-colors"
                                                    >
                                                        Hospedar
                                                    </Link>
                                                ) : room.estado === 'ocupado' ? (
                                                    <Link
                                                        href={`/dashboard/reservas/new?room=${room.id}`}
                                                        className="inline-flex h-8 items-center justify-center rounded-md border border-zinc-300 bg-zinc-50 px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-100 hover:text-zinc-950 transition-colors"
                                                    >
                                                        Reservar
                                                    </Link>
                                                ) : (
                                                    <span className="text-xs text-zinc-500">{MISSING_VALUE}</span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </div>
    );
};

export default FilterPage;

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
        dotClass: 'bg-zinc-400',
        badgeClass: 'bg-zinc-800 text-zinc-300 border-zinc-700',
    },
    {
        value: 'libre',
        label: 'Libre',
        dotClass: 'bg-emerald-400',
        badgeClass: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60',
    },
    {
        value: 'ocupado',
        label: 'Ocupado',
        dotClass: 'bg-rose-400',
        badgeClass: 'bg-rose-950/60 text-rose-300 border-rose-800/60',
    },
    {
        value: 'reservado',
        label: 'Reservado',
        dotClass: 'bg-amber-400',
        badgeClass: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
    },
    {
        value: 'limpieza',
        label: 'Limpieza',
        dotClass: 'bg-sky-400',
        badgeClass: 'bg-sky-950/60 text-sky-300 border-sky-800/60',
    },
    {
        value: 'mantenimiento',
        label: 'Mantenimiento',
        dotClass: 'bg-orange-400',
        badgeClass: 'bg-orange-950/60 text-orange-300 border-orange-800/60',
    },
];

const SORT_LABELS: Record<SortOption, string> = {
    'numero-asc': 'Número (menor a mayor)',
    'numero-desc': 'Número (mayor a menor)',
    'precio-asc': 'Tarifa (menor a mayor)',
    'precio-desc': 'Tarifa (mayor a menor)',
};

const DEFAULT_ROOM_IMAGE = '/img/room.webp';

function classNames(...classes: (string | boolean | undefined)[]) {
    return classes.filter(Boolean).join(' ');
}

function getEstadoConfig(estado: Habitacion['estado']): EstadoConfig {
    return (
        ESTADOS_CONFIG.find((item) => item.value === estado) ?? {
            value: estado || 'desconocido',
            label: estado || 'Sin estado',
            dotClass: 'bg-zinc-400',
            badgeClass: 'bg-zinc-800 text-zinc-300 border-zinc-700',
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
        <div className="w-full max-w-7xl mx-auto space-y-6">
            {/* Page Header */}
            <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-zinc-800">
                <div className="flex items-start gap-3.5">
                    <Link
                        href="/dashboard/recepcion"
                        aria-label="Volver a recepción"
                        className="mt-0.5 size-9 rounded-lg border border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 hover:text-white flex items-center justify-center transition-colors shrink-0"
                    >
                        <ArrowLeftIcon className="size-4" />
                    </Link>

                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
                            Explorar habitaciones
                        </h1>
                        <p className="mt-1 text-sm text-zinc-400">
                            Filtra el catálogo por estado operativo, tipo de habitación y tarifa por noche.
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-center">
                    <span className="text-sm text-zinc-400 tabular-nums">
                        Mostrando <strong className="font-semibold text-zinc-100">{filteredRooms.length}</strong> de{' '}
                        <strong className="font-semibold text-zinc-100">{rooms.length}</strong>
                    </span>
                </div>
            </header>

            {/* Filter & Toolbar Panel */}
            <section
                aria-label="Filtros de habitaciones"
                className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 sm:p-5 space-y-4"
            >
                {/* Row 1: Search, Sort, View Toggle, Reset */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-md">
                        <MagnifyingGlassIcon className="size-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Buscar por número, nombre o tipo..."
                            aria-label="Buscar habitaciones"
                            className="h-9 w-full rounded-lg border border-zinc-700 bg-zinc-900 pl-9 pr-8 text-sm text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-500 transition-colors"
                        />
                        {searchQuery.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery('')}
                                aria-label="Limpiar búsqueda"
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-100 cursor-pointer"
                            >
                                <XMarkIcon className="size-4" />
                            </button>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={clearAllFilters}
                                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-700 bg-zinc-900 text-xs sm:text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
                            >
                                <XMarkIcon className="size-4 text-zinc-400" />
                                Restablecer
                            </button>
                        )}

                        <Menu as="div" className="relative">
                            <MenuButton className="inline-flex items-center gap-2 h-9 px-3 rounded-lg border border-zinc-700 bg-zinc-900 text-xs sm:text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer">
                                <ArrowsUpDownIcon className="size-4 text-zinc-400" />
                                <span>{SORT_LABELS[sortBy]}</span>
                                <ChevronDownIcon className="size-4 text-zinc-400" />
                            </MenuButton>

                            <MenuItems className="absolute right-0 z-20 mt-1.5 w-56 origin-top-right rounded-lg border border-zinc-700 bg-zinc-950 p-1 shadow-lg focus:outline-none">
                                {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                                    <MenuItem key={option}>
                                        <button
                                            type="button"
                                            onClick={() => setSortBy(option)}
                                            className={classNames(
                                                'w-full text-left rounded-md px-3 py-2 text-xs sm:text-sm transition-colors cursor-pointer',
                                                sortBy === option
                                                    ? 'bg-zinc-800 text-zinc-100 font-medium'
                                                    : 'text-zinc-300 hover:bg-zinc-900 hover:text-zinc-100'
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
                            className="inline-flex h-9 items-center rounded-lg border border-zinc-700 bg-zinc-900 p-0.5"
                        >
                            <button
                                type="button"
                                onClick={() => setViewMode('grid')}
                                aria-label="Vista en cuadrícula"
                                aria-pressed={viewMode === 'grid'}
                                className={classNames(
                                    'inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer',
                                    viewMode === 'grid'
                                        ? 'bg-zinc-100 text-zinc-900'
                                        : 'text-zinc-300 hover:text-white'
                                )}
                            >
                                <Squares2X2Icon className="size-4" />
                                <span className="hidden sm:inline">Tarjetas</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode('list')}
                                aria-label="Vista en tabla"
                                aria-pressed={viewMode === 'list'}
                                className={classNames(
                                    'inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer',
                                    viewMode === 'list'
                                        ? 'bg-zinc-100 text-zinc-900'
                                        : 'text-zinc-300 hover:text-white'
                                )}
                            >
                                <ListBulletIcon className="size-4" />
                                <span className="hidden sm:inline">Lista</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Row 2: Estado & Tipo Filters */}
                <div className="pt-3 border-t border-zinc-800/80 flex flex-col lg:flex-row lg:items-center gap-4">
                    {/* Estado Filter */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-medium text-zinc-400 mr-1.5">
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
                                        'inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer',
                                        isSelected
                                            ? 'bg-zinc-100 text-zinc-900 border-zinc-100'
                                            : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-white'
                                    )}
                                >
                                    {est.value !== 'todos' && (
                                        <span className={classNames('size-2 rounded-full shrink-0', est.dotClass)} />
                                    )}
                                    <span>{est.label}</span>
                                    <span
                                        className={classNames(
                                            'tabular-nums text-xs',
                                            isSelected ? 'text-zinc-700' : 'text-zinc-400'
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
                            <div className="hidden lg:block h-5 w-px bg-zinc-800 shrink-0" />

                            {/* Tipo Filter */}
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-medium text-zinc-400 mr-1.5">
                                    Tipo
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSelectedTipo('todos')}
                                    aria-pressed={selectedTipo === 'todos'}
                                    className={classNames(
                                        'inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer',
                                        selectedTipo === 'todos'
                                            ? 'bg-zinc-100 text-zinc-900 border-zinc-100'
                                            : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-white'
                                    )}
                                >
                                    <span>Todos</span>
                                    <span
                                        className={classNames(
                                            'tabular-nums text-xs',
                                            selectedTipo === 'todos' ? 'text-zinc-700' : 'text-zinc-400'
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
                                                'inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer',
                                                isSelected
                                                    ? 'bg-zinc-100 text-zinc-900 border-zinc-100'
                                                    : 'bg-zinc-900 text-zinc-300 border-zinc-800 hover:border-zinc-700 hover:text-white'
                                            )}
                                        >
                                            <span>{tipo}</span>
                                            <span
                                                className={classNames(
                                                    'tabular-nums text-xs',
                                                    isSelected ? 'text-zinc-700' : 'text-zinc-400'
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
                <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-10 text-center">
                    <div className="size-10 rounded-lg border border-zinc-800 bg-zinc-900 flex items-center justify-center mx-auto text-zinc-400">
                        <BuildingOffice2Icon className="size-5" />
                    </div>
                    <h2 className="mt-4 text-base font-semibold text-zinc-100">
                        {rooms.length === 0
                            ? 'No hay habitaciones registradas'
                            : 'Sin habitaciones para este filtro'}
                    </h2>
                    <p className="mt-1.5 text-sm text-zinc-400 max-w-md mx-auto">
                        {rooms.length === 0
                            ? 'Aún no existen habitaciones registradas en el sistema.'
                            : 'Ninguna habitación coincide con la búsqueda o los filtros seleccionados.'}
                    </p>
                    {hasActiveFilters && (
                        <div className="mt-5">
                            <button
                                type="button"
                                onClick={clearAllFilters}
                                className="inline-flex items-center justify-center rounded-lg bg-zinc-100 px-3.5 py-2 text-sm font-medium text-zinc-900 hover:bg-white transition-colors cursor-pointer"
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
                                className="flex flex-col overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 hover:border-zinc-700 transition-colors"
                            >
                                <div className="aspect-16/10 w-full bg-zinc-900 relative overflow-hidden border-b border-zinc-800">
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
                                            <span className="text-xs font-medium text-zinc-300 tabular-nums">
                                                Hab. {room.numero}
                                                {room.nivel ? ` · Piso ${room.nivel}` : ''}
                                            </span>

                                            <span
                                                className={classNames(
                                                    'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium border',
                                                    estadoConfig.badgeClass
                                                )}
                                            >
                                                <span className={classNames('size-1.5 rounded-full', estadoConfig.dotClass)} />
                                                {estadoConfig.label}
                                            </span>
                                        </div>

                                        <div>
                                            <h2 className="text-base font-semibold text-zinc-100 leading-snug">
                                                {room.nombre || `Habitación ${room.numero}`}
                                            </h2>
                                            <div className="mt-1 flex items-center justify-between gap-2 text-xs text-zinc-400">
                                                <span className="truncate">
                                                    {room.tipoHabitacion?.nombre || 'General'}
                                                </span>
                                                <span className="inline-flex items-center gap-1 shrink-0 tabular-nums">
                                                    <UserGroupIcon className="size-3.5 text-zinc-400" />
                                                    {room.capacidad} pers.
                                                </span>
                                            </div>
                                        </div>

                                        {room.descripcion && (
                                            <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                                                {room.descripcion}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between gap-3 border-t border-zinc-800 pt-3">
                                        <div className="flex flex-col">
                                            <span className="text-xs text-zinc-400">
                                                Tarifa / noche
                                            </span>
                                            <span className="text-base font-semibold text-zinc-100 tabular-nums">
                                                {formatPrice(room.precio)}
                                            </span>
                                        </div>

                                        {room.estado === 'libre' && (
                                            <Link
                                                href={`/dashboard/recepcion/new?roomId=${room.id}`}
                                                className="inline-flex items-center justify-center rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-white transition-colors"
                                            >
                                                Hospedar
                                            </Link>
                                        )}

                                        {room.estado === 'ocupado' && (
                                            <Link
                                                href={`/dashboard/reservas/new?room=${room.id}`}
                                                className="inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors"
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
                <section className="rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden">
                    {/* Mobile compact list (< sm) */}
                    <ul className="divide-y divide-zinc-800/80 sm:hidden">
                        {filteredRooms.map((room) => {
                            const estadoConfig = getEstadoConfig(room.estado);

                            return (
                                <li key={room.id} className="p-4 flex items-center justify-between gap-3">
                                    <div className="min-w-0 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-semibold text-zinc-100 tabular-nums">
                                                Hab. {room.numero}
                                            </span>
                                            <span
                                                className={classNames(
                                                    'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-medium border',
                                                    estadoConfig.badgeClass
                                                )}
                                            >
                                                <span className={classNames('size-1.5 rounded-full', estadoConfig.dotClass)} />
                                                {estadoConfig.label}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-400 truncate">
                                            {room.tipoHabitacion?.nombre || 'General'} · {room.capacidad} pers. ·{' '}
                                            <span className="text-zinc-200 font-medium tabular-nums">
                                                {formatPrice(room.precio)}
                                            </span>
                                        </p>
                                    </div>

                                    <div className="shrink-0">
                                        {room.estado === 'libre' && (
                                            <Link
                                                href={`/dashboard/recepcion/new?roomId=${room.id}`}
                                                className="inline-flex items-center justify-center rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-white transition-colors"
                                            >
                                                Hospedar
                                            </Link>
                                        )}
                                        {room.estado === 'ocupado' && (
                                            <Link
                                                href={`/dashboard/reservas/new?room=${room.id}`}
                                                className="inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 transition-colors"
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
                                <tr className="border-b border-zinc-800 text-xs font-medium text-zinc-400">
                                    <th className="py-3 px-4 font-medium">Habitación</th>
                                    <th className="py-3 px-4 font-medium">Tipo</th>
                                    <th className="py-3 px-4 font-medium text-right">Piso</th>
                                    <th className="py-3 px-4 font-medium text-right">Capacidad</th>
                                    <th className="py-3 px-4 font-medium">Estado</th>
                                    <th className="py-3 px-4 font-medium text-right">Tarifa / noche</th>
                                    <th className="py-3 px-4 font-medium text-right">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/80 text-sm">
                                {filteredRooms.map((room) => {
                                    const estadoConfig = getEstadoConfig(room.estado);
                                    const roomImg = getRoomImage(room);

                                    return (
                                        <tr key={room.id} className="hover:bg-zinc-900/50 transition-colors">
                                            <td className="py-3 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative w-11 h-8 rounded-md overflow-hidden border border-zinc-800 bg-zinc-900 shrink-0">
                                                        <Image
                                                            fill
                                                            sizes="44px"
                                                            src={roomImg}
                                                            alt={`Habitación ${room.numero}`}
                                                            className="object-cover"
                                                        />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="font-medium text-zinc-100 tabular-nums">
                                                            Hab. {room.numero}
                                                            {room.nombre && room.nombre !== `Habitación ${room.numero}`
                                                                ? ` — ${room.nombre}`
                                                                : ''}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-3 px-4 text-zinc-300">
                                                {room.tipoHabitacion?.nombre || 'General'}
                                            </td>
                                            <td className="py-3 px-4 text-right text-zinc-300 tabular-nums">
                                                {room.nivel ?? '—'}
                                            </td>
                                            <td className="py-3 px-4 text-right text-zinc-300 tabular-nums">
                                                {room.capacidad} pers.
                                            </td>
                                            <td className="py-3 px-4">
                                                <span
                                                    className={classNames(
                                                        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium border',
                                                        estadoConfig.badgeClass
                                                    )}
                                                >
                                                    <span className={classNames('size-1.5 rounded-full', estadoConfig.dotClass)} />
                                                    {estadoConfig.label}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-right font-medium text-zinc-100 tabular-nums">
                                                {formatPrice(room.precio)}
                                            </td>
                                            <td className="py-3 px-4 text-right">
                                                {room.estado === 'libre' ? (
                                                    <Link
                                                        href={`/dashboard/recepcion/new?roomId=${room.id}`}
                                                        className="inline-flex items-center justify-center rounded-lg bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-900 hover:bg-white transition-colors"
                                                    >
                                                        Hospedar
                                                    </Link>
                                                ) : room.estado === 'ocupado' ? (
                                                    <Link
                                                        href={`/dashboard/reservas/new?room=${room.id}`}
                                                        className="inline-flex items-center justify-center rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors"
                                                    >
                                                        Reservar
                                                    </Link>
                                                ) : (
                                                    <span className="text-xs text-zinc-400">—</span>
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

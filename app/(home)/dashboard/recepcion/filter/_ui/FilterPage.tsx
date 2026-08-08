'use client';

import { useState, useMemo } from 'react';
import {
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import {
    ChevronDownIcon,
    XMarkIcon,
    UserGroupIcon,
    BuildingOffice2Icon,
    ArrowLeftIcon,
    FunnelIcon,
    SparklesIcon,
} from '@heroicons/react/24/outline';
import { Habitacion } from '@/interfaces';
import Link from 'next/link';
import Image from 'next/image';
import formatPrice from '@/lib/format-price';
import { Chip } from '@heroui/react';

interface Iprops {
    rooms: Habitacion[];
}

const ESTADOS_CONFIG = [
    { value: 'todos', label: 'Todos', color: 'bg-zinc-400', badgeClass: 'bg-zinc-800 text-zinc-300 border-zinc-700' },
    { value: 'libre', label: 'Libre', color: 'bg-emerald-400', badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' },
    { value: 'ocupado', label: 'Ocupado', color: 'bg-rose-400', badgeClass: 'bg-rose-500/10 text-rose-400 border-rose-500/30' },
    { value: 'reservado', label: 'Reservado', color: 'bg-fuchsia-400', badgeClass: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30' },
    { value: 'limpieza', label: 'Limpieza', color: 'bg-cyan-400', badgeClass: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' },
    { value: 'mantenimiento', label: 'Mantenimiento', color: 'bg-amber-400', badgeClass: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
];

function classNames(...classes: (string | boolean | undefined)[]) {
    return classes.filter(Boolean).join(' ');
}

const FilterPage = ({ rooms = [] }: Iprops) => {
    const [selectedEstado, setSelectedEstado] = useState<string>('todos');
    const [selectedTipo, setSelectedTipo] = useState<string>('todos');
    const [sortBy, setSortBy] = useState<'numero-asc' | 'numero-desc' | 'precio-asc' | 'precio-desc'>('numero-asc');

    const availableTipos = useMemo(() => {
        const set = new Set<string>();
        rooms.forEach((r) => {
            if (r.tipoHabitacion?.nombre) {
                set.add(r.tipoHabitacion.nombre);
            }
        });
        return Array.from(set);
    }, [rooms]);

    const countByEstado = (estadoVal: string) => {
        if (estadoVal === 'todos') return rooms.length;
        return rooms.filter((r) => r.estado === estadoVal).length;
    };

    const countByTipo = (tipoVal: string) => {
        if (tipoVal === 'todos') return rooms.length;
        return rooms.filter((r) => r.tipoHabitacion?.nombre === tipoVal || r.idTipo === tipoVal).length;
    };

    const clearAllFilters = () => {
        setSelectedEstado('todos');
        setSelectedTipo('todos');
    };

    const hasActiveFilters = selectedEstado !== 'todos' || selectedTipo !== 'todos';

    const filteredRooms = useMemo(() => {
        let result = rooms.filter((room) => {
            const matchEstado = selectedEstado === 'todos' || room.estado === selectedEstado;
            const matchTipo =
                selectedTipo === 'todos' ||
                room.tipoHabitacion?.nombre?.toLowerCase() === selectedTipo.toLowerCase() ||
                room.idTipo === selectedTipo;
            return matchEstado && matchTipo;
        });

        if (sortBy === 'numero-asc') {
            result.sort((a, b) => a.numero - b.numero);
        } else if (sortBy === 'numero-desc') {
            result.sort((a, b) => b.numero - a.numero);
        } else if (sortBy === 'precio-asc') {
            result.sort((a, b) => a.precio - b.precio);
        } else if (sortBy === 'precio-desc') {
            result.sort((a, b) => b.precio - a.precio);
        }

        return result;
    }, [rooms, selectedEstado, selectedTipo, sortBy]);

    return (
        <div className="bg-zinc-950 min-h-screen text-zinc-100 pb-24">
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col gap-8">
                {/* Top Glassmorphism Hero Section */}
                <div className="relative bg-zinc-900/90 border border-zinc-800 p-6 md:p-8 rounded-3xl shadow-2xl backdrop-blur-xl overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-72 h-72 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex flex-col gap-2">
                            <div className="flex items-center gap-3">
                                <Link
                                    href="/dashboard/recepcion"
                                    className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 hover:border-lime-400 text-zinc-300 hover:text-lime-400 flex items-center justify-center transition-all shrink-0"
                                >
                                    <ArrowLeftIcon className="w-5 h-5" />
                                </Link>
                                <div>
                                    <span className="text-xs font-semibold text-lime-400 uppercase tracking-widest flex items-center gap-1.5">
                                        <SparklesIcon className="w-3.5 h-3.5" />
                                        Filtro Avanzado
                                    </span>
                                    <h1 className="text-2xl md:text-3xl font-extrabold bg-linear-to-r from-lime-300 via-emerald-200 to-teal-300 bg-clip-text text-transparent">
                                        Explorar Habitaciones
                                    </h1>
                                </div>
                            </div>
                            <p className="text-xs md:text-sm text-zinc-400 font-normal">
                                Filtre el catálogo de habitaciones por estado operativo, categoría y rango de tarifas.
                            </p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                            <Chip
                                variant="flat"
                                className="bg-lime-500/10 text-lime-400 border border-lime-500/30 text-xs font-bold px-3 py-1"
                            >
                                Mostrando {filteredRooms.length} de {rooms.length}
                            </Chip>
                        </div>
                    </div>
                </div>

                {/* Filters Controls Card */}
                <div className="bg-zinc-900/80 border border-zinc-800 p-5 rounded-3xl shadow-xl backdrop-blur-md flex flex-col gap-6">
                    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                        {/* Filter Chip Controls */}
                        <div className="flex flex-wrap items-center gap-4">
                            {/* Clear All Button */}
                            <button
                                type="button"
                                onClick={clearAllFilters}
                                disabled={!hasActiveFilters}
                                className={classNames(
                                    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all duration-150',
                                    hasActiveFilters
                                        ? 'bg-rose-500/10 text-rose-400 border border-rose-500/30 hover:bg-rose-500/20 cursor-pointer'
                                        : 'bg-zinc-800/40 text-zinc-600 border border-zinc-800 cursor-not-allowed'
                                )}
                            >
                                <XMarkIcon className="w-4 h-4" />
                                Limpiar Filtros
                            </button>

                            <div className="h-6 w-px bg-zinc-800 hidden sm:block" />

                            {/* Botonera Estado */}
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider mr-1">
                                    Estado:
                                </span>
                                {ESTADOS_CONFIG.map((est) => {
                                    const isSelected = selectedEstado === est.value;
                                    const count = countByEstado(est.value);
                                    return (
                                        <button
                                            key={est.value}
                                            type="button"
                                            onClick={() => setSelectedEstado(est.value)}
                                            className={classNames(
                                                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all duration-150 cursor-pointer border',
                                                isSelected
                                                    ? 'bg-lime-500 text-zinc-950 border-lime-400 font-bold shadow-md shadow-lime-500/20'
                                                    : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700'
                                            )}
                                        >
                                            {est.value !== 'todos' && (
                                                <span className={`w-2 h-2 rounded-full ${est.color}`} />
                                            )}
                                            <span>{est.label}</span>
                                            <span
                                                className={classNames(
                                                    'ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold font-mono',
                                                    isSelected ? 'bg-zinc-950/20 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                                                )}
                                            >
                                                {count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="h-6 w-px bg-zinc-800 hidden md:block" />

                            {/* Botonera Tipo */}
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider mr-1">
                                    Tipo:
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setSelectedTipo('todos')}
                                    className={classNames(
                                        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all duration-150 cursor-pointer border',
                                        selectedTipo === 'todos'
                                            ? 'bg-cyan-500 text-zinc-950 border-cyan-400 font-bold shadow-md shadow-cyan-500/20'
                                            : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700'
                                    )}
                                >
                                    <span>Todos</span>
                                    <span
                                        className={classNames(
                                            'ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold font-mono',
                                            selectedTipo === 'todos' ? 'bg-zinc-950/20 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                                        )}
                                    >
                                        {countByTipo('todos')}
                                    </span>
                                </button>
                                {availableTipos.map((tipo) => {
                                    const isSelected = selectedTipo === tipo;
                                    const count = countByTipo(tipo);
                                    return (
                                        <button
                                            key={tipo}
                                            type="button"
                                            onClick={() => setSelectedTipo(tipo)}
                                            className={classNames(
                                                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-semibold transition-all duration-150 cursor-pointer border',
                                                isSelected
                                                    ? 'bg-cyan-500 text-zinc-950 border-cyan-400 font-bold shadow-md shadow-cyan-500/20'
                                                    : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700'
                                            )}
                                        >
                                            <span>{tipo}</span>
                                            <span
                                                className={classNames(
                                                    'ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold font-mono',
                                                    isSelected ? 'bg-zinc-950/20 text-zinc-950' : 'bg-zinc-800 text-zinc-400'
                                                )}
                                            >
                                                {count}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Sort Dropdown */}
                        <div className="flex items-center justify-end">
                            <Menu as="div" className="relative inline-block text-left">
                                <MenuButton className="inline-flex justify-center items-center gap-2 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-2 text-xs font-bold text-zinc-200 shadow-md hover:border-zinc-700 cursor-pointer">
                                    <FunnelIcon className="w-4 h-4 text-lime-400" />
                                    Ordenar
                                    <ChevronDownIcon className="w-4 h-4 text-zinc-400" />
                                </MenuButton>

                                <MenuItems className="absolute right-0 z-20 mt-2 w-52 origin-top-right rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl p-1.5 focus:outline-hidden">
                                    <MenuItem>
                                        <button
                                            onClick={() => setSortBy('numero-asc')}
                                            className={classNames(
                                                sortBy === 'numero-asc' ? 'bg-zinc-800 text-lime-400 font-bold' : 'text-zinc-300 hover:bg-zinc-800/60',
                                                'w-full text-left rounded-xl px-3 py-2 text-xs cursor-pointer'
                                            )}
                                        >
                                            Número (Menor a Mayor)
                                        </button>
                                    </MenuItem>
                                    <MenuItem>
                                        <button
                                            onClick={() => setSortBy('numero-desc')}
                                            className={classNames(
                                                sortBy === 'numero-desc' ? 'bg-zinc-800 text-lime-400 font-bold' : 'text-zinc-300 hover:bg-zinc-800/60',
                                                'w-full text-left rounded-xl px-3 py-2 text-xs cursor-pointer'
                                            )}
                                        >
                                            Número (Mayor a Menor)
                                        </button>
                                    </MenuItem>
                                    <MenuItem>
                                        <button
                                            onClick={() => setSortBy('precio-asc')}
                                            className={classNames(
                                                sortBy === 'precio-asc' ? 'bg-zinc-800 text-lime-400 font-bold' : 'text-zinc-300 hover:bg-zinc-800/60',
                                                'w-full text-left rounded-xl px-3 py-2 text-xs cursor-pointer'
                                            )}
                                        >
                                            Precio (Menor a Mayor)
                                        </button>
                                    </MenuItem>
                                    <MenuItem>
                                        <button
                                            onClick={() => setSortBy('precio-desc')}
                                            className={classNames(
                                                sortBy === 'precio-desc' ? 'bg-zinc-800 text-lime-400 font-bold' : 'text-zinc-300 hover:bg-zinc-800/60',
                                                'w-full text-left rounded-xl px-3 py-2 text-xs cursor-pointer'
                                            )}
                                        >
                                            Precio (Mayor a Menor)
                                        </button>
                                    </MenuItem>
                                </MenuItems>
                            </Menu>
                        </div>
                    </div>
                </div>

                {/* Rooms Grid / Empty State */}
                {filteredRooms.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-12 bg-zinc-900/60 border border-zinc-800/80 rounded-3xl text-center gap-4">
                        <div className="w-14 h-14 rounded-2xl bg-zinc-800 border border-zinc-700 text-zinc-400 flex items-center justify-center">
                            <BuildingOffice2Icon className="w-7 h-7" />
                        </div>
                        <h3 className="text-base font-bold text-zinc-100">No se encontraron habitaciones</h3>
                        <p className="text-xs text-zinc-400 max-w-sm">
                            No existen habitaciones que coincidan con los criterios de filtro aplicados.
                        </p>
                        <button
                            type="button"
                            onClick={clearAllFilters}
                            className="bg-lime-500 hover:bg-lime-400 text-zinc-950 font-bold text-xs px-4 py-2.5 rounded-2xl shadow-lg shadow-lime-500/20 cursor-pointer"
                        >
                            Restablecer Filtros
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {filteredRooms.map((room) => {
                            const estadoConfig = ESTADOS_CONFIG.find((e) => e.value === room.estado) || {
                                label: room.estado || 'Desconocido',
                                color: 'bg-zinc-400',
                                badgeClass: 'bg-zinc-800 text-zinc-300 border-zinc-700',
                            };
                            const roomImg =
                                room.imagenes?.[0] ||
                                room.tipoHabitacion?.imagen ||
                                'https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=800&auto=format&fit=crop';

                            return (
                                <div
                                    key={room.id}
                                    className="group relative flex flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-xl hover:shadow-2xl hover:border-zinc-700 transition-all duration-300"
                                >
                                    <div className="aspect-4/3 w-full bg-zinc-950 relative overflow-hidden">
                                        <Image
                                            fill
                                            sizes="100vw"
                                            src={roomImg}
                                            alt={`Habitación ${room.numero}`}
                                            className="object-cover object-center group-hover:scale-105 transition-transform duration-500 opacity-80"
                                        />
                                        <div className="absolute inset-0 bg-linear-to-t from-zinc-950 via-transparent to-transparent" />

                                        {/* Status Badge floating */}
                                        <div className="absolute top-3 right-3">
                                            <span
                                                className={classNames(
                                                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider border shadow-md',
                                                    estadoConfig.badgeClass
                                                )}
                                            >
                                                <span className={`w-2 h-2 rounded-full ${estadoConfig.color}`} />
                                                <span>{estadoConfig.label}</span>
                                            </span>
                                        </div>

                                        {/* Room Number Floating */}
                                        <div className="absolute top-3 left-3 bg-zinc-950/90 border border-zinc-800 text-lime-400 px-3 py-1 rounded-xl text-xs font-mono font-extrabold shadow-md">
                                            N° {room.numero}
                                        </div>
                                    </div>

                                    <div className="flex flex-1 flex-col p-5 bg-zinc-900 justify-between gap-4">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center justify-between text-xs">
                                                <span className="font-bold text-zinc-400 uppercase tracking-wider text-[10px]">
                                                    {room.tipoHabitacion?.nombre || 'General'}
                                                </span>
                                                <div className="flex items-center text-xs text-zinc-400 gap-1 font-semibold">
                                                    <UserGroupIcon className="w-3.5 h-3.5 text-zinc-400" />
                                                    <span>{room.capacidad} pers.</span>
                                                </div>
                                            </div>

                                            <h3 className="text-base font-extrabold text-zinc-100 group-hover:text-lime-400 transition-colors">
                                                {room.nombre || `Habitación ${room.numero}`}
                                            </h3>

                                            {room.descripcion && (
                                                <p className="text-xs text-zinc-400 line-clamp-2 mt-0.5">
                                                    {room.descripcion}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between border-t border-zinc-800 pt-3">
                                            <div className="flex flex-col">
                                                <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">Precio / Noche</span>
                                                <span className="text-base font-extrabold text-zinc-100 font-mono">
                                                    {formatPrice(room.precio)}
                                                </span>
                                            </div>

                                            {room.estado === 'ocupado' && (
                                                <Link
                                                    href={`/dashboard/reservas/new?room=${room.id}`}
                                                    className="inline-flex items-center rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30 px-3 py-1.5 text-xs font-bold transition-all"
                                                >
                                                    Reservar
                                                </Link>
                                            )}

                                            {room.estado === 'libre' && (
                                                <Link
                                                    href={`/dashboard/recepcion/new?roomId=${room.id}`}
                                                    className="inline-flex items-center rounded-xl bg-lime-500 text-zinc-950 font-bold hover:bg-lime-400 px-3.5 py-1.5 text-xs shadow-md shadow-lime-500/20 transition-all hover:scale-105"
                                                >
                                                    Hospedar
                                                </Link>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
};

export default FilterPage;
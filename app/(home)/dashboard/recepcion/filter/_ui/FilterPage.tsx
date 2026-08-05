'use client';

import { useState, useMemo } from 'react';
import {
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import { ChevronDownIcon, XMarkIcon, UserGroupIcon, BuildingOffice2Icon } from '@heroicons/react/20/solid';
import { Habitacion } from '@/interfaces';
import Link from 'next/link';
import Image from 'next/image';

interface Iprops {
    rooms: Habitacion[];
}

const ESTADOS_CONFIG = [
    { value: 'todos', label: 'Todos', color: 'bg-gray-400', badgeClass: 'bg-gray-100 text-gray-800' },
    { value: 'libre', label: 'Libre', color: 'bg-emerald-500', badgeClass: 'bg-emerald-100 text-emerald-800' },
    { value: 'ocupado', label: 'Ocupado', color: 'bg-rose-500', badgeClass: 'bg-rose-100 text-rose-800' },
    { value: 'reservado', label: 'Reservado', color: 'bg-amber-500', badgeClass: 'bg-amber-100 text-amber-800' },
    { value: 'limpieza', label: 'Limpieza', color: 'bg-sky-500', badgeClass: 'bg-sky-100 text-sky-800' },
    { value: 'mantenimiento', label: 'Mantenimiento', color: 'bg-orange-500', badgeClass: 'bg-orange-100 text-orange-800' },
];

function classNames(...classes: (string | boolean | undefined)[]) {
    return classes.filter(Boolean).join(' ');
}

const FilterPage = ({ rooms = [] }: Iprops) => {
    const [selectedEstado, setSelectedEstado] = useState<string>('todos');
    const [selectedTipo, setSelectedTipo] = useState<string>('todos');
    const [sortBy, setSortBy] = useState<'numero-asc' | 'numero-desc' | 'precio-asc' | 'precio-desc'>('numero-asc');

    // Extract unique room types dynamically from rooms prop
    const availableTipos = useMemo(() => {
        const set = new Set<string>();
        rooms.forEach((r) => {
            if (r.tipoHabitacion?.nombre) {
                set.add(r.tipoHabitacion.nombre);
            }
        });
        return Array.from(set);
    }, [rooms]);

    // Counts for status buttons
    const countByEstado = (estadoVal: string) => {
        if (estadoVal === 'todos') return rooms.length;
        return rooms.filter((r) => r.estado === estadoVal).length;
    };

    // Counts for type buttons
    const countByTipo = (tipoVal: string) => {
        if (tipoVal === 'todos') return rooms.length;
        return rooms.filter((r) => r.tipoHabitacion?.nombre === tipoVal || r.idTipo === tipoVal).length;
    };

    // Clear all active filters
    const clearAllFilters = () => {
        setSelectedEstado('todos');
        setSelectedTipo('todos');
    };

    const hasActiveFilters = selectedEstado !== 'todos' || selectedTipo !== 'todos';

    // Filter and sort rooms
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
        <div className="bg-white min-h-screen">
            <main className="pb-24">
                <div className="px-4 py-8 text-center sm:px-6 lg:px-8">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">Filtrar Habitaciones</h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Mostrando {filteredRooms.length} de {rooms.length} habitaciones
                    </p>
                </div>

                {/* Filters Bar */}
                <section aria-labelledby="filter-heading" className="border-t border-b border-gray-200 bg-gray-50/50 py-4">
                    <h2 id="filter-heading" className="sr-only">
                        Filtros de habitaciones
                    </h2>
                    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            {/* Left side: Clear All + Botoneras (Estado & Tipo) */}
                            <div className="flex flex-wrap items-center gap-3">
                                {/* Clear all button */}
                                <button
                                    type="button"
                                    onClick={clearAllFilters}
                                    disabled={!hasActiveFilters}
                                    className={classNames(
                                        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150',
                                        hasActiveFilters
                                            ? 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 cursor-pointer'
                                            : 'bg-gray-100 text-gray-400 cursor-not-allowed opacity-60'
                                    )}
                                >
                                    <XMarkIcon className="size-4" />
                                    Clear all
                                </button>

                                <div className="h-6 w-px bg-gray-300 hidden sm:block" />

                                {/* Botonera por Estado */}
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mr-1">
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
                                                    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer border',
                                                    isSelected
                                                        ? 'bg-gray-900 text-white border-gray-900 shadow-xs'
                                                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                                                )}
                                            >
                                                {est.value !== 'todos' && (
                                                    <span className={`size-2 rounded-full ${est.color}`} />
                                                )}
                                                <span>{est.label}</span>
                                                <span
                                                    className={classNames(
                                                        'ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold',
                                                        isSelected ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                                                    )}
                                                >
                                                    {count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="h-6 w-px bg-gray-300 hidden md:block" />

                                {/* Botonera por Tipo */}
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider mr-1">
                                        Tipo:
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => setSelectedTipo('todos')}
                                        className={classNames(
                                            'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer border',
                                            selectedTipo === 'todos'
                                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                                        )}
                                    >
                                        <span>Todos los tipos</span>
                                        <span
                                            className={classNames(
                                                'ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold',
                                                selectedTipo === 'todos' ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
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
                                                    'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer border',
                                                    isSelected
                                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                                        : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                                                )}
                                            >
                                                <span>{tipo}</span>
                                                <span
                                                    className={classNames(
                                                        'ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold',
                                                        isSelected ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600'
                                                    )}
                                                >
                                                    {count}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Right side: Sort Dropdown */}
                            <div className="flex items-center justify-end">
                                <Menu as="div" className="relative inline-block text-left">
                                    <MenuButton className="inline-flex justify-center items-center gap-1 rounded-md border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-xs hover:bg-gray-50 focus:outline-hidden cursor-pointer">
                                        Ordenar
                                        <ChevronDownIcon className="size-4 text-gray-400" />
                                    </MenuButton>

                                    <MenuItems className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black/5 focus:outline-hidden">
                                        <div className="py-1">
                                            <MenuItem>
                                                <button
                                                    onClick={() => setSortBy('numero-asc')}
                                                    className={classNames(
                                                        sortBy === 'numero-asc' ? 'bg-gray-100 font-semibold text-gray-900' : 'text-gray-700',
                                                        'w-full text-left block px-4 py-2 text-xs cursor-pointer'
                                                    )}
                                                >
                                                    Número (Menor a Mayor)
                                                </button>
                                            </MenuItem>
                                            <MenuItem>
                                                <button
                                                    onClick={() => setSortBy('numero-desc')}
                                                    className={classNames(
                                                        sortBy === 'numero-desc' ? 'bg-gray-100 font-semibold text-gray-900' : 'text-gray-700',
                                                        'w-full text-left block px-4 py-2 text-xs cursor-pointer'
                                                    )}
                                                >
                                                    Número (Mayor a Menor)
                                                </button>
                                            </MenuItem>
                                            <MenuItem>
                                                <button
                                                    onClick={() => setSortBy('precio-asc')}
                                                    className={classNames(
                                                        sortBy === 'precio-asc' ? 'bg-gray-100 font-semibold text-gray-900' : 'text-gray-700',
                                                        'w-full text-left block px-4 py-2 text-xs cursor-pointer'
                                                    )}
                                                >
                                                    Precio (Menor a Mayor)
                                                </button>
                                            </MenuItem>
                                            <MenuItem>
                                                <button
                                                    onClick={() => setSortBy('precio-desc')}
                                                    className={classNames(
                                                        sortBy === 'precio-desc' ? 'bg-gray-100 font-semibold text-gray-900' : 'text-gray-700',
                                                        'w-full text-left block px-4 py-2 text-xs cursor-pointer'
                                                    )}
                                                >
                                                    Precio (Mayor a Menor)
                                                </button>
                                            </MenuItem>
                                        </div>
                                    </MenuItems>
                                </Menu>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Rooms Grid */}
                <section aria-labelledby="rooms-heading" className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
                    <h2 id="rooms-heading" className="sr-only">
                        Habitaciones
                    </h2>

                    {filteredRooms.length === 0 ? (
                        <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                            <BuildingOffice2Icon className="mx-auto size-12 text-gray-400" />
                            <h3 className="mt-2 text-sm font-semibold text-gray-900">No se encontraron habitaciones</h3>
                            <p className="mt-1 text-sm text-gray-500">
                                No hay habitaciones que coincidan con los filtros seleccionados.
                            </p>
                            <div className="mt-6">
                                <button
                                    type="button"
                                    onClick={clearAllFilters}
                                    className="inline-flex items-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
                                >
                                    Limpiar filtros
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {filteredRooms.map((room) => {
                                const estadoConfig = ESTADOS_CONFIG.find((e) => e.value === room.estado) || {
                                    label: room.estado || 'Desconocido',
                                    color: 'bg-gray-400',
                                    badgeClass: 'bg-gray-100 text-gray-800',
                                };
                                const roomImg =
                                    room.imagenes?.[0] ||
                                    room.tipoHabitacion?.imagen ||
                                    'https://images.unsplash.com/photo-1611892440504-42a792e24d32?q=80&w=800&auto=format&fit=crop';

                                return (
                                    <div
                                        key={room.id}
                                        className="group relative flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:shadow-md"
                                    >
                                        <div className="aspect-4/3 w-full bg-gray-200 relative overflow-hidden">
                                            <Image
                                                width={0}
                                                height={0}
                                                sizes='100vw'
                                                src={roomImg}
                                                alt={`Habitación ${room.numero}`}
                                                className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                                            />
                                            {/* Status Badge floating */}
                                            <div className="absolute top-3 right-3">
                                                <span
                                                    className={classNames(
                                                        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold shadow-xs',
                                                        estadoConfig.badgeClass
                                                    )}
                                                >
                                                    <span className={`size-2 rounded-full ${estadoConfig.color}`} />
                                                    <span className="capitalize">{estadoConfig.label}</span>
                                                </span>
                                            </div>
                                            {/* Room Number Floating */}
                                            <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-xs text-white px-2.5 py-1 rounded-md text-xs font-bold">
                                                N° {room.numero}
                                            </div>
                                        </div>

                                        <div className="flex flex-1 flex-col p-4 bg-white/5 backdrop-blur-2xl">
                                            <div className="flex items-center justify-between">
                                                <span
                                                    className="text-xs font-semibold text-zinc-950 uppercase tracking-wider"
                                                >
                                                    {room.tipoHabitacion?.nombre || 'General'}
                                                </span>
                                                <div className="flex items-center text-xs text-zinc-950 gap-1">
                                                    <UserGroupIcon className="size-4 text-zinc-950" />
                                                    <span>{room.capacidad} pers.</span>
                                                </div>
                                            </div>

                                            <h3 className="mt-1 text-base font-semibold text-gray-900">
                                                {room.nombre || `Habitación ${room.numero}`}
                                            </h3>

                                            {room.descripcion && (
                                                <p className="mt-1 text-xs text-gray-500 line-clamp-2">
                                                    {room.descripcion}
                                                </p>
                                            )}

                                            <div className="mt-4 flex items-end justify-between border-t border-gray-100 pt-3">
                                                <div>
                                                    <span className="text-xs text-gray-400">Precio / Noche</span>
                                                    <p className="text-lg font-bold text-gray-900">S/ {room.precio}</p>
                                                </div>
                                                {room.estado === 'ocupado'
                                                    ?
                                                    <Link
                                                        // href={`/dashboard/recepcion`}
                                                        href={`/dashboard/reservas/new?room=${room.id}`}
                                                        className="inline-flex items-center rounded-lg bg-red-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-600 transition-colors"
                                                    >
                                                        Reservar
                                                    </Link>
                                                    :
                                                    null
                                                }
                                                {room.estado === 'libre'
                                                    ?
                                                    <Link
                                                        href={`/dashboard/recepcion/new?roomId=${room.id}`}
                                                        className="inline-flex items-center rounded-lg bg-lime-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-lime-600 transition-colors"
                                                    >
                                                        Hospedar
                                                    </Link>
                                                    :
                                                    null
                                                }
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
};

export default FilterPage;
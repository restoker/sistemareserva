'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Habitacion } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import CardElement from './CardElement';
import {
    ArrowLeftIcon,
    MagnifyingGlassIcon,
    BuildingOfficeIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';

interface CurrentRoomSummary {
    numero: number;
    nivel: number | null;
    precio: number;
    tipoNombre: string | null;
}

interface ChangeFormProps {
    habitaciones: Habitacion[];
    roomId: string;
    hospedajeId: string;
    currentRoom?: CurrentRoomSummary;
}

const ChangeForm = ({ habitaciones, roomId, hospedajeId, currentRoom }: ChangeFormProps) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    // Extract unique sorted categories
    const categories = useMemo(() => {
        const set = new Set<string>();
        habitaciones.forEach((h) => {
            if (h.tipoHabitacion?.nombre) {
                set.add(h.tipoHabitacion.nombre);
            }
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
    }, [habitaciones]);

    // Filter rooms by search query and category
    const filteredHabitaciones = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return habitaciones.filter((room) => {
            const matchesSearch =
                q === '' ||
                (room.nombre && room.nombre.toLowerCase().includes(q)) ||
                String(room.numero).includes(q) ||
                (room.tipoHabitacion?.nombre &&
                    room.tipoHabitacion.nombre.toLowerCase().includes(q));

            const matchesCategory =
                selectedCategory === 'all' ||
                (room.tipoHabitacion?.nombre && room.tipoHabitacion.nombre === selectedCategory);

            return matchesSearch && matchesCategory;
        });
    }, [habitaciones, searchQuery, selectedCategory]);

    const hasActiveFilters = searchQuery.trim().length > 0 || selectedCategory !== 'all';

    return (
        <div className="light-form flex flex-col gap-6 max-w-7xl mx-auto w-full px-1 sm:px-2 pb-10">
            {/* Header Row */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
                <div className="space-y-1.5 min-w-0">
                    <Link
                        href={`/dashboard/recepcion/ocupado/${roomId}`}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                    >
                        <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                        <span>
                            {currentRoom ? `Volver a Habitación N° ${currentRoom.numero}` : 'Volver a la habitación'}
                        </span>
                    </Link>

                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                        Cambio de habitación
                    </h1>

                    <p className="text-sm text-zinc-600 tabular-nums">
                        {currentRoom ? (
                            <>
                                Traslado desde{' '}
                                <strong className="font-medium text-zinc-950">Hab. N° {currentRoom.numero}</strong>
                                {currentRoom.tipoNombre ? ` (${currentRoom.tipoNombre})` : ''} ·{' '}
                                {formatPrice(currentRoom.precio)} / noche. Selecciona la nueva unidad disponible.
                            </>
                        ) : (
                            'Selecciona una habitación disponible para trasladar de inmediato la estadía activa.'
                        )}
                    </p>
                </div>

                <div className="shrink-0 self-start sm:self-end">
                    <span className="text-sm text-zinc-600 tabular-nums">
                        <strong className="font-semibold text-zinc-950">{habitaciones.length}</strong>{' '}
                        {habitaciones.length === 1 ? 'habitación disponible' : 'habitaciones disponibles'}
                    </span>
                </div>
            </header>

            {/* Underline Category Tabs & Search Input */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-zinc-200">
                <div
                    role="tablist"
                    aria-label="Filtrar habitaciones por categoría"
                    className="flex items-center gap-1 overflow-x-auto -mb-px scrollbar-none"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={selectedCategory === 'all'}
                        onClick={() => setSelectedCategory('all')}
                        className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                            selectedCategory === 'all'
                                ? 'border-zinc-950 text-zinc-950 font-semibold'
                                : 'border-transparent text-zinc-600 hover:text-zinc-950 hover:border-zinc-300 font-medium'
                        }`}
                    >
                        <span>Todas</span>
                        <span
                            className={`text-xs tabular-nums ${
                                selectedCategory === 'all' ? 'text-zinc-950 font-semibold' : 'text-zinc-500'
                            }`}
                        >
                            {habitaciones.length}
                        </span>
                    </button>

                    {categories.map((cat) => {
                        const count = habitaciones.filter(
                            (h) => h.tipoHabitacion?.nombre === cat
                        ).length;
                        const isActive = selectedCategory === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setSelectedCategory(cat)}
                                className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                                    isActive
                                        ? 'border-zinc-950 text-zinc-950 font-semibold'
                                        : 'border-transparent text-zinc-600 hover:text-zinc-950 hover:border-zinc-300 font-medium'
                                }`}
                            >
                                <span>{cat}</span>
                                <span
                                    className={`text-xs tabular-nums ${
                                        isActive ? 'text-zinc-950 font-semibold' : 'text-zinc-500'
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Search Input */}
                <div className="relative w-full lg:w-72 pb-2.5 shrink-0">
                    <MagnifyingGlassIcon
                        className="size-4 text-zinc-500 absolute left-3 top-2.5 pointer-events-none"
                        aria-hidden="true"
                    />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        aria-label="Buscar habitación disponible por número o tipo"
                        placeholder="Buscar por número o tipo..."
                        className="w-full h-9 pl-9 pr-8 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Limpiar búsqueda"
                            className="absolute right-2.5 top-2 p-0.5 rounded text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                        >
                            <XMarkIcon className="size-4" aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>

            {/* Subline Count */}
            <div className="flex items-center justify-between text-xs text-zinc-600">
                <span>
                    Mostrando <strong className="font-semibold text-zinc-950 tabular-nums">{filteredHabitaciones.length}</strong> de{' '}
                    <span className="tabular-nums">{habitaciones.length}</span> habitaciones disponibles
                </span>
                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={() => {
                            setSearchQuery('');
                            setSelectedCategory('all');
                        }}
                        className="text-zinc-900 hover:text-zinc-700 font-medium underline underline-offset-4 cursor-pointer"
                    >
                        Restablecer filtros
                    </button>
                )}
            </div>

            {/* Room Grid / Empty State */}
            {filteredHabitaciones.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredHabitaciones.map((room) => (
                        <CardElement
                            key={room.id}
                            room={room}
                            estadiaId={hospedajeId}
                            currentRoomId={roomId}
                            currentRoomPrice={currentRoom?.precio}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center p-10 bg-zinc-50/70 border border-dashed border-zinc-300 rounded-lg text-center gap-2.5">
                    <BuildingOfficeIcon className="size-6 text-zinc-500" aria-hidden="true" />
                    <h2 className="text-base font-semibold text-zinc-950">
                        No se encontraron habitaciones disponibles
                    </h2>
                    <p className="text-xs text-zinc-600 max-w-md">
                        {hasActiveFilters
                            ? 'Ninguna habitación disponible coincide con la búsqueda o categoría seleccionada.'
                            : 'Actualmente no hay habitaciones libres para realizar el cambio.'}
                    </p>
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedCategory('all');
                            }}
                            className="mt-2 inline-flex h-8 items-center px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-xs font-medium text-zinc-900 transition-colors cursor-pointer"
                        >
                            Ver todas las disponibles
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default ChangeForm;
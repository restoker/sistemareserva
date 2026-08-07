'use client';

import React, { useState, useMemo } from 'react';
import { Habitacion } from '@/interfaces';
import CardElement from './CardElement';
import {
    MagnifyingGlassIcon,
    ArrowsRightLeftIcon,
    BuildingOfficeIcon,
    FunnelIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { Chip, Input, Button } from '@heroui/react';

interface ChangeFormProps {
    habitaciones: Habitacion[];
    roomId: string;
    hospedajeId: string;
}

const ChangeForm = ({ habitaciones, roomId, hospedajeId }: ChangeFormProps) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    // Extract unique categories
    const categories = useMemo(() => {
        const set = new Set<string>();
        habitaciones.forEach((h) => {
            if (h.tipoHabitacion?.nombre) {
                set.add(h.tipoHabitacion.nombre);
            }
        });
        return Array.from(set);
    }, [habitaciones]);

    // Filter rooms by search query and category
    const filteredHabitaciones = useMemo(() => {
        return habitaciones.filter((room) => {
            const matchesSearch =
                searchQuery === '' ||
                (room.nombre && room.nombre.toLowerCase().includes(searchQuery.toLowerCase())) ||
                String(room.numero).includes(searchQuery) ||
                (room.tipoHabitacion?.nombre &&
                    room.tipoHabitacion.nombre.toLowerCase().includes(searchQuery.toLowerCase()));

            const matchesCategory =
                selectedCategory === 'all' ||
                (room.tipoHabitacion?.nombre && room.tipoHabitacion.nombre === selectedCategory);

            return matchesSearch && matchesCategory;
        });
    }, [habitaciones, searchQuery, selectedCategory]);

    return (
        <div className="flex flex-col gap-8 max-w-7xl mx-auto w-full pb-16">
            {/* Header Section */}
            <div className="relative bg-zinc-900/90 border border-zinc-800 p-6 md:p-8 rounded-3xl shadow-2xl backdrop-blur-xl overflow-hidden">
                {/* Background Ambient Glow */}
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex flex-col gap-2 max-w-2xl">
                        <div className="flex items-center gap-2">
                            <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center">
                                <ArrowsRightLeftIcon className="w-5 h-5" />
                            </div>
                            <h1 className="text-2xl md:text-3xl font-extrabold bg-linear-to-r from-lime-300 via-emerald-200 to-teal-300 bg-clip-text text-transparent">
                                Cambio de Habitación
                            </h1>
                        </div>
                        <p className="text-xs md:text-sm text-zinc-200 font-normal leading-relaxed">
                            Seleccione una habitación disponible para realizar el traslado inmediato del huésped alojado.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <Chip
                            color="success"
                            variant="shadow"
                            className="bg-lime-500 text-zinc-950 font-bold px-3 py-1 shadow-lg shadow-lime-500/20"
                        >
                            {habitaciones.length} Disponibles
                        </Chip>
                    </div>
                </div>

                {/* Filter and Search Controls */}
                <div className="relative z-10 mt-6 pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Search Input */}
                    <div className="relative w-full sm:w-80">
                        <Input
                            type="text"
                            placeholder="Buscar por número o tipo..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            startContent={<MagnifyingGlassIcon className="w-4 h-4 text-zinc-400" />}
                            endContent={
                                searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="text-zinc-500 hover:text-zinc-300 transition-colors"
                                    >
                                        <XMarkIcon className="w-4 h-4" />
                                    </button>
                                )
                            }
                            size="sm"
                            variant="bordered"
                            classNames={{
                                inputWrapper:
                                    'bg-zinc-950 border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl',
                                input: 'text-zinc-100 placeholder:text-zinc-500 text-xs',
                            }}
                        />
                    </div>

                    {/* Filter Chips */}
                    {categories.length > 0 && (
                        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
                            <span className="text-xs text-zinc-500 font-semibold flex items-center gap-1 shrink-0">
                                <FunnelIcon className="w-3.5 h-3.5" /> Filtrar:
                            </span>
                            <button
                                onClick={() => setSelectedCategory('all')}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${selectedCategory === 'all'
                                        ? 'bg-lime-500 text-zinc-950 shadow-md shadow-lime-500/20'
                                        : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                                    }`}
                            >
                                Todas ({habitaciones.length})
                            </button>
                            {categories.map((cat) => {
                                const count = habitaciones.filter(
                                    (h) => h.tipoHabitacion?.nombre === cat
                                ).length;
                                return (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer ${selectedCategory === cat
                                                ? 'bg-lime-500 text-zinc-950 shadow-md shadow-lime-500/20'
                                                : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                                            }`}
                                    >
                                        {cat} ({count})
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {/* Bento Grid / Room List */}
            {filteredHabitaciones.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 grid-flow-dense">
                    {filteredHabitaciones.map((room) => (
                        <CardElement
                            key={room.id}
                            room={room}
                            estadiaId={hospedajeId}
                            currentRoomId={roomId}
                        />
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center p-12 bg-zinc-900/60 border border-zinc-800 rounded-3xl text-center gap-3">
                    <div className="w-14 h-14 rounded-2xl bg-zinc-800/80 border border-zinc-700/60 text-zinc-400 flex items-center justify-center">
                        <BuildingOfficeIcon className="w-7 h-7" />
                    </div>
                    <h3 className="text-lg font-bold text-zinc-200">No se encontraron habitaciones</h3>
                    <p className="text-xs text-zinc-400 max-w-md">
                        {searchQuery || selectedCategory !== 'all'
                            ? 'No hay habitaciones que coincidan con la búsqueda o filtro seleccionado.'
                            : 'Actualmente no hay habitaciones desocupadas ("libres") para realizar el cambio.'}
                    </p>
                    {(searchQuery || selectedCategory !== 'all') && (
                        <Button
                            size="sm"
                            variant="flat"
                            color="success"
                            onClick={() => {
                                setSearchQuery('');
                                setSelectedCategory('all');
                            }}
                            className="mt-2 text-xs font-semibold rounded-xl text-lime-400 border border-lime-500/30 bg-lime-500/10"
                        >
                            Limpiar Filtros
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
};

export default ChangeForm;
'use client';

import React, { useMemo, useState } from 'react';
import { Habitacion, Producto, Reserva, TipoComprobante, TipoPago } from '@/interfaces';
import RoomDown from './room/roomDown';
import { MagnifyingGlassIcon, FunnelIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface RoomsProps {
    rooms: any[];
    className?: string;
    reservadasHoy?: number[];
    reservasIdWithRoom?: { room: number; id: string }[];
    reservasMapByRoomId?: Record<string, any>;
    productos: Producto[];
    tiposDePago: TipoPago[];
    comprobantesPago: TipoComprobante[];
}

type FilterStatus = 'todos' | 'libre' | 'ocupado' | 'limpieza' | 'mantenimiento' | 'reservado';

const Rooms = ({
    rooms,
    className,
    reservadasHoy = [],
    reservasIdWithRoom = [],
    reservasMapByRoomId = {},
    productos,
    tiposDePago,
}: RoomsProps) => {
    const [selectedStatus, setSelectedStatus] = useState<FilterStatus>('todos');
    const [searchQuery, setSearchQuery] = useState<string>('');

    // Pre-calculate counts for filter tabs
    const counts = useMemo(() => {
        const libres = rooms.filter((r) => r.estado === 'libre' && !reservadasHoy.includes(r.numero)).length;
        const ocupadas = rooms.filter((r) => r.estado === 'ocupado').length;
        const limpieza = rooms.filter((r) => r.estado === 'limpieza').length;
        const mantenimiento = rooms.filter((r) => r.estado === 'mantenimiento').length;
        const reservadas = rooms.filter((r) => reservadasHoy.includes(r.numero) && r.estado !== 'ocupado').length;

        return {
            todos: rooms.length,
            libre: libres,
            ocupado: ocupadas,
            limpieza,
            mantenimiento,
            reservado: reservadas,
        };
    }, [rooms, reservadasHoy]);

    // Filter rooms by active tab and search query
    const filteredRooms = useMemo(() => {
        return rooms.filter((room) => {
            // 1. Status Filter
            if (selectedStatus === 'libre') {
                if (room.estado !== 'libre' || reservadasHoy.includes(room.numero)) return false;
            } else if (selectedStatus === 'reservado') {
                if (!reservadasHoy.includes(room.numero) || room.estado === 'ocupado') return false;
            } else if (selectedStatus !== 'todos') {
                if (room.estado !== selectedStatus) return false;
            }

            // 2. Search query filter (room number, room type, or guest name)
            if (searchQuery.trim() !== '') {
                const query = searchQuery.toLowerCase().trim();
                const numStr = String(room.numero);
                const tipoStr = (room.tipoHabitacion?.nombre || '').toLowerCase();
                const guestStr = (
                    room.estadias?.[0]?.huespedes?.[0]?.nombreCompleto ||
                    room.estadias?.[0]?.huesped?.nombreCompleto ||
                    ''
                ).toLowerCase();

                const matchesNumber = numStr.includes(query);
                const matchesTipo = tipoStr.includes(query);
                const matchesGuest = guestStr.includes(query);

                if (!matchesNumber && !matchesTipo && !matchesGuest) {
                    return false;
                }
            }

            return true;
        });
    }, [rooms, selectedStatus, searchQuery, reservadasHoy]);

    const filterTabs: Array<{ id: FilterStatus; label: string; count: number }> = [
        { id: 'todos', label: 'Todas', count: counts.todos },
        { id: 'libre', label: 'Disponibles', count: counts.libre },
        { id: 'ocupado', label: 'Ocupadas', count: counts.ocupado },
        { id: 'reservado', label: 'Reservadas Hoy', count: counts.reservado },
        { id: 'limpieza', label: 'Limpieza', count: counts.limpieza },
        { id: 'mantenimiento', label: 'Mantenimiento', count: counts.mantenimiento },
    ];

    return (
        <div className={`space-y-4 ${className || ''}`}>
            {/* Filter and Search Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-xl bg-stone-900 border border-stone-800">
                {/* Status Tabs */}
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                    {filterTabs.map((tab) => {
                        const isActive = selectedStatus === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setSelectedStatus(tab.id)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors flex items-center gap-1.5 shrink-0 ${
                                    isActive
                                        ? 'bg-stone-100 text-stone-950 font-semibold'
                                        : 'bg-stone-950/60 text-stone-400 hover:text-stone-200 hover:bg-stone-800/80 border border-stone-800/80'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`text-[10px] tabular-nums px-1.5 py-0.2 rounded-full ${
                                        isActive
                                            ? 'bg-stone-900/15 text-stone-950 font-bold'
                                            : 'bg-stone-800 text-stone-400'
                                    }`}
                                >
                                    {tab.count}
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* Search Input */}
                <div className="relative min-w-[220px] max-w-xs shrink-0">
                    <MagnifyingGlassIcon className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar por N°, tipo o huésped..."
                        className="w-full h-8.5 pl-9 pr-8 text-xs bg-stone-950 border border-stone-800 rounded-lg text-stone-200 placeholder:text-stone-500 focus:outline-hidden focus:border-stone-600 transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Limpiar búsqueda"
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-200 p-0.5"
                        >
                            <XMarkIcon className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>
            </div>

            {/* Subline Count */}
            <div className="flex items-center justify-between text-xs text-stone-400 px-1">
                <span>
                    Mostrando <strong className="text-stone-200 tabular-nums">{filteredRooms.length}</strong> de{' '}
                    <span className="tabular-nums">{rooms.length}</span> habitaciones
                </span>
                {selectedStatus !== 'todos' || searchQuery ? (
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedStatus('todos');
                            setSearchQuery('');
                        }}
                        className="text-stone-400 hover:text-stone-200 text-xs underline underline-offset-4"
                    >
                        Restablecer filtros
                    </button>
                ) : null}
            </div>

            {/* Rooms Grid */}
            {filteredRooms.length === 0 ? (
                <div className="p-12 text-center rounded-xl bg-stone-900/60 border border-dashed border-stone-800 space-y-3">
                    <div className="w-10 h-10 rounded-lg bg-stone-800/80 border border-stone-700/80 flex items-center justify-center mx-auto text-stone-400">
                        <FunnelIcon className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-stone-200">No se encontraron habitaciones</p>
                        <p className="text-xs text-stone-400 max-w-sm mx-auto">
                            No hay habitaciones que coincidan con el estado seleccionado o el término de búsqueda.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedStatus('todos');
                            setSearchQuery('');
                        }}
                        className="inline-flex items-center text-xs font-semibold px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 transition-colors"
                    >
                        Ver todas las habitaciones
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {filteredRooms.map((room) => {
                        const roomReserva = reservasMapByRoomId[room.id] || ({} as Reserva);

                        return (
                            <div key={room.id} className="w-full">
                                <RoomDown
                                    room={room}
                                    productos={productos}
                                    reserva={roomReserva}
                                    tiposDePago={tiposDePago}
                                    reservadasHoy={reservadasHoy}
                                    reservasIdWithRoom={reservasIdWithRoom}
                                />
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Rooms;
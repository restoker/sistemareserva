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
        { id: 'reservado', label: 'Reservadas hoy', count: counts.reservado },
        { id: 'limpieza', label: 'Limpieza', count: counts.limpieza },
        { id: 'mantenimiento', label: 'Mantenimiento', count: counts.mantenimiento },
    ];

    return (
        <div className={`light-form space-y-5 ${className || ''}`}>
            {/* Underline Tabs & Search Toolbar (Framed Sheet pattern) */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 border-b border-zinc-200">
                {/* Status Tabs */}
                <div
                    role="tablist"
                    aria-label="Filtrar habitaciones por estado"
                    className="flex items-center gap-1 overflow-x-auto -mb-px scrollbar-none"
                >
                    {filterTabs.map((tab) => {
                        const isActive = selectedStatus === tab.id;
                        return (
                            <button
                                key={tab.id}
                                role="tab"
                                aria-selected={isActive}
                                type="button"
                                onClick={() => setSelectedStatus(tab.id)}
                                className={`inline-flex items-center gap-1.5 px-3 py-2.5 text-sm whitespace-nowrap border-b-2 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                                    isActive
                                        ? 'border-zinc-950 text-zinc-950 font-semibold'
                                        : 'border-transparent text-zinc-600 hover:text-zinc-950 hover:border-zinc-300 font-medium'
                                }`}
                            >
                                <span>{tab.label}</span>
                                <span
                                    className={`text-xs tabular-nums ${
                                        isActive ? 'text-zinc-950 font-semibold' : 'text-zinc-500'
                                    }`}
                                >
                                    {tab.count}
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
                        aria-label="Buscar habitación por número, tipo o huésped"
                        placeholder="Buscar N°, tipo o huésped..."
                        className="w-full h-9 pl-9 pr-8 text-sm bg-white border border-zinc-300 rounded-md text-zinc-950 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            aria-label="Limpiar búsqueda"
                            className="absolute right-2.5 top-2 text-zinc-500 hover:text-zinc-950 p-0.5 rounded cursor-pointer"
                        >
                            <XMarkIcon className="size-4" aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>

            {/* Subline Count */}
            <div className="flex items-center justify-between text-xs text-zinc-600">
                <span>
                    Mostrando <strong className="font-semibold text-zinc-950 tabular-nums">{filteredRooms.length}</strong> de{' '}
                    <span className="tabular-nums">{rooms.length}</span> habitaciones
                </span>
                {selectedStatus !== 'todos' || searchQuery ? (
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedStatus('todos');
                            setSearchQuery('');
                        }}
                        className="text-zinc-900 hover:text-zinc-700 text-xs font-medium underline underline-offset-4 cursor-pointer"
                    >
                        Restablecer filtros
                    </button>
                ) : null}
            </div>

            {/* Rooms Grid */}
            {filteredRooms.length === 0 ? (
                <div className="p-10 text-center rounded-lg bg-zinc-50/70 border border-dashed border-zinc-300 space-y-3">
                    <FunnelIcon className="size-5 text-zinc-500 mx-auto" aria-hidden="true" />
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-zinc-950">No se encontraron habitaciones</p>
                        <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                            No hay habitaciones que coincidan con el estado seleccionado o el término de búsqueda.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setSelectedStatus('todos');
                            setSearchQuery('');
                        }}
                        className="inline-flex h-8 items-center text-xs font-medium px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-900 transition-colors cursor-pointer"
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
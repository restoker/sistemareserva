'use client';

import React from 'react';
import { Habitacion } from '@/interfaces';
import Link from 'next/link';
import {
    CalendarDaysIcon,
    FunnelIcon,
    BanknotesIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface ResepcionLayoutProps {
    children: React.ReactNode;
    rooms: Habitacion[];
    reservasHoyCount?: number;
}

const ResepcionLayout = ({ children, rooms, reservasHoyCount = 0 }: ResepcionLayoutProps) => {
    const totalHabitaciones = rooms.length;
    // const libresCount = rooms.filter((r) => r.estado === 'libre').length;
    const ocupadasCount = rooms.filter((r) => r.estado === 'ocupado').length;
    // const limpiezaCount = rooms.filter((r) => r.estado === 'limpieza').length;
    // const mantenimientoCount = rooms.filter((r) => r.estado === 'mantenimiento').length;

    const tasaOcupacion =
        totalHabitaciones > 0 ? Math.round((ocupadasCount / totalHabitaciones) * 100) : 0;

    const fechaHoyFormateada = format(new Date(), "EEEE, d 'de' MMMM", {
        locale: es,
    });

    return (
        <div className="w-full min-w-0 max-w-full space-y-5">
            {/* 1. Header: Page Title and Navigation Actions */}
            <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                        Recepción y Habitaciones
                    </h1>
                    <p className="mt-1 text-sm text-zinc-600">
                        <span className="capitalize">{fechaHoyFormateada}</span>
                        <span className="mx-2 text-zinc-300" aria-hidden="true">·</span>
                        <span className="tabular-nums">
                            {ocupadasCount} de {totalHabitaciones} ocupadas ({tasaOcupacion}%)
                        </span>
                        {reservasHoyCount > 0 && (
                            <>
                                <span className="mx-2 text-zinc-300" aria-hidden="true">·</span>
                                <span className="tabular-nums font-medium text-zinc-900">
                                    {reservasHoyCount} {reservasHoyCount === 1 ? 'llegada hoy' : 'llegadas hoy'}
                                </span>
                            </>
                        )}
                    </p>
                </div>

                {/* Top Action Links */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                        href="/dashboard/reservas"
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                    >
                        <CalendarDaysIcon className="size-4 text-zinc-500" aria-hidden="true" />
                        <span>Calendario</span>
                    </Link>

                    <Link
                        href="/dashboard/recepcion/filter"
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                    >
                        <FunnelIcon className="size-4 text-zinc-500" aria-hidden="true" />
                        <span>Filtros avanzados</span>
                    </Link>

                    <Link
                        href="/dashboard/caja"
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                    >
                        <BanknotesIcon className="size-4 text-zinc-500" aria-hidden="true" />
                        <span>Caja de turno</span>
                    </Link>
                </div>
            </header>

            {/* 2. Main Workspace */}
            <div className="w-full min-w-0">
                {children}
            </div>
        </div>
    );
};

export default ResepcionLayout;
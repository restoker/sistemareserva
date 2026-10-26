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

    const fechaHoyFormateada = format(new Date(), "EEEE, d 'de' MMMM • yyyy", {
        locale: es,
    });

    return (
        <div className="w-full min-w-0 max-w-full space-y-6">
            {/* 1. Header: Page Title and Navigation Actions */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Recepción y Habitaciones
                    </h1>
                    <p className="mt-1 text-xs sm:text-sm text-stone-400 capitalize">
                        {fechaHoyFormateada}
                        <span className="mx-2 text-stone-600">•</span>
                        <span className="tabular-nums">
                            {ocupadasCount} de {totalHabitaciones} habitaciones ocupadas ({tasaOcupacion}%)
                        </span>
                    </p>
                </div>

                {/* Top Action Links */}
                <div className="flex flex-wrap items-center gap-2">
                    <Link
                        href="/dashboard/reservas"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 px-3 py-2 text-xs font-medium text-stone-200 transition-colors"
                    >
                        <CalendarDaysIcon className="w-4 h-4 text-stone-400" />
                        <span>Calendario</span>
                    </Link>

                    <Link
                        href="/dashboard/recepcion/filter"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 px-3 py-2 text-xs font-medium text-stone-200 transition-colors"
                    >
                        <FunnelIcon className="w-4 h-4 text-stone-400" />
                        <span>Filtros Avanzados</span>
                    </Link>

                    <Link
                        href="/dashboard/caja"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 px-3 py-2 text-xs font-medium text-stone-200 transition-colors"
                    >
                        <BanknotesIcon className="w-4 h-4 text-stone-400" />
                        <span>Caja de Turno</span>
                    </Link>
                </div>
            </div>

            {/* 3. Main Workspace */}
            <main className="w-full min-w-0">
                {children}
            </main>
        </div>
    );
};

export default ResepcionLayout;
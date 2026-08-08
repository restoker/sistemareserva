'use client';

import React from 'react';
import { Habitacion } from '@/interfaces';
import Link from 'next/link';
import { BuildingOfficeIcon, SparklesIcon, FunnelIcon } from '@heroicons/react/24/outline';
import { Chip } from '@heroui/react';

const ResepcionLayout = ({ children, rooms }: { children: React.ReactNode; rooms: Habitacion[] }) => {
    const libresCount = rooms.filter((r) => r.estado === 'libre').length;
    const ocupadasCount = rooms.filter((r) => r.estado === 'ocupado').length;
    const limpiezaCount = rooms.filter((r) => r.estado === 'limpieza').length;
    const mantenimientoCount = rooms.filter((r) => r.estado === 'mantenimiento').length;

    return (
        <div className="h-full w-full flex flex-col gap-6 max-w-7xl mx-auto">
            {/* Glassmorphism Header Banner */}
            <header className="relative bg-zinc-900/90 border border-zinc-800 p-6 md:p-8 rounded-3xl shadow-2xl backdrop-blur-xl overflow-hidden">
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center shrink-0">
                                <BuildingOfficeIcon className="w-5 h-5" />
                            </div>
                            <div>
                                <span className="text-xs font-semibold text-lime-400 uppercase tracking-widest flex items-center gap-1.5">
                                    <SparklesIcon className="w-3.5 h-3.5" />
                                    Panel de Recepción
                                </span>
                                <h1 className="text-2xl md:text-3xl font-extrabold bg-linear-to-r from-lime-300 via-emerald-200 to-teal-300 bg-clip-text text-transparent">
                                    Control de Habitaciones
                                </h1>
                            </div>
                        </div>
                        <p className="text-xs md:text-sm text-zinc-400 font-normal">
                            Monitoreo de estado de habitaciones, ocupación actual y registro de adicionales.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="flex items-center gap-2 bg-zinc-950/80 border border-zinc-800 px-3.5 py-1.5 rounded-2xl text-xs">
                            <span className="text-zinc-400">Total:</span>
                            <span className="font-bold text-zinc-100 font-mono">{rooms.length}</span>
                        </div>

                        <Chip
                            variant="flat"
                            className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-bold"
                        >
                            {libresCount} Libres
                        </Chip>

                        <Chip
                            variant="flat"
                            className="bg-rose-500/10 text-rose-400 border border-rose-500/30 text-xs font-bold"
                        >
                            {ocupadasCount} Ocupadas
                        </Chip>

                        {limpiezaCount > 0 && (
                            <Chip
                                variant="flat"
                                className="bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-xs font-bold"
                            >
                                {limpiezaCount} Limpieza
                            </Chip>
                        )}

                        {mantenimientoCount > 0 && (
                            <Chip
                                variant="flat"
                                className="bg-amber-500/10 text-amber-400 border border-amber-500/30 text-xs font-bold"
                            >
                                {mantenimientoCount} Mantenimiento
                            </Chip>
                        )}

                        <Link
                            className="bg-lime-500/10 border border-lime-500/30 text-lime-400 font-bold hover:bg-lime-500/20 px-4 py-2 rounded-2xl text-xs flex items-center gap-2 transition-all shadow-md shadow-lime-500/10 hover:scale-105"
                            href="/dashboard/recepcion/filter"
                        >
                            <FunnelIcon className="w-4 h-4" />
                            Filtrar
                        </Link>
                    </div>
                </div>
            </header>

            <main className="w-full">
                {children}
            </main>
        </div>
    );
};

export default ResepcionLayout;
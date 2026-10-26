'use client';

import React, { useState, useRef, useTransition } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import ResumenDiarioTab from './ResumenDiarioTab';
import { getCajaDiarioAction } from '@/server/actions/caja/get-caja-diario-action';

interface CajaDiarioInitialData {
    fecha: string;
    ingresos: any[];
    egresos: any[];
    alquileres: any[];
    ventas: any[];
    recojos: any[];
    cajaDia: any | null;
    ingresosActivos?: any[];
}

interface CajaDiarioViewProps {
    initialData: CajaDiarioInitialData;
}

const CajaDiarioView: React.FC<CajaDiarioViewProps> = ({ initialData }) => {
    const mainContainerRef = useRef<HTMLDivElement>(null);

    // Date and server action state
    const [fechaSeleccionada, setFechaSeleccionada] = useState<string>(initialData.fecha);
    const [cajaData, setCajaData] = useState<CajaDiarioInitialData>(initialData);
    const [isPending, startTransition] = useTransition();

    // GSAP entrance on mount
    // useGSAP(
    //     () => {
    //         if (!mainContainerRef.current) return;
    //         gsap.fromTo(
    //             mainContainerRef.current,
    //             { opacity: 0, y: 15 },
    //             { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }
    //         );
    //     },
    //     { scope: mainContainerRef }
    // );

    // Date change handler with server action fetch
    const handleFechaChange = (nuevaFecha: string) => {
        setFechaSeleccionada(nuevaFecha);
        startTransition(async () => {
            const res = await getCajaDiarioAction({ fecha: nuevaFecha });
            if (res.ok && res.data) {
                setCajaData(res.data as unknown as CajaDiarioInitialData);
            }
        });
    };

    // Manual refresh handler
    const handleRefresh = () => {
        startTransition(async () => {
            const res = await getCajaDiarioAction({ fecha: fechaSeleccionada });
            if (res.ok && res.data) {
                setCajaData(res.data as unknown as CajaDiarioInitialData);
            }
        });
    };

    return (
        <main ref={mainContainerRef} className="overflow-x-hidden w-full max-w-full space-y-8 pb-16">
            {/* EXECUTIVE CINEMATIC HERO HEADER */}
            <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-zinc-800/80 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
                {/* Radial Glow Overlays */}
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    {/* Left: Breadcrumb & H1 (Adhering strictly to 2-line Iron Rule) */}
                    <div className="space-y-3 max-w-4xl">
                        <div className="flex flex-wrap items-center gap-2.5 text-xs text-zinc-400 font-semibold">
                            <Link href="/dashboard" className="hover:text-lime-400 transition-colors">
                                Dashboard
                            </Link>
                            <Icon icon="solar:alt-arrow-right-linear" className="w-3.5 h-3.5 text-zinc-600" />
                            <Link href="/dashboard/caja" className="hover:text-lime-400 transition-colors">
                                Caja
                            </Link>
                            <Icon icon="solar:alt-arrow-right-linear" className="w-3.5 h-3.5 text-zinc-600" />
                            <span className="text-lime-400 font-bold">Reporte Diario</span>

                            <span className="ml-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-lime-500/10 text-lime-400 border border-lime-500/30 text-[11px] font-bold uppercase tracking-wider">
                                <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
                                Auditoría de Flujo
                            </span>
                        </div>

                        <div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight font-sans">
                                Control Diario de Caja &amp; Balance de Ingresos
                            </h1>
                            <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 leading-relaxed max-w-3xl">
                                Resumen financiero integral del día con trazabilidad de movimientos, segregación de cobros activos y conciliación de flujo en efectivo versus canales virtuales.
                            </p>
                        </div>
                    </div>

                    {/* Right: Quick Action Controls */}
                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={isPending}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 hover:text-white border border-zinc-700/60 text-xs font-bold transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                        >
                            <Icon icon="solar:refresh-linear" className={`w-4 h-4 ${isPending ? 'animate-spin' : ''}`} />
                            <span>Actualizar</span>
                        </button>

                        <Link
                            href="/dashboard/caja"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-extrabold shadow-lg shadow-lime-400/20 transition-all active:scale-95"
                        >
                            <Icon icon="solar:vault-bold" className="w-4 h-4" />
                            <span>Ver Estado de Caja</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* REPORTE RESUMEN DIARIO DE CAJA */}
            <ResumenDiarioTab
                data={cajaData}
                fechaSeleccionada={fechaSeleccionada}
                onChangeFecha={handleFechaChange}
                isLoading={isPending}
            />
        </main>
    );
};

export default CajaDiarioView;

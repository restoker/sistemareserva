'use client';

import React, { useEffect, useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { cn } from '@heroui/react';
import {
    ArrowPathIcon,
    BuildingLibraryIcon,
} from '@heroicons/react/24/outline';
import ResumenDiarioTab from './ResumenDiarioTab';
import { getCajaDiarioAction } from '@/server/actions/caja/get-caja-diario-action';
import formatPrice from '@/lib/format-price';

export type CajaDiarioData = NonNullable<
    Awaited<ReturnType<typeof getCajaDiarioAction>>['data']
>;

interface CajaDiarioViewProps {
    initialData: CajaDiarioData;
}

const CajaDiarioView: React.FC<CajaDiarioViewProps> = ({ initialData }) => {
    const [fechaSeleccionada, setFechaSeleccionada] = useState<string>(initialData.fecha);
    const [cajaData, setCajaData] = useState<CajaDiarioData>(initialData);
    const [isPending, startTransition] = useTransition();
    const [nowMs, setNowMs] = useState<number | null>(null);

    useEffect(() => {
        const update = () => setNowMs(Date.now());
        update();
        const intervalId = window.setInterval(update, 60_000);
        return () => window.clearInterval(intervalId);
    }, []);

    const handleFechaChange = (nuevaFecha: string) => {
        setFechaSeleccionada(nuevaFecha);
        startTransition(async () => {
            const res = await getCajaDiarioAction({ fecha: nuevaFecha });
            if (res.ok && res.data) {
                setCajaData(res.data);
            }
        });
    };

    const handleRefresh = () => {
        startTransition(async () => {
            const res = await getCajaDiarioAction({ fecha: fechaSeleccionada });
            if (res.ok && res.data) {
                setCajaData(res.data);
            }
        });
    };

    const cajaDia = cajaData.cajaDia;

    const tiempoTranscurrido = useMemo(() => {
        if (!cajaDia?.fechaApertura || cajaDia.estado !== 'abierto' || nowMs === null) {
            return null;
        }
        const diffMs = nowMs - new Date(cajaDia.fechaApertura).getTime();
        if (diffMs < 0) return null;
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        if (hours === 0) return `${minutes} min`;
        return `${hours} h ${minutes} min`;
    }, [cajaDia?.fechaApertura, cajaDia?.estado, nowMs]);

    const responsableNombre = useMemo(() => {
        if (!cajaDia?.usuario) return 'Operador no asignado';
        return `${cajaDia.usuario.name ?? ''} ${cajaDia.usuario.lastname ?? ''}`.trim() || 'Operador';
    }, [cajaDia]);

    return (
        <div className="light-form w-full max-w-7xl mx-auto space-y-6 pb-8 text-zinc-950">
            {/* 1. HEADER & NAVIGATION */}
            <div className="space-y-4">
                <nav
                    aria-label="Migas de pan"
                    className="flex items-center gap-1.5 text-xs text-zinc-600"
                >
                    <Link href="/dashboard" className="hover:text-zinc-950 transition-colors">
                        Dashboard
                    </Link>
                    <span aria-hidden="true" className="text-zinc-400">
                        /
                    </span>
                    <Link href="/dashboard/caja" className="hover:text-zinc-950 transition-colors">
                        Caja
                    </Link>
                    <span aria-hidden="true" className="text-zinc-400">
                        /
                    </span>
                    <span className="text-zinc-950 font-medium">Reporte diario</span>
                </nav>

                <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                    <div className="min-w-0">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Reporte diario de caja
                        </h1>
                        <p className="mt-1 text-sm text-zinc-600 max-w-2xl">
                            Arqueo de ingresos y egresos, conciliación de efectivo frente a cobros digitales (incluye depósitos) y detalle cronológico de operaciones.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={isPending}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-sm font-medium text-zinc-800 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <ArrowPathIcon
                                aria-hidden="true"
                                className={cn(
                                    'size-4 text-zinc-600 shrink-0',
                                    isPending && 'animate-spin'
                                )}
                            />
                            <span>Actualizar</span>
                        </button>

                        <Link
                            href="/dashboard/caja"
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 px-3.5 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                        >
                            <BuildingLibraryIcon
                                aria-hidden="true"
                                className="size-4 shrink-0"
                            />
                            <span>Estado de caja</span>
                        </Link>
                    </div>
                </header>

                {/* 2. SHIFT CONTEXT BAR */}
                {cajaDia ? (
                    <section
                        aria-label="Contexto del turno"
                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs"
                    >
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                            <span
                                className={cn(
                                    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
                                    cajaDia.estado === 'abierto'
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                        : 'border-zinc-300 bg-white text-zinc-700'
                                )}
                            >
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'size-1.5 rounded-full',
                                        cajaDia.estado === 'abierto'
                                            ? 'bg-emerald-600'
                                            : 'bg-zinc-500'
                                    )}
                                />
                                Turno {cajaDia.estado === 'abierto' ? 'activo' : 'cerrado'}
                            </span>

                            <span className="text-zinc-600">
                                Responsable:{' '}
                                <strong className="font-medium text-zinc-950">
                                    {responsableNombre}
                                </strong>
                            </span>

                            <span aria-hidden="true" className="text-zinc-300 hidden sm:inline">
                                ·
                            </span>

                            <span className="text-zinc-600 tabular-nums">
                                Apertura:{' '}
                                <strong className="font-medium text-zinc-950">
                                    {cajaDia.fechaApertura
                                        ? new Date(cajaDia.fechaApertura).toLocaleTimeString(
                                              'es-PE',
                                              {
                                                  hour: '2-digit',
                                                  minute: '2-digit',
                                                  hour12: true,
                                              }
                                          )
                                        : '—'}
                                </strong>
                            </span>

                            {tiempoTranscurrido && (
                                <>
                                    <span
                                        aria-hidden="true"
                                        className="text-zinc-300 hidden sm:inline"
                                    >
                                        ·
                                    </span>
                                    <span className="text-zinc-600 tabular-nums hidden sm:inline">
                                        {tiempoTranscurrido} en servicio
                                    </span>
                                </>
                            )}

                            <span aria-hidden="true" className="text-zinc-300 hidden sm:inline">
                                ·
                            </span>

                            <span className="text-zinc-600 tabular-nums">
                                Saldo inicial:{' '}
                                <strong className="font-medium text-zinc-950">
                                    {formatPrice(Number(cajaDia.montoApertura) || 0)}
                                </strong>
                            </span>
                        </div>

                        {cajaDia.fechaCierre && (
                            <div className="text-zinc-600 tabular-nums">
                                Cierre:{' '}
                                <strong className="font-medium text-zinc-950">
                                    {new Date(cajaDia.fechaCierre).toLocaleTimeString('es-PE', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: true,
                                    })}
                                </strong>{' '}
                                ({formatPrice(Number(cajaDia.montoCierre) || 0)})
                            </div>
                        )}
                    </section>
                ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-600">
                        <span>
                            Sin apertura formal de turno registrada para el{' '}
                            <strong className="font-medium text-zinc-900 tabular-nums">
                                {fechaSeleccionada}
                            </strong>
                            . Se muestran las transacciones operativas del día.
                        </span>
                        <Link
                            href="/dashboard/caja"
                            className="font-medium text-zinc-900 hover:text-zinc-700 underline underline-offset-2 transition-colors shrink-0 self-start sm:self-auto"
                        >
                            Abrir turno
                        </Link>
                    </div>
                )}
            </div>

            {/* 3. MAIN DAILY SUMMARY REPORT */}
            <ResumenDiarioTab
                data={cajaData}
                fechaSeleccionada={fechaSeleccionada}
                onChangeFecha={handleFechaChange}
                isLoading={isPending}
            />
        </div>
    );
};

export default CajaDiarioView;

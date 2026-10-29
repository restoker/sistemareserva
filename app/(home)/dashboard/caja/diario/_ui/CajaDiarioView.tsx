'use client';

import React, { useState, useRef, useTransition, useMemo } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import ResumenDiarioTab from './ResumenDiarioTab';
import { getCajaDiarioAction } from '@/server/actions/caja/get-caja-diario-action';
import formatPrice from '@/lib/format-price';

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

    const cajaDia = cajaData.cajaDia;

    // Service time computation for active shift
    const tiempoTranscurrido = useMemo(() => {
        if (!cajaDia?.fechaApertura || cajaDia.estado !== 'abierto') return null;
        const diffMs = Date.now() - new Date(cajaDia.fechaApertura).getTime();
        if (diffMs < 0) return null;
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        if (hours === 0) return `${minutes} min`;
        return `${hours}h ${minutes}m`;
    }, [cajaDia?.fechaApertura, cajaDia?.estado]);

    return (
        <main ref={mainContainerRef} className="w-full space-y-6 pb-12">
            {/* Header & Navigation */}
            <div className="space-y-4">
                <nav aria-label="Migas de pan" className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <Link href="/dashboard" className="hover:text-zinc-200 transition-colors">
                        Dashboard
                    </Link>
                    <span className="text-zinc-600">/</span>
                    <Link href="/dashboard/caja" className="hover:text-zinc-200 transition-colors">
                        Caja
                    </Link>
                    <span className="text-zinc-600">/</span>
                    <span className="text-zinc-200 font-medium">Reporte diario</span>
                </nav>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-zinc-800/80">
                    <div>
                        <h1 className="text-2xl font-semibold text-white tracking-tight">
                            Reporte diario de caja
                        </h1>
                        <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-normal">
                            Arqueo de ingresos y egresos, conciliación de efectivo frente a cobros digitales (incluye depósitos) y detalle cronológico de operaciones.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                        <button
                            type="button"
                            onClick={handleRefresh}
                            disabled={isPending}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <Icon icon="solar:refresh-linear" className={`w-3.5 h-3.5 ${isPending ? 'animate-spin' : ''}`} />
                            <span>Actualizar</span>
                        </button>

                        <Link
                            href="/dashboard/caja"
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium transition-colors"
                        >
                            <Icon icon="solar:vault-linear" className="w-3.5 h-3.5" />
                            <span>Estado de caja</span>
                        </Link>
                    </div>
                </div>

                {/* Shift Context Bar (matching CurrentCajaState conventions) */}
                {cajaDia ? (
                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3">
                        <div className="flex flex-wrap items-center gap-3">
                            <span
                                className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border ${
                                    cajaDia.estado === 'abierto'
                                        ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/60'
                                        : 'bg-zinc-800 text-zinc-300 border-zinc-700'
                                }`}
                            >
                                Turno {cajaDia.estado === 'abierto' ? 'activo' : 'cerrado'}
                            </span>
                            <span className="text-zinc-400">
                                Responsable: <span className="text-zinc-200 font-medium">{cajaDia.usuario?.name} {cajaDia.usuario?.lastname || ''}</span>
                            </span>
                            <span className="text-zinc-700">·</span>
                            <span className="text-zinc-400">
                                Apertura:{' '}
                                <span className="text-zinc-200 font-medium tabular-nums">
                                    {new Date(cajaDia.fechaApertura).toLocaleTimeString('es-PE', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: true,
                                    })}
                                </span>
                            </span>
                            {tiempoTranscurrido && (
                                <>
                                    <span className="text-zinc-700">·</span>
                                    <span className="text-zinc-400 hidden sm:inline">
                                        {tiempoTranscurrido} en servicio
                                    </span>
                                </>
                            )}
                            <span className="text-zinc-700">·</span>
                            <span className="text-zinc-400">
                                Saldo inicial:{' '}
                                <span className="text-zinc-200 font-medium tabular-nums">
                                    {formatPrice(Number(cajaDia.montoApertura) || 0)}
                                </span>
                            </span>
                        </div>

                        {cajaDia.fechaCierre && (
                            <div className="text-zinc-400">
                                Cierre:{' '}
                                <span className="text-zinc-300 font-medium tabular-nums">
                                    {new Date(cajaDia.fechaCierre).toLocaleTimeString('es-PE', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                        hour12: true,
                                    })}{' '}
                                    ({formatPrice(Number(cajaDia.montoCierre) || 0)})
                                </span>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="text-xs text-zinc-400 bg-zinc-900/60 border border-zinc-800 rounded-xl px-4 py-2.5 flex items-center justify-between">
                        <span>Sin apertura formal de turno registrada para el {fechaSeleccionada}. Se muestran las transacciones operativas del día.</span>
                        <Link href="/dashboard/caja" className="text-zinc-300 hover:text-white underline underline-offset-2 transition-colors ml-2 shrink-0">
                            Abrir turno
                        </Link>
                    </div>
                )}
            </div>

            {/* Main Daily Summary Report */}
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

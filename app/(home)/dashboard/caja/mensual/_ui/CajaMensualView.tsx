'use client';

import React, { useState, useRef, useEffect, useTransition } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import TablaMensual from './TablaMensual';
import { getCajaMensualAction, type DatosDiaCaja } from '@/server/actions/caja/get-caja-mensual-action';

interface MonthYear {
    month: number; // 0-11
    year: number;
}

const MESES: string[] = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const CajaMensualView = () => {
    const mainRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [selected, setSelected] = useState<MonthYear>({
        month: new Date().getMonth(),
        year: new Date().getFullYear(),
    });
    const [panelYear, setPanelYear] = useState<number>(new Date().getFullYear());
    const [datos, setDatos] = useState<DatosDiaCaja[]>([]);
    const [isPending, startTransition] = useTransition();
    const [hasFetched, setHasFetched] = useState(false);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Fetch data when month/year changes
    const fetchData = (month: number, year: number) => {
        startTransition(async () => {
            const res = await getCajaMensualAction({ month: month + 1, year });
            if (res.ok && res.data) {
                setDatos(res.data);
            } else {
                setDatos([]);
            }
            setHasFetched(true);
        });
    };

    const handleMonthSelect = (monthIndex: number): void => {
        setSelected({ month: monthIndex, year: panelYear });
        setIsOpen(false);
    };

    const formatDisplay = (): string => {
        return `${MESES[selected.month]} ${selected.year}`;
    };

    // Quick navigation: go to previous or next month
    const goToPrevMonth = () => {
        if (isPending) return;
        let newMonth = selected.month - 1;
        let newYear = selected.year;
        if (newMonth < 0) {
            newMonth = 11;
            newYear -= 1;
        }
        setSelected({ month: newMonth, year: newYear });
        setPanelYear(newYear);
        if (hasFetched) fetchData(newMonth, newYear);
    };

    const goToNextMonth = () => {
        if (isPending) return;
        const now = new Date();
        let newMonth = selected.month + 1;
        let newYear = selected.year;
        if (newMonth > 11) {
            newMonth = 0;
            newYear += 1;
        }
        // Don't allow future months
        if (newYear > now.getFullYear() || (newYear === now.getFullYear() && newMonth > now.getMonth())) {
            return;
        }
        setSelected({ month: newMonth, year: newYear });
        setPanelYear(newYear);
        if (hasFetched) fetchData(newMonth, newYear);
    };

    const isCurrentMonth = selected.month === new Date().getMonth() && selected.year === new Date().getFullYear();

    return (
        <main ref={mainRef} className="w-full space-y-6 pb-12">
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
                    <span className="text-zinc-200 font-medium">Reporte mensual</span>
                </nav>

                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-zinc-800/80">
                    <div>
                        <h1 className="text-2xl font-semibold text-white tracking-tight">
                            Reporte mensual de caja
                        </h1>
                        <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-normal">
                            Consolidado diario de ingresos por canal de cobro, emisión de comprobantes (boletas y facturas) y recaudación acumulada del mes.
                        </p>
                    </div>

                    {/* Right: Controls */}
                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                        {/* Month Navigation & Picker */}
                        <div className="flex items-center gap-1 bg-zinc-900 border border-zinc-800 rounded-lg p-1">
                            <button
                                type="button"
                                onClick={goToPrevMonth}
                                disabled={isPending}
                                aria-label="Mes anterior"
                                className="p-1.5 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                <Icon icon="solar:alt-arrow-left-linear" className="w-4 h-4" />
                            </button>

                            {/* Picker Trigger */}
                            <div className="relative" ref={containerRef}>
                                <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={() => {
                                        setIsOpen(!isOpen);
                                        setPanelYear(selected.year);
                                    }}
                                    className="flex items-center gap-2 px-3 py-1 bg-zinc-950 hover:bg-zinc-800/80 border border-zinc-800 rounded-md text-left transition-colors cursor-pointer min-w-40 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Icon icon="solar:calendar-linear" className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                    <span className="text-xs font-medium text-white tabular-nums">{formatDisplay()}</span>
                                    <Icon
                                        icon="solar:alt-arrow-down-linear"
                                        className={`w-3.5 h-3.5 text-zinc-400 ml-auto transition-transform ${isOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {/* Popover Panel */}
                                {isOpen && (
                                    <div
                                        data-ui="month-popover"
                                        className="absolute z-50 mt-2 right-0 w-64 bg-zinc-900 border border-zinc-700 rounded-xl p-3.5"
                                    >
                                        {/* Header Navigation */}
                                        <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5 mb-2.5">
                                            <button
                                                type="button"
                                                onClick={() => setPanelYear((prev) => prev - 1)}
                                                aria-label="Año anterior"
                                                className="p-1 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-white transition-colors cursor-pointer"
                                            >
                                                <Icon icon="solar:alt-arrow-left-linear" className="w-4 h-4" />
                                            </button>

                                            <span className="text-xs font-semibold text-white tabular-nums">
                                                {panelYear}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => setPanelYear((prev) => prev + 1)}
                                                disabled={panelYear >= new Date().getFullYear()}
                                                aria-label="Año siguiente"
                                                className="p-1 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                                            >
                                                <Icon icon="solar:alt-arrow-right-linear" className="w-4 h-4" />
                                            </button>
                                        </div>

                                        {/* Month Grid */}
                                        <div className="grid grid-cols-3 gap-1.5">
                                            {MESES.map((mesNombre, index) => {
                                                const isSelected = selected.month === index && selected.year === panelYear;
                                                const isCurrent = new Date().getMonth() === index && new Date().getFullYear() === panelYear;
                                                const now = new Date();
                                                const isFuture = panelYear > now.getFullYear() || (panelYear === now.getFullYear() && index > now.getMonth());

                                                return (
                                                    <button
                                                        key={mesNombre}
                                                        type="button"
                                                        disabled={isFuture}
                                                        onClick={() => handleMonthSelect(index)}
                                                        className={`py-2 text-xs font-medium rounded-lg transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-30 ${isSelected
                                                            ? 'bg-zinc-100 text-zinc-950 font-semibold'
                                                            : isCurrent
                                                                ? 'bg-zinc-800/80 text-zinc-200 border border-zinc-700'
                                                                : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                                                            }`}
                                                    >
                                                        {mesNombre.slice(0, 3)}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={goToNextMonth}
                                disabled={isCurrentMonth || isPending}
                                aria-label="Mes siguiente"
                                className="p-1.5 hover:bg-zinc-800 rounded-md text-zinc-400 hover:text-white transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                <Icon icon="solar:alt-arrow-right-linear" className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Generar Reporte (Primary Control) */}
                        <button
                            type="button"
                            onClick={() => fetchData(selected.month, selected.year)}
                            disabled={isPending}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                        >
                            <Icon
                                icon={isPending ? 'solar:refresh-linear' : 'solar:chart-square-linear'}
                                className={`w-3.5 h-3.5 ${isPending ? 'animate-spin' : ''}`}
                            />
                            <span>{isPending ? 'Consultando…' : 'Generar reporte'}</span>
                        </button>

                        {/* Link to daily report */}
                        <Link
                            href="/dashboard/caja/diario"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700/80 text-xs font-medium transition-colors"
                        >
                            <Icon icon="solar:document-text-linear" className="w-3.5 h-3.5" />
                            <span>Reporte diario</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* Report Content Area */}
            {isPending ? (
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl py-20 px-4 text-center space-y-3">
                    <Icon icon="solar:refresh-linear" className="w-5 h-5 text-zinc-400 animate-spin mx-auto" />
                    <div className="space-y-1">
                        <p className="text-xs font-medium text-zinc-200">
                            Consolidando registros de {MESES[selected.month]} {selected.year}…
                        </p>
                        <p className="text-xs text-zinc-500">
                            Procesando alquileres, ventas, recojos y comprobantes emitidos.
                        </p>
                    </div>
                </div>
            ) : hasFetched ? (
                <TablaMensual
                    datos={datos}
                    mes={selected.month}
                    anio={selected.year}
                    isLoading={false}
                />
            ) : (
                <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl py-16 px-4 text-center space-y-3">
                    <div className="space-y-1 max-w-md mx-auto">
                        <p className="text-sm font-medium text-zinc-200">
                            Período seleccionado: {MESES[selected.month]} {selected.year}
                        </p>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Seleccione el mes y año que desea auditar en el selector superior y presione{' '}
                            <button
                                type="button"
                                onClick={() => fetchData(selected.month, selected.year)}
                                className="text-zinc-200 hover:text-white underline underline-offset-2 font-medium cursor-pointer"
                            >
                                Generar reporte
                            </button>{' '}
                            para cargar el libro mensual consolidado.
                        </p>
                    </div>
                </div>
            )}
        </main>
    );
};

export default CajaMensualView;
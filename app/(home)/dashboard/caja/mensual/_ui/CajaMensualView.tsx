'use client';

import React, { useState, useRef, useEffect, useTransition } from 'react';
import Link from 'next/link';
import { cn } from '@heroui/react';
import {
    ArrowPathIcon,
    CalendarIcon,
    ChartBarSquareIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    DocumentTextIcon,
} from '@heroicons/react/24/outline';
import TablaMensual from './TablaMensual';
import {
    getCajaMensualAction,
    type DatosDiaCaja,
    type ResumenFaltaPagarMensual,
} from '@/server/actions/caja/get-caja-mensual-action';

interface MonthYear {
    month: number; // 0-11
    year: number;
}

const MESES: string[] = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
];

const CajaMensualView = () => {
    const containerRef = useRef<HTMLDivElement>(null);

    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [selected, setSelected] = useState<MonthYear>(() => ({
        month: new Date().getMonth(),
        year: new Date().getFullYear(),
    }));
    const [panelYear, setPanelYear] = useState<number>(() => new Date().getFullYear());
    const [datos, setDatos] = useState<DatosDiaCaja[]>([]);
    const [faltaPagar, setFaltaPagar] = useState<ResumenFaltaPagarMensual | null>(null);
    const [isPending, startTransition] = useTransition();
    const [hasFetched, setHasFetched] = useState(false);

    // Close dropdown when clicking outside or pressing Escape
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') setIsOpen(false);
        }
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    // Fetch data for selected month/year
    const fetchData = (month: number, year: number) => {
        startTransition(async () => {
            const res = await getCajaMensualAction({ month: month + 1, year });
            if (res.ok && res.data) {
                setDatos(res.data);
                setFaltaPagar(res.faltaPagar ?? null);
            } else {
                setDatos([]);
                setFaltaPagar(null);
            }
            setHasFetched(true);
        });
    };

    const handleMonthSelect = (monthIndex: number): void => {
        setSelected({ month: monthIndex, year: panelYear });
        setIsOpen(false);
    };

    const formatDisplay = (): string => `${MESES[selected.month]} ${selected.year}`;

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
        if (
            newYear > now.getFullYear() ||
            (newYear === now.getFullYear() && newMonth > now.getMonth())
        ) {
            return;
        }
        setSelected({ month: newMonth, year: newYear });
        setPanelYear(newYear);
        if (hasFetched) fetchData(newMonth, newYear);
    };

    const currentDate = new Date();
    const isCurrentMonth =
        selected.month === currentDate.getMonth() && selected.year === currentDate.getFullYear();

    return (
        <div className="light-form w-full max-w-7xl mx-auto space-y-6 pb-8 text-zinc-950">
            {/* 1. HEADER & BREADCRUMB */}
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
                    <span className="text-zinc-950 font-medium">Reporte mensual</span>
                </nav>

                <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                    <div className="min-w-0">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Reporte mensual de caja
                        </h1>
                        <p className="mt-1 text-sm text-zinc-600 max-w-2xl">
                            Consolidado diario de ingresos por canal de cobro, emisión de comprobantes (boletas y facturas) y recaudación acumulada del mes.
                        </p>
                    </div>

                    {/* Controls */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {/* Month Navigation & Picker */}
                        <div className="inline-flex h-9 items-center gap-0.5 rounded-md border border-zinc-300 bg-white p-0.5">
                            <button
                                type="button"
                                onClick={goToPrevMonth}
                                disabled={isPending}
                                aria-label="Mes anterior"
                                className="inline-flex size-8 items-center justify-center rounded text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                <ChevronLeftIcon aria-hidden="true" className="size-4" />
                            </button>

                            <div className="relative" ref={containerRef}>
                                <button
                                    type="button"
                                    disabled={isPending}
                                    aria-expanded={isOpen}
                                    aria-haspopup="dialog"
                                    onClick={() => {
                                        setIsOpen(!isOpen);
                                        setPanelYear(selected.year);
                                    }}
                                    className="inline-flex h-8 min-w-40 items-center gap-2 rounded px-2.5 text-left text-xs font-medium text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <CalendarIcon
                                        aria-hidden="true"
                                        className="size-4 text-zinc-500 shrink-0"
                                    />
                                    <span className="tabular-nums">{formatDisplay()}</span>
                                    <ChevronDownIcon
                                        aria-hidden="true"
                                        className={cn(
                                            'size-3.5 text-zinc-500 ml-auto transition-transform duration-150',
                                            isOpen && 'rotate-180'
                                        )}
                                    />
                                </button>

                                {isOpen && (
                                    <div
                                        data-ui="month-popover"
                                        className="absolute z-50 mt-2 right-0 w-64 rounded-lg border border-zinc-200 bg-white p-3.5 shadow-lg" // taste-skill-ignore
                                    >
                                        <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5 mb-2.5">
                                            <button
                                                type="button"
                                                onClick={() => setPanelYear((prev) => prev - 1)}
                                                aria-label="Año anterior"
                                                className="inline-flex size-7 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 transition-colors cursor-pointer"
                                            >
                                                <ChevronLeftIcon aria-hidden="true" className="size-4" />
                                            </button>

                                            <span className="text-xs font-semibold text-zinc-950 tabular-nums">
                                                {panelYear}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => setPanelYear((prev) => prev + 1)}
                                                disabled={panelYear >= currentDate.getFullYear()}
                                                aria-label="Año siguiente"
                                                className="inline-flex size-7 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                                            >
                                                <ChevronRightIcon aria-hidden="true" className="size-4" />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-3 gap-1.5">
                                            {MESES.map((mesNombre, index) => {
                                                const isSelected =
                                                    selected.month === index &&
                                                    selected.year === panelYear;
                                                const isCurrent =
                                                    currentDate.getMonth() === index &&
                                                    currentDate.getFullYear() === panelYear;
                                                const isFuture =
                                                    panelYear > currentDate.getFullYear() ||
                                                    (panelYear === currentDate.getFullYear() &&
                                                        index > currentDate.getMonth());

                                                return (
                                                    <button
                                                        key={mesNombre}
                                                        type="button"
                                                        disabled={isFuture}
                                                        onClick={() => handleMonthSelect(index)}
                                                        className={cn(
                                                            'py-2 text-xs font-medium rounded-md transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-35',
                                                            isSelected
                                                                ? 'bg-zinc-900 text-white font-semibold'
                                                                : isCurrent
                                                                  ? 'bg-zinc-100 text-zinc-950 border border-zinc-300'
                                                                  : 'text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950'
                                                        )}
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
                                className="inline-flex size-8 items-center justify-center rounded text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                            >
                                <ChevronRightIcon aria-hidden="true" className="size-4" />
                            </button>
                        </div>

                        {/* Primary Action: Generar reporte */}
                        <button
                            type="button"
                            onClick={() => fetchData(selected.month, selected.year)}
                            disabled={isPending}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 px-3.5 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-50"
                        >
                            {isPending ? (
                                <ArrowPathIcon
                                    aria-hidden="true"
                                    className="size-4 animate-spin shrink-0"
                                />
                            ) : (
                                <ChartBarSquareIcon
                                    aria-hidden="true"
                                    className="size-4 shrink-0"
                                />
                            )}
                            <span>{isPending ? 'Consultando…' : 'Generar reporte'}</span>
                        </button>

                        {/* Secondary Link: Reporte diario */}
                        <Link
                            href="/dashboard/caja/diario"
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-sm font-medium text-zinc-800 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                        >
                            <DocumentTextIcon
                                aria-hidden="true"
                                className="size-4 text-zinc-600 shrink-0"
                            />
                            <span>Reporte diario</span>
                        </Link>
                    </div>
                </header>
            </div>

            {/* 2. REPORT CONTENT AREA */}
            {isPending ? (
                <section className="rounded-lg border border-zinc-200 bg-white py-20 px-4 text-center space-y-3">
                    <ArrowPathIcon
                        aria-hidden="true"
                        className="size-5 text-zinc-600 animate-spin mx-auto"
                    />
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-zinc-950">
                            Consolidando registros de {MESES[selected.month]} {selected.year}…
                        </p>
                        <p className="text-xs text-zinc-600">
                            Procesando alquileres, ventas, recojos y comprobantes emitidos.
                        </p>
                    </div>
                </section>
            ) : hasFetched ? (
                <TablaMensual
                    datos={datos}
                    faltaPagar={faltaPagar}
                    mes={selected.month}
                    anio={selected.year}
                    isLoading={false}
                />
            ) : (
                <section className="rounded-lg border border-zinc-200 bg-white p-5">
                    <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50/50 py-14 px-4 text-center space-y-2">
                        <p className="text-sm font-semibold text-zinc-950">
                            Período seleccionado: {MESES[selected.month]} {selected.year}
                        </p>
                        <p className="text-xs text-zinc-600 max-w-md mx-auto leading-relaxed">
                            Selecciona el mes y año que deseas auditar en el selector superior y presiona{' '}
                            <button
                                type="button"
                                onClick={() => fetchData(selected.month, selected.year)}
                                className="text-zinc-950 hover:text-zinc-700 underline underline-offset-2 font-medium cursor-pointer"
                            >
                                Generar reporte
                            </button>{' '}
                            para cargar el libro mensual consolidado.
                        </p>
                    </div>
                </section>
            )}
        </div>
    );
};

export default CajaMensualView;

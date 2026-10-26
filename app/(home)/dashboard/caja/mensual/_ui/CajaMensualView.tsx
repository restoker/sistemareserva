'use client';

import React, { useState, useRef, useEffect, useTransition } from 'react';
import Link from 'next/link';
import { Icon } from '@iconify/react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import TablaMensual from './TablaMensual';
import { getCajaMensualAction, type DatosDiaCaja } from '@/server/actions/caja/get-caja-mensual-action';

gsap.registerPlugin(useGSAP);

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

    // GSAP entrance for main container
    // useGSAP(
    //     () => {
    //         if (!mainRef.current) return;
    //         gsap.fromTo(
    //             mainRef.current,
    //             { opacity: 0, y: 15 },
    //             { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }
    //         );
    //     },
    //     { scope: mainRef }
    // );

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
        <main ref={mainRef} className="overflow-x-hidden w-full max-w-[1600px] mx-auto space-y-8 pb-16 py-4">
            {/* Full-screen loader overlay */}
            {isPending && (
                <div className="fixed inset-0 z-100 flex flex-col items-center justify-center bg-zinc-950/70 backdrop-blur-sm">
                    <div className="flex flex-col items-center gap-5 p-8 rounded-3xl bg-zinc-900/80 border border-zinc-700/50 shadow-2xl">
                        <div className="relative w-14 h-14">
                            <div className="absolute inset-0 rounded-full border-[3px] border-zinc-700/40" />
                            <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-lime-400 animate-spin" />
                        </div>
                        <div className="text-center space-y-1">
                            <p className="text-sm font-semibold text-zinc-200">Generando reporte…</p>
                            <p className="text-xs text-zinc-500">{MESES[selected.month]} {selected.year}</p>
                        </div>
                    </div>
                </div>
            )}
            {/* EXECUTIVE HERO HEADER */}
            <div className="relative z-20 rounded-3xl bg-linear-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-zinc-800/80 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
                {/* Radial Glow Overlays – wrapped in its own overflow-hidden layer so glows clip but popover doesn't */}
                <div className="absolute inset-0 overflow-hidden rounded-3xl pointer-events-none">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
                </div>

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    {/* Left: Breadcrumb & Title */}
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
                            <span className="text-lime-400 font-bold">Reporte Mensual</span>

                            <span className="ml-2 inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-lime-500/10 text-lime-400 border border-lime-500/30 text-[11px] font-bold uppercase tracking-wider">
                                <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
                                Consolidado
                            </span>
                        </div>

                        <div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight leading-tight">
                                Reporte Mensual de Caja
                            </h1>
                            <p className="text-xs sm:text-sm text-zinc-400 mt-1.5 leading-relaxed max-w-3xl">
                                Consolidado diario de ingresos por método de pago, comprobantes de pago y canales de cobro para el mes seleccionado.
                            </p>
                        </div>
                    </div>

                    {/* Right: Controls */}
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Month Navigation Arrows */}
                        <div className="flex items-center gap-1 bg-zinc-950/80 border border-zinc-700/60 rounded-2xl p-1">
                            <button
                                type="button"
                                onClick={goToPrevMonth}
                                disabled={isPending}
                                className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                <Icon icon="solar:alt-arrow-left-bold" className="w-4 h-4" />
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
                                    className="flex items-center gap-2 px-4 py-2 bg-zinc-900/80 hover:bg-zinc-800 border border-zinc-700/40 rounded-xl text-left transition-all cursor-pointer min-w-[180px] disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Icon icon="solar:calendar-date-bold-duotone" className="w-4 h-4 text-lime-400 shrink-0" />
                                    <span className="text-sm font-bold text-white">{formatDisplay()}</span>
                                    <Icon
                                        icon="solar:alt-arrow-down-bold"
                                        className={`w-3.5 h-3.5 text-zinc-400 ml-auto transition-transform ${isOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {/* Popover Panel */}
                                {isOpen && (
                                    <div className="absolute z-50 mt-2 right-0 w-72 bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl p-4 animate-in fade-in duration-100">
                                        {/* Header Navigation */}
                                        <div className="flex items-center justify-between border-b border-zinc-800 pb-3 mb-3">
                                            <button
                                                type="button"
                                                onClick={() => setPanelYear((prev) => prev - 1)}
                                                className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 transition cursor-pointer"
                                            >
                                                <Icon icon="solar:alt-arrow-left-bold" className="w-4 h-4" />
                                            </button>

                                            <span className="text-base font-bold text-white tracking-wide">
                                                {panelYear}
                                            </span>

                                            <button
                                                type="button"
                                                onClick={() => setPanelYear((prev) => prev + 1)}
                                                className="p-1.5 hover:bg-zinc-800 rounded-lg text-zinc-400 transition cursor-pointer"
                                            >
                                                <Icon icon="solar:alt-arrow-right-bold" className="w-4 h-4" />
                                            </button>
                                        </div>

                                        {/* Month Grid */}
                                        <div className="grid grid-cols-3 gap-2">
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
                                                        className={`py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-30 ${isSelected
                                                            ? 'bg-lime-400 text-zinc-950 font-extrabold shadow-md shadow-lime-400/20'
                                                            : isCurrent
                                                                ? 'bg-lime-500/10 text-lime-400 hover:bg-lime-500/20 border border-lime-500/30'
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
                                className="p-2 hover:bg-zinc-800 rounded-xl text-zinc-400 hover:text-white transition-all cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                            >
                                <Icon icon="solar:alt-arrow-right-bold" className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Generar Reporte */}
                        <button
                            type="button"
                            onClick={() => fetchData(selected.month, selected.year)}
                            disabled={isPending}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-lime-400 hover:bg-lime-300 text-zinc-950 text-xs font-extrabold shadow-lg shadow-lime-400/20 transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                        >
                            <Icon icon={isPending ? 'solar:refresh-linear' : 'solar:chart-2-bold-duotone'} className={`w-4 h-4 ${isPending ? 'animate-spin' : ''}`} />
                            <span>{isPending ? 'Generando...' : 'Generar Reporte'}</span>
                        </button>

                        {/* Link to daily */}
                        <Link
                            href="/dashboard/caja/diario"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zinc-800/80 hover:bg-zinc-700 text-zinc-200 hover:text-white border border-zinc-700/60 text-xs font-bold transition-all active:scale-95"
                        >
                            <Icon icon="solar:document-text-bold" className="w-4 h-4" />
                            <span>Reporte Diario</span>
                        </Link>
                    </div>
                </div>
            </div>

            {/* TABLE SECTION – only shown after user clicks "Generar Reporte" */}
            {isPending ? (
                <div className="flex flex-col items-center justify-center py-32 text-center space-y-5">
                    <div className="relative w-14 h-14">
                        <div className="absolute inset-0 rounded-full border-[3px] border-zinc-700/40" />
                        <div className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-lime-400 animate-spin" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-zinc-300">Generando reporte…</p>
                        <p className="text-xs text-zinc-500">{MESES[selected.month]} {selected.year}</p>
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
                <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
                    <div className="w-16 h-16 rounded-2xl bg-zinc-800/60 border border-zinc-700/40 flex items-center justify-center">
                        <Icon icon="solar:chart-2-bold-duotone" className="w-8 h-8 text-zinc-500" />
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-semibold text-zinc-300">Seleccione un período</p>
                        <p className="text-xs text-zinc-500 max-w-xs">Elija el mes y año deseado, luego presione <span className="text-lime-400 font-bold">Generar Reporte</span> para ver el consolidado.</p>
                    </div>
                </div>
            )}
        </main>
    );
};

export default CajaMensualView;

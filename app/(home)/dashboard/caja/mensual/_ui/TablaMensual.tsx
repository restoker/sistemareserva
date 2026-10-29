'use client';

import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import formatPrice from '@/lib/format-price';
import type { DatosDiaCaja } from '@/server/actions/caja/get-caja-mensual-action';

interface TablaMensualProps {
    datos: DatosDiaCaja[];
    mes: number; // 0-11
    anio: number;
    isLoading: boolean;
}

const MESES = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const DIAS_SEMANA = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const ORDEN_DIAS_SEMANA = [
    { index: 1, label: 'Lunes', short: 'Lun' },
    { index: 2, label: 'Martes', short: 'Mar' },
    { index: 3, label: 'Miércoles', short: 'Mié' },
    { index: 4, label: 'Jueves', short: 'Jue' },
    { index: 5, label: 'Viernes', short: 'Vie' },
    { index: 6, label: 'Sábado', short: 'Sáb' },
    { index: 0, label: 'Domingo', short: 'Dom' },
];

function getNiceScale(maxValue: number) {
    if (maxValue <= 0) return { max: 400, ticks: [0, 100, 200, 300, 400] };
    const roughStep = maxValue / 4;
    const mag = Math.pow(10, Math.floor(Math.log10(roughStep)));
    const residual = roughStep / mag;
    let step: number;
    if (residual > 5) step = 10 * mag;
    else if (residual > 2.5) step = 5 * mag;
    else if (residual > 2) step = 2.5 * mag;
    else if (residual > 1) step = 2 * mag;
    else step = mag;
    const niceMax = step * 4;
    return {
        max: niceMax,
        ticks: [0, step, step * 2, step * 3, niceMax],
    };
}

const TablaMensual: React.FC<TablaMensualProps> = ({ datos, mes, anio, isLoading }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [filtroDias, setFiltroDias] = useState<'todos' | 'activos'>('todos');
    const [activeModal, setActiveModal] = useState<'none' | 'breakdown' | 'charts'>('none');
    const [chartSeries, setChartSeries] = useState<'total' | 'canales' | 'facturado'>('total');
    const [hoveredDay, setHoveredDay] = useState<number | null>(null);

    // Close modals with Escape key
    useEffect(() => {
        if (activeModal === 'none') return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setActiveModal('none');
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeModal]);

    // Compute totals and channel percentages
    const totales = useMemo(() => {
        const acc = datos.reduce(
            (sum, d) => ({
                tarjeta: sum.tarjeta + d.tarjeta,
                yapePlin: sum.yapePlin + d.yapePlin,
                efectivoConComprobante: sum.efectivoConComprobante + d.efectivoConComprobante,
                sumaBolFact: sum.sumaBolFact + d.sumaBolFact,
                bcp: sum.bcp + d.bcp,
                efectivoSinComprobante: sum.efectivoSinComprobante + d.efectivoSinComprobante,
                totalDia: sum.totalDia + d.totalDia,
            }),
            {
                tarjeta: 0,
                yapePlin: 0,
                efectivoConComprobante: 0,
                sumaBolFact: 0,
                bcp: 0,
                efectivoSinComprobante: 0,
                totalDia: 0,
            }
        );

        const efectivoTotal = acc.efectivoConComprobante + acc.efectivoSinComprobante;
        const pagosDigitales = acc.tarjeta + acc.yapePlin + acc.bcp;
        const base = acc.totalDia || 1;

        return {
            ...acc,
            efectivoTotal,
            pagosDigitales,
            pctEfectivo: Math.round((efectivoTotal / base) * 100),
            pctDigital: Math.round((pagosDigitales / base) * 100),
            pctTarjeta: Math.round((acc.tarjeta / base) * 100),
            pctYapePlin: Math.round((acc.yapePlin / base) * 100),
            pctBcp: Math.round((acc.bcp / base) * 100),
            pctEfectivoConComp: Math.round((acc.efectivoConComprobante / base) * 100),
            pctEfectivoSinComp: Math.round((acc.efectivoSinComprobante / base) * 100),
            pctFacturado: Math.round((acc.sumaBolFact / base) * 100),
        };
    }, [datos]);

    // Day name helper
    const getDiaSemana = (dia: number): string => {
        const date = new Date(anio, mes, dia);
        return DIAS_SEMANA[date.getDay()];
    };

    // Is weekend?
    const isWeekend = (dia: number): boolean => {
        const date = new Date(anio, mes, dia);
        const day = date.getDay();
        return day === 0 || day === 6;
    };

    // Is today?
    const isToday = (dia: number): boolean => {
        const now = new Date();
        return now.getFullYear() === anio && now.getMonth() === mes && now.getDate() === dia;
    };

    // Best day by total
    const bestDay = useMemo(() => {
        if (datos.length === 0) return null;
        return datos.reduce((best, d) => (d.totalDia > best.totalDia ? d : best), datos[0]);
    }, [datos]);

    // Days with income
    const diasConIngreso = useMemo(() => datos.filter((d) => d.totalDia > 0).length, [datos]);

    // Average per active day
    const promedioActivo = useMemo(() => {
        if (diasConIngreso === 0) return 0;
        return totales.totalDia / diasConIngreso;
    }, [totales.totalDia, diasConIngreso]);

    // Filtered rows for the table
    const diasMostrados = useMemo(() => {
        if (filtroDias === 'activos') {
            return datos.filter((d) => d.totalDia > 0);
        }
        return datos;
    }, [datos, filtroDias]);

    // Statistical aggregations for Charts Modal
    const statsData = useMemo(() => {
        // 1. Weekly aggregation
        const weeks = [
            { label: 'Semana 1 (Días 1-7)', range: [1, 7], total: 0, efectivo: 0, digital: 0 },
            { label: 'Semana 2 (Días 8-14)', range: [8, 14], total: 0, efectivo: 0, digital: 0 },
            { label: 'Semana 3 (Días 15-21)', range: [15, 21], total: 0, efectivo: 0, digital: 0 },
            { label: 'Semana 4 (Días 22-28)', range: [22, 28], total: 0, efectivo: 0, digital: 0 },
            { label: `Semana 5 (Días 29-${datos.length || 31})`, range: [29, 31], total: 0, efectivo: 0, digital: 0 },
        ].filter((w) => w.range[0] <= datos.length);

        // 2. Weekday aggregation
        const byWeekday = new Map<number, { total: number; count: number; activeDays: number }>();
        for (let i = 0; i < 7; i++) {
            byWeekday.set(i, { total: 0, count: 0, activeDays: 0 });
        }

        datos.forEach((d) => {
            const ef = d.efectivoConComprobante + d.efectivoSinComprobante;
            const dig = d.tarjeta + d.yapePlin + d.bcp;
            const weekIdx = Math.min(Math.floor((d.dia - 1) / 7), weeks.length - 1);
            if (weeks[weekIdx]) {
                weeks[weekIdx].total += d.totalDia;
                weeks[weekIdx].efectivo += ef;
                weeks[weekIdx].digital += dig;
            }

            const dow = new Date(anio, mes, d.dia).getDay();
            const entry = byWeekday.get(dow);
            if (entry) {
                entry.total += d.totalDia;
                entry.count += 1;
                if (d.totalDia > 0) entry.activeDays += 1;
            }
        });

        const maxWeekTotal = Math.max(...weeks.map((w) => w.total), 1);
        const weekdayList = ORDEN_DIAS_SEMANA.map((wd) => {
            const info = byWeekday.get(wd.index) || { total: 0, count: 0, activeDays: 0 };
            return {
                ...wd,
                total: info.total,
                count: info.count,
                activeDays: info.activeDays,
                promedio: info.activeDays > 0 ? info.total / info.activeDays : 0,
            };
        });
        const maxWeekdayTotal = Math.max(...weekdayList.map((w) => w.total), 1);

        const maxDailyVal = Math.max(
            ...datos.map((d) => (chartSeries === 'facturado' ? d.sumaBolFact : d.totalDia)),
            0
        );
        const dailyScale = getNiceScale(maxDailyVal);

        return {
            weeks,
            maxWeekTotal,
            weekdayList,
            maxWeekdayTotal,
            dailyScale,
        };
    }, [datos, anio, mes, chartSeries]);

    const activeDayObj = useMemo(() => {
        if (hoveredDay !== null) {
            return datos.find((d) => d.dia === hoveredDay) || null;
        }
        return bestDay;
    }, [hoveredDay, datos, bestDay]);

    if (isLoading) {
        return (
            <div ref={containerRef} className="bg-zinc-900 border border-zinc-800 rounded-xl py-20 px-4 text-center space-y-2">
                <p className="text-xs font-medium text-zinc-300">Cargando datos del mes…</p>
                <p className="text-xs text-zinc-500">Consolidando ingresos de {MESES[mes]} {anio}</p>
            </div>
        );
    }

    if (datos.length === 0) {
        return (
            <div ref={containerRef} className="bg-zinc-900 border border-zinc-800 rounded-xl py-20 px-4 text-center space-y-2">
                <p className="text-sm font-medium text-zinc-300">Sin datos disponibles</p>
                <p className="text-xs text-zinc-500">
                    No se encontraron registros para {MESES[mes]} {anio}.
                </p>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="space-y-6">
            {/* 1. EXECUTIVE MONTHLY LEDGER STRIP */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
                {/* Total Mensual (Lead Figure) */}
                <div className="p-4 sm:p-5 space-y-1">
                    <span className="text-xs font-medium text-zinc-400 block">
                        Recaudación total ({MESES[mes]})
                    </span>
                    <div className="text-2xl sm:text-3xl font-semibold text-white tracking-tight tabular-nums">
                        {formatPrice(totales.totalDia)}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                        {diasConIngreso} de {datos.length} días con movimientos
                    </p>
                </div>

                {/* Suma Boleta + Factura */}
                <div className="p-4 sm:p-5 space-y-1">
                    <span className="text-xs font-medium text-zinc-400 block">
                        Total con Boleta / Factura
                    </span>
                    <div className="text-xl sm:text-2xl font-semibold text-emerald-400 tracking-tight tabular-nums">
                        {formatPrice(totales.sumaBolFact)}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                        {totales.pctFacturado}% del ingreso mensual documentado
                    </p>
                </div>

                {/* Recaudación Digital & BCP */}
                <div className="p-4 sm:p-5 space-y-1">
                    <span className="text-xs font-medium text-zinc-400 block">
                        Recaudación digital &amp; bancos
                    </span>
                    <div className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums">
                        {formatPrice(totales.pagosDigitales)}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                        Tarjeta, Yape/Plin y BCP ({totales.pctDigital}% flujo)
                    </p>
                </div>

                {/* Efectivo Total */}
                <div className="p-4 sm:p-5 space-y-1">
                    <span className="text-xs font-medium text-amber-400/90 block">
                        Efectivo físico recaudado
                    </span>
                    <div className="text-xl sm:text-2xl font-semibold text-amber-300 tracking-tight tabular-nums">
                        {formatPrice(totales.efectivoTotal)}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                        Con y sin comprobante ({totales.pctEfectivo}% flujo)
                    </p>
                </div>

                {/* Promedio Diario Activo */}
                <div className="p-4 sm:p-5 space-y-1 sm:col-span-2 lg:col-span-1">
                    <span className="text-xs font-medium text-zinc-400 block">
                        Promedio por día activo
                    </span>
                    <div className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums">
                        {formatPrice(promedioActivo)}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                        {bestDay && bestDay.totalDia > 0
                            ? `Pico: Día ${bestDay.dia} (${formatPrice(bestDay.totalDia)})`
                            : 'Sin pico registrado'}
                    </p>
                </div>
            </div>

            {/* 2. CONSOLIDATED DAILY TABLE WITH MODAL TRIGGERS */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                {/* Table Header / Action & Filter Bar */}
                <div className="p-4 sm:px-5 sm:py-3.5 border-b border-zinc-800 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm font-semibold text-white tracking-tight">
                            Libro diario consolidado ({MESES[mes]} {anio})
                        </h2>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            Desglose cronológico por día, canal de cobro y facturación documentada
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Trigger Button 1: Analytical Breakdown Modal */}
                        <button
                            type="button"
                            onClick={() => setActiveModal('breakdown')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-700/80 text-xs font-medium transition-colors cursor-pointer"
                        >
                            <Icon icon="solar:pie-chart-2-linear" className="w-3.5 h-3.5 text-amber-400" />
                            <span>Desglose analítico</span>
                        </button>

                        {/* Trigger Button 2: Statistical Charts Modal */}
                        <button
                            type="button"
                            onClick={() => setActiveModal('charts')}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-zinc-200 hover:text-white border border-zinc-700/80 text-xs font-medium transition-colors cursor-pointer"
                        >
                            <Icon icon="solar:chart-2-linear" className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Gráficos estadísticos</span>
                        </button>

                        {/* Day Filter Segmented Control */}
                        <div className="flex items-center gap-1 bg-zinc-950 p-1 border border-zinc-800 rounded-lg">
                            <button
                                type="button"
                                onClick={() => setFiltroDias('todos')}
                                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                                    filtroDias === 'todos'
                                        ? 'bg-zinc-200 text-zinc-950'
                                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                                }`}
                            >
                                Todos ({datos.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setFiltroDias('activos')}
                                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                                    filtroDias === 'activos'
                                        ? 'bg-zinc-200 text-zinc-950'
                                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                                }`}
                            >
                                Con ingresos ({diasConIngreso})
                            </button>
                        </div>
                    </div>
                </div>

                {diasMostrados.length === 0 ? (
                    <div className="py-12 px-4 text-center space-y-1">
                        <p className="text-xs font-medium text-zinc-300">
                            No hay días con ingresos registrados en {MESES[mes]} {anio}
                        </p>
                        <p className="text-xs text-zinc-500">
                            Cambie el filtro a &ldquo;Todos&rdquo; para ver el calendario completo del mes.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse min-w-[920px]">
                            <thead>
                                <tr className="border-b border-zinc-800 bg-zinc-950 text-zinc-400 font-medium">
                                    <th className="py-2.5 px-3.5 sticky left-0 bg-zinc-950 z-10">
                                        Día
                                    </th>
                                    <th className="py-2.5 px-3 text-right">
                                        Tarjeta / POS
                                    </th>
                                    <th className="py-2.5 px-3 text-right">
                                        Yape / Plin
                                    </th>
                                    <th className="py-2.5 px-3 text-right">
                                        Efectivo c/ comp.
                                    </th>
                                    <th className="py-2.5 px-3 text-right text-emerald-400/90">
                                        Suma Bol + Fact
                                    </th>
                                    <th className="py-2.5 px-3 text-right">
                                        Depósito BCP
                                    </th>
                                    <th className="py-2.5 px-3 text-right">
                                        Efectivo s/ comp.
                                    </th>
                                    <th className="py-2.5 px-3.5 text-right text-zinc-200">
                                        Total día
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/60">
                                {diasMostrados.map((dia) => {
                                    const weekend = isWeekend(dia.dia);
                                    const today = isToday(dia.dia);
                                    const isBest = bestDay?.dia === dia.dia && dia.totalDia > 0;
                                    const hasData = dia.totalDia > 0;

                                    return (
                                        <tr
                                            key={dia.dia}
                                            className={`transition-colors ${
                                                today
                                                    ? 'bg-emerald-950/20 hover:bg-emerald-950/30 border-l-2 border-l-emerald-400'
                                                    : weekend
                                                        ? 'bg-zinc-950/30 hover:bg-zinc-800/40'
                                                        : 'hover:bg-zinc-800/40'
                                            } ${!hasData ? 'opacity-45' : ''}`}
                                        >
                                            {/* Día */}
                                            <td className="py-2.5 px-3.5 sticky left-0 bg-zinc-900 z-10 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`inline-flex items-center justify-center w-7 h-7 rounded-md text-xs font-semibold tabular-nums ${
                                                            today
                                                                ? 'bg-emerald-400 text-zinc-950'
                                                                : weekend
                                                                    ? 'bg-zinc-800 text-zinc-400 border border-zinc-700/60'
                                                                    : 'bg-zinc-800/60 text-zinc-200 border border-zinc-800'
                                                        }`}
                                                    >
                                                        {dia.dia}
                                                    </span>
                                                    <span
                                                        className={`text-xs font-medium ${
                                                            today ? 'text-emerald-400' : weekend ? 'text-zinc-500' : 'text-zinc-400'
                                                        }`}
                                                    >
                                                        {getDiaSemana(dia.dia)}
                                                    </span>
                                                    {today && (
                                                        <span className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/50">
                                                            Hoy
                                                        </span>
                                                    )}
                                                    {isBest && !today && (
                                                        <span className="px-1.5 py-0.5 rounded text-[11px] font-medium bg-amber-950/60 text-amber-300 border border-amber-800/50">
                                                            Pico
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Tarjeta */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span className={dia.tarjeta > 0 ? 'text-zinc-200 font-medium' : 'text-zinc-600'}>
                                                    {dia.tarjeta > 0 ? formatPrice(dia.tarjeta) : '-'}
                                                </span>
                                            </td>

                                            {/* Yape / Plin */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span className={dia.yapePlin > 0 ? 'text-zinc-200 font-medium' : 'text-zinc-600'}>
                                                    {dia.yapePlin > 0 ? formatPrice(dia.yapePlin) : '-'}
                                                </span>
                                            </td>

                                            {/* Efectivo con Boleta/Factura */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span className={dia.efectivoConComprobante > 0 ? 'text-zinc-200 font-medium' : 'text-zinc-600'}>
                                                    {dia.efectivoConComprobante > 0 ? formatPrice(dia.efectivoConComprobante) : '-'}
                                                </span>
                                            </td>

                                            {/* Suma Boleta + Factura */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span className={dia.sumaBolFact > 0 ? 'text-emerald-400 font-semibold' : 'text-zinc-600'}>
                                                    {dia.sumaBolFact > 0 ? formatPrice(dia.sumaBolFact) : '-'}
                                                </span>
                                            </td>

                                            {/* BCP */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span className={dia.bcp > 0 ? 'text-zinc-200 font-medium' : 'text-zinc-600'}>
                                                    {dia.bcp > 0 ? formatPrice(dia.bcp) : '-'}
                                                </span>
                                            </td>

                                            {/* Efectivo sin Comprobante */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span className={dia.efectivoSinComprobante > 0 ? 'text-amber-300/90 font-medium' : 'text-zinc-600'}>
                                                    {dia.efectivoSinComprobante > 0 ? formatPrice(dia.efectivoSinComprobante) : '-'}
                                                </span>
                                            </td>

                                            {/* Total Día */}
                                            <td className="py-2.5 px-3.5 text-right tabular-nums whitespace-nowrap">
                                                <span
                                                    className={`text-xs font-semibold ${
                                                        dia.totalDia > 0
                                                            ? isBest
                                                                ? 'text-amber-300'
                                                                : 'text-white'
                                                            : 'text-zinc-600'
                                                    }`}
                                                >
                                                    {dia.totalDia > 0 ? formatPrice(dia.totalDia) : '-'}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>

                            {/* TOTALS ROW */}
                            <tfoot>
                                <tr className="border-t border-zinc-700 bg-zinc-950 font-semibold text-xs">
                                    <td className="py-3.5 px-3.5 sticky left-0 bg-zinc-950 z-10 text-zinc-200">
                                        Totales del mes
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-zinc-200 whitespace-nowrap">
                                        {formatPrice(totales.tarjeta)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-zinc-200 whitespace-nowrap">
                                        {formatPrice(totales.yapePlin)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-zinc-200 whitespace-nowrap">
                                        {formatPrice(totales.efectivoConComprobante)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-emerald-400 whitespace-nowrap">
                                        {formatPrice(totales.sumaBolFact)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-zinc-200 whitespace-nowrap">
                                        {formatPrice(totales.bcp)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-amber-300 whitespace-nowrap">
                                        {formatPrice(totales.efectivoSinComprobante)}
                                    </td>
                                    <td className="py-3.5 px-3.5 text-right tabular-nums text-sm font-semibold text-white whitespace-nowrap">
                                        {formatPrice(totales.totalDia)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                )}
            </div>

            {/* MODAL 1: TWO-COLUMN ANALYTICAL BREAKDOWN */}
            {activeModal === 'breakdown' && (
                <div
                    data-ui="breakdown-modal"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-3 sm:p-6 overflow-y-auto"
                    onClick={() => setActiveModal('none')}
                >
                    <div
                        className="w-full max-w-5xl bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden my-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="px-5 py-4 border-b border-zinc-800 flex items-center justify-between gap-4 bg-zinc-950">
                            <div>
                                <h2 className="text-base font-semibold text-white tracking-tight">
                                    Desglose analítico mensual · {MESES[mes]} {anio}
                                </h2>
                                <p className="text-xs text-zinc-400 mt-0.5">
                                    Participación por canal de cobro, conciliación de comprobantes y ritmo operativo del mes
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveModal('none')}
                                aria-label="Cerrar desglose analítico"
                                className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 transition-colors cursor-pointer"
                            >
                                <Icon icon="solar:close-circle-linear" className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Body: Two-Column Analytical Breakdown */}
                        <div className="p-4 sm:p-6 max-h-[82svh] overflow-y-auto">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {/* Column 1: Desglose por Método de Pago */}
                                <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
                                    <div className="space-y-4">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-zinc-800 gap-2">
                                            <div className="space-y-0.5">
                                                <h3 className="text-sm font-semibold text-white tracking-tight">
                                                    Distribución mensual por canal de cobro
                                                </h3>
                                                <p className="text-xs text-zinc-400">
                                                    Participación acumulada de efectivo frente a medios bancarios
                                                </p>
                                            </div>
                                            <span className="text-xs font-medium text-zinc-300 bg-zinc-800 px-2.5 py-1 rounded-md tabular-nums self-start sm:self-auto">
                                                Total {formatPrice(totales.totalDia)}
                                            </span>
                                        </div>

                                        {/* Proportional Segmented Bar */}
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center justify-between text-xs text-zinc-400 gap-1">
                                                <span className="flex items-center gap-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                                                    Efectivo total: <strong className="text-zinc-200 tabular-nums">{totales.pctEfectivo}%</strong>
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                                    Digital &amp; BCP: <strong className="text-zinc-200 tabular-nums">{totales.pctDigital}%</strong>
                                                </span>
                                            </div>
                                            <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden flex">
                                                <div
                                                    style={{ width: `${Math.max(totales.pctEfectivo, totales.totalDia ? 2 : 0)}%` }}
                                                    className="h-full bg-amber-400 transition-[width] duration-300"
                                                />
                                                <div
                                                    style={{ width: `${Math.max(totales.pctDigital, totales.totalDia ? 2 : 0)}%` }}
                                                    className="h-full bg-emerald-400 transition-[width] duration-300"
                                                />
                                            </div>
                                        </div>

                                        {/* Channel Rows with Proportional Fills */}
                                        <div className="space-y-2">
                                            {/* Efectivo sin comprobante */}
                                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/70 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                                <div
                                                    className="absolute left-0 top-0 bottom-0 bg-amber-400/5 pointer-events-none transition-[width] duration-300"
                                                    style={{ width: `${totales.pctEfectivoSinComp}%` }}
                                                />
                                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                                    <span className="w-2 h-2 rounded-full shrink-0 bg-amber-400" />
                                                    <div className="min-w-0">
                                                        <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                                            Efectivo sin comprobante
                                                        </span>
                                                        <span className="text-[11px] text-zinc-500 block">
                                                            Cobro directo en recepción
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="relative z-10 text-right shrink-0">
                                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-amber-300 block">
                                                        {formatPrice(totales.efectivoSinComprobante)}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                                        {totales.pctEfectivoSinComp}% del mes
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Efectivo con Boleta/Factura */}
                                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/70 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                                <div
                                                    className="absolute left-0 top-0 bottom-0 bg-amber-400/5 pointer-events-none transition-[width] duration-300"
                                                    style={{ width: `${totales.pctEfectivoConComp}%` }}
                                                />
                                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                                    <span className="w-2 h-2 rounded-full shrink-0 bg-amber-400/70" />
                                                    <div className="min-w-0">
                                                        <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                                            Efectivo con Boleta / Factura
                                                        </span>
                                                        <span className="text-[11px] text-zinc-500 block">
                                                            Efectivo documentado con comprobante
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="relative z-10 text-right shrink-0">
                                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-zinc-100 block">
                                                        {formatPrice(totales.efectivoConComprobante)}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                                        {totales.pctEfectivoConComp}% del mes
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Yape / Plin */}
                                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/70 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                                <div
                                                    className="absolute left-0 top-0 bottom-0 bg-zinc-700/20 pointer-events-none transition-[width] duration-300"
                                                    style={{ width: `${totales.pctYapePlin}%` }}
                                                />
                                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                                    <span className="w-2 h-2 rounded-full shrink-0 bg-zinc-400" />
                                                    <div className="min-w-0">
                                                        <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                                            Billeteras Yape / Plin
                                                        </span>
                                                        <span className="text-[11px] text-zinc-500 block">
                                                            Transferencias móviles inmediatas
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="relative z-10 text-right shrink-0">
                                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-zinc-100 block">
                                                        {formatPrice(totales.yapePlin)}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                                        {totales.pctYapePlin}% del mes
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Tarjeta / POS */}
                                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/70 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                                <div
                                                    className="absolute left-0 top-0 bottom-0 bg-zinc-700/20 pointer-events-none transition-[width] duration-300"
                                                    style={{ width: `${totales.pctTarjeta}%` }}
                                                />
                                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                                    <span className="w-2 h-2 rounded-full shrink-0 bg-zinc-400" />
                                                    <div className="min-w-0">
                                                        <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                                            Tarjeta bancaria / POS
                                                        </span>
                                                        <span className="text-[11px] text-zinc-500 block">
                                                            Terminal punto de venta
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="relative z-10 text-right shrink-0">
                                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-zinc-100 block">
                                                        {formatPrice(totales.tarjeta)}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                                        {totales.pctTarjeta}% del mes
                                                    </span>
                                                </div>
                                            </div>

                                            {/* BCP / Depósito */}
                                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/70 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                                <div
                                                    className="absolute left-0 top-0 bottom-0 bg-emerald-500/10 pointer-events-none transition-[width] duration-300"
                                                    style={{ width: `${totales.pctBcp}%` }}
                                                />
                                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                                    <span className="w-2 h-2 rounded-full shrink-0 bg-emerald-400" />
                                                    <div className="min-w-0">
                                                        <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                                            Depósito BCP / Transferencia
                                                        </span>
                                                        <span className="text-[11px] text-zinc-500 block">
                                                            Abono bancario con comprobante
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="relative z-10 text-right shrink-0">
                                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-emerald-300 block">
                                                        {formatPrice(totales.bcp)}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                                        {totales.pctBcp}% del mes
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-zinc-800 flex justify-between text-xs text-zinc-500">
                                        <span>Suma canales digitales y bancarios:</span>
                                        <span className="font-semibold text-zinc-300 tabular-nums">{formatPrice(totales.pagosDigitales)}</span>
                                    </div>
                                </div>

                                {/* Column 2: Conciliación Tributaria (Comprobantes) & Desempeño */}
                                <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
                                    <div className="space-y-4">
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-zinc-800 gap-2">
                                            <div className="space-y-0.5">
                                                <h3 className="text-sm font-semibold text-white tracking-tight">
                                                    Conciliación de comprobantes y ritmo mensual
                                                </h3>
                                                <p className="text-xs text-zinc-400">
                                                    Relación entre facturación documentada (Boleta + Factura) y cobros directos
                                                </p>
                                            </div>
                                            <span className="text-xs font-medium text-zinc-300 bg-zinc-800 px-2.5 py-1 rounded-md tabular-nums self-start sm:self-auto">
                                                {MESES[mes]} {anio}
                                            </span>
                                        </div>

                                        {/* Proportional Bar: Facturado vs Sin Comprobante */}
                                        <div className="space-y-1.5">
                                            <div className="flex flex-wrap items-center justify-between text-xs text-zinc-400 gap-1">
                                                <span className="flex items-center gap-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                                    Boleta + Factura: <strong className="text-zinc-200 tabular-nums">{totales.pctFacturado}%</strong>
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                                                    Sin comprobante: <strong className="text-zinc-200 tabular-nums">{totales.pctEfectivoSinComp}%</strong>
                                                </span>
                                            </div>
                                            <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden flex">
                                                <div
                                                    style={{ width: `${Math.max(totales.pctFacturado, totales.totalDia ? 2 : 0)}%` }}
                                                    className="h-full bg-emerald-400 transition-[width] duration-300"
                                                />
                                                <div
                                                    style={{ width: `${Math.max(totales.pctEfectivoSinComp, totales.totalDia ? 2 : 0)}%` }}
                                                    className="h-full bg-amber-400 transition-[width] duration-300"
                                                />
                                            </div>
                                        </div>

                                        {/* Breakdown Rows */}
                                        <div className="space-y-2">
                                            {/* Suma Boleta + Factura */}
                                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/70 flex items-center justify-between gap-3">
                                                <div
                                                    className="absolute left-0 top-0 bottom-0 bg-emerald-500/10 pointer-events-none transition-[width] duration-300"
                                                    style={{ width: `${totales.pctFacturado}%` }}
                                                />
                                                <div className="relative z-10 min-w-0 space-y-0.5">
                                                    <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                                        Total documentado (Boleta + Factura)
                                                    </span>
                                                    <span className="text-[11px] text-zinc-500 block">
                                                        Incluye tarjeta, Yape/Plin, BCP y efectivo con comprobante
                                                    </span>
                                                </div>
                                                <div className="relative z-10 text-right shrink-0">
                                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-emerald-400 block">
                                                        {formatPrice(totales.sumaBolFact)}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                                        {totales.pctFacturado}% del total
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Efectivo sin comprobante */}
                                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/70 flex items-center justify-between gap-3">
                                                <div
                                                    className="absolute left-0 top-0 bottom-0 bg-amber-400/5 pointer-events-none transition-[width] duration-300"
                                                    style={{ width: `${totales.pctEfectivoSinComp}%` }}
                                                />
                                                <div className="relative z-10 min-w-0 space-y-0.5">
                                                    <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                                        Efectivo sin comprobante emitido
                                                    </span>
                                                    <span className="text-[11px] text-zinc-500 block">
                                                        Recaudación en efectivo libre de boleta o factura
                                                    </span>
                                                </div>
                                                <div className="relative z-10 text-right shrink-0">
                                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-amber-300 block">
                                                        {formatPrice(totales.efectivoSinComprobante)}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                                        {totales.pctEfectivoSinComp}% del total
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Mejor día del mes */}
                                            <div className="p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/70 flex items-center justify-between gap-3">
                                                <div className="min-w-0 space-y-0.5">
                                                    <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                                        Jornada de mayor recaudación
                                                    </span>
                                                    <span className="text-[11px] text-zinc-500 block">
                                                        {bestDay && bestDay.totalDia > 0
                                                            ? `${getDiaSemana(bestDay.dia)} ${bestDay.dia} de ${MESES[mes]} ${anio}`
                                                            : 'Sin movimientos en el período'}
                                                    </span>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-zinc-100 block">
                                                        {bestDay && bestDay.totalDia > 0 ? formatPrice(bestDay.totalDia) : '-'}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 block">
                                                        Pico mensual
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Promedio general vs activo */}
                                            <div className="p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/70 flex items-center justify-between gap-3">
                                                <div className="min-w-0 space-y-0.5">
                                                    <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                                        Promedio diario calendario ({datos.length} días)
                                                    </span>
                                                    <span className="text-[11px] text-zinc-500 block">
                                                        {diasConIngreso} días activos · {datos.length - diasConIngreso} días sin cobros
                                                    </span>
                                                </div>
                                                <div className="text-right shrink-0">
                                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-zinc-100 block">
                                                        {formatPrice(totales.totalDia / (datos.length || 1))}
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500 block">
                                                        Media mensual
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-3 border-t border-zinc-800 flex justify-between text-xs text-zinc-500">
                                        <span>Efectivo total (con + sin comprobante):</span>
                                        <span className="font-semibold text-amber-300 tabular-nums">{formatPrice(totales.efectivoTotal)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-5 py-3 border-t border-zinc-800 bg-zinc-950 flex items-center justify-between">
                            <span className="text-xs text-zinc-500">
                                Presione Esc o haga clic fuera de la ventana para volver al libro mensual
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveModal('none')}
                                className="px-3.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                            >
                                Cerrar ventana
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 2: STATISTICAL CHARTS */}
            {activeModal === 'charts' && (
                <div
                    data-ui="charts-modal"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 p-3 sm:p-6 overflow-y-auto"
                    onClick={() => setActiveModal('none')}
                >
                    <div
                        className="w-full max-w-6xl bg-zinc-900 border border-zinc-700 rounded-xl overflow-hidden my-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="px-5 py-4 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-950">
                            <div>
                                <h2 className="text-base font-semibold text-white tracking-tight">
                                    Gráficos estadísticos · {MESES[mes]} {anio}
                                </h2>
                                <p className="text-xs text-zinc-400 mt-0.5">
                                    Evolución diaria de ingresos, comparativa por semanas y comportamiento por día de la semana
                                </p>
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-auto">
                                <button
                                    type="button"
                                    onClick={() => setActiveModal('breakdown')}
                                    className="px-3 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs font-medium transition-colors cursor-pointer"
                                >
                                    Ver desglose analítico
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveModal('none')}
                                    aria-label="Cerrar gráficos estadísticos"
                                    className="p-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white border border-zinc-800 transition-colors cursor-pointer"
                                >
                                    <Icon icon="solar:close-circle-linear" className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <div className="p-4 sm:p-6 max-h-[82svh] overflow-y-auto space-y-5">
                            {/* CHART 1: DAILY EVOLUTION BAR CHART */}
                            <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 sm:p-5 space-y-4">
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
                                    <div className="space-y-0.5">
                                        <h3 className="text-sm font-semibold text-white tracking-tight">
                                            Evolución diaria de ingresos (Días 1 al {datos.length})
                                        </h3>
                                        <p className="text-xs text-zinc-400">
                                            Pase el cursor sobre cualquier barra para inspeccionar el detalle del día
                                        </p>
                                    </div>

                                    {/* Series Switcher */}
                                    <div className="flex flex-wrap items-center gap-2">
                                        {chartSeries === 'canales' && (
                                            <div className="flex items-center gap-3 text-xs text-zinc-400 mr-2">
                                                <span className="flex items-center gap-1.5">
                                                    <span className="w-2.5 h-2.5 rounded-xs bg-amber-400" />
                                                    Efectivo
                                                </span>
                                                <span className="flex items-center gap-1.5">
                                                    <span className="w-2.5 h-2.5 rounded-xs bg-emerald-400" />
                                                    Digital &amp; BCP
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex items-center gap-1 bg-zinc-900 p-1 border border-zinc-800 rounded-lg">
                                            <button
                                                type="button"
                                                onClick={() => setChartSeries('total')}
                                                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                                                    chartSeries === 'total'
                                                        ? 'bg-zinc-200 text-zinc-950'
                                                        : 'text-zinc-400 hover:text-zinc-200'
                                                }`}
                                            >
                                                Total día
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setChartSeries('canales')}
                                                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                                                    chartSeries === 'canales'
                                                        ? 'bg-zinc-200 text-zinc-950'
                                                        : 'text-zinc-400 hover:text-zinc-200'
                                                }`}
                                            >
                                                Efectivo vs. Digital
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setChartSeries('facturado')}
                                                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${
                                                    chartSeries === 'facturado'
                                                        ? 'bg-zinc-200 text-zinc-950'
                                                        : 'text-zinc-400 hover:text-zinc-200'
                                                }`}
                                            >
                                                Boleta + Factura
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Interactive Day Inspection Bar */}
                                {activeDayObj && (
                                    <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 font-medium tabular-nums">
                                                {getDiaSemana(activeDayObj.dia)} {activeDayObj.dia} de {MESES[mes]}
                                            </span>
                                            {bestDay?.dia === activeDayObj.dia && activeDayObj.totalDia > 0 && (
                                                <span className="text-amber-300 font-medium">
                                                    · Día pico del mes
                                                </span>
                                            )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-4 tabular-nums">
                                            <span className="text-zinc-400">
                                                Total día: <strong className="text-white font-semibold">{formatPrice(activeDayObj.totalDia)}</strong>
                                            </span>
                                            <span className="text-zinc-400">
                                                Efectivo: <strong className="text-amber-300 font-semibold">{formatPrice(activeDayObj.efectivoConComprobante + activeDayObj.efectivoSinComprobante)}</strong>
                                            </span>
                                            <span className="text-zinc-400">
                                                Digital &amp; BCP: <strong className="text-emerald-400 font-semibold">{formatPrice(activeDayObj.tarjeta + activeDayObj.yapePlin + activeDayObj.bcp)}</strong>
                                            </span>
                                            <span className="text-zinc-400">
                                                Bol + Fact: <strong className="text-zinc-200 font-semibold">{formatPrice(activeDayObj.sumaBolFact)}</strong>
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* SVG Cartesian Column Chart (Compliant with app-screens.md §6) */}
                                <div className="w-full overflow-x-auto pt-2">
                                    <svg
                                        viewBox="0 0 860 250"
                                        className="w-full min-w-[680px] h-60 select-none overflow-visible"
                                        role="img"
                                        aria-label={`Gráfico de ingresos diarios de ${MESES[mes]} ${anio}`}
                                    >
                                        {/* Horizontal Gridlines & Y-Axis Ticks */}
                                        {statsData.dailyScale.ticks.map((tickVal, idx) => {
                                            const plotTop = 24;
                                            const plotBottom = 210;
                                            const plotHeight = plotBottom - plotTop;
                                            const ratio = tickVal / (statsData.dailyScale.max || 1);
                                            const y = plotBottom - ratio * plotHeight;
                                            const isBaseline = idx === 0;

                                            return (
                                                <g key={tickVal}>
                                                    <line
                                                        x1={68}
                                                        y1={y}
                                                        x2={845}
                                                        y2={y}
                                                        stroke={isBaseline ? '#3f3f46' : '#27272a'}
                                                        strokeWidth={isBaseline ? 1.5 : 1}
                                                    />
                                                    <text
                                                        x={60}
                                                        y={y + 4}
                                                        textAnchor="end"
                                                        className="fill-zinc-500 text-[11px] tabular-nums"
                                                    >
                                                        S/ {tickVal.toLocaleString('es-PE')}
                                                    </text>
                                                </g>
                                            );
                                        })}

                                        {/* Average Active Day Reference Line */}
                                        {promedioActivo > 0 && chartSeries !== 'facturado' && (() => {
                                            const plotTop = 24;
                                            const plotBottom = 210;
                                            const plotHeight = plotBottom - plotTop;
                                            const ratio = Math.min(promedioActivo / (statsData.dailyScale.max || 1), 1);
                                            const yAvg = plotBottom - ratio * plotHeight;

                                            return (
                                                <g>
                                                    <line
                                                        x1={68}
                                                        y1={yAvg}
                                                        x2={845}
                                                        y2={yAvg}
                                                        stroke="#a1a1aa"
                                                        strokeWidth={1}
                                                        strokeDasharray="4 4"
                                                    />
                                                    <rect
                                                        x={728}
                                                        y={yAvg - 17}
                                                        width={116}
                                                        height={15}
                                                        rx={3}
                                                        fill="#18181b"
                                                    />
                                                    <text
                                                        x={842}
                                                        y={yAvg - 6}
                                                        textAnchor="end"
                                                        className="fill-zinc-300 text-[11px] tabular-nums"
                                                    >
                                                        Prom. S/ {Math.round(promedioActivo).toLocaleString('es-PE')}
                                                    </text>
                                                </g>
                                            );
                                        })()}

                                        {/* Columns per day */}
                                        {datos.map((d, index) => {
                                            const plotLeft = 74;
                                            const plotRight = 840;
                                            const plotTop = 24;
                                            const plotBottom = 210;
                                            const plotHeight = plotBottom - plotTop;
                                            const count = datos.length || 30;
                                            const stepX = (plotRight - plotLeft) / count;
                                            const barWidth = Math.max(Math.min(stepX * 0.68, 18), 6);
                                            const x = plotLeft + index * stepX + (stepX - barWidth) / 2;

                                            const maxScale = statsData.dailyScale.max || 1;
                                            const isHovered = hoveredDay === d.dia;
                                            const isPeak = bestDay?.dia === d.dia && d.totalDia > 0;
                                            const showXLabel =
                                                d.dia === 1 ||
                                                d.dia % 5 === 0 ||
                                                d.dia === datos.length;

                                            if (chartSeries === 'canales') {
                                                const ef = d.efectivoConComprobante + d.efectivoSinComprobante;
                                                const dig = d.tarjeta + d.yapePlin + d.bcp;
                                                const hEf = (ef / maxScale) * plotHeight;
                                                const hDig = (dig / maxScale) * plotHeight;
                                                const yEf = plotBottom - hEf;
                                                const yDig = yEf - hDig - (hEf > 0 && hDig > 0 ? 1 : 0);

                                                return (
                                                    <g
                                                        key={d.dia}
                                                        onMouseEnter={() => setHoveredDay(d.dia)}
                                                        onMouseLeave={() => setHoveredDay(null)}
                                                        className="cursor-pointer"
                                                    >
                                                        {/* Hit target */}
                                                        <rect
                                                            x={plotLeft + index * stepX}
                                                            y={plotTop}
                                                            width={stepX}
                                                            height={plotHeight}
                                                            fill="transparent"
                                                        />
                                                        {hEf > 0 && (
                                                            <rect
                                                                x={x}
                                                                y={yEf}
                                                                width={barWidth}
                                                                height={Math.max(hEf, 2)}
                                                                fill={isHovered ? '#fcd34d' : '#fbbf24'}
                                                            />
                                                        )}
                                                        {hDig > 0 && (
                                                            <rect
                                                                x={x}
                                                                y={Math.max(yDig, plotTop)}
                                                                width={barWidth}
                                                                height={Math.max(hDig, 2)}
                                                                fill={isHovered ? '#6ee7b7' : '#34d399'}
                                                            />
                                                        )}
                                                        {showXLabel && (
                                                            <text
                                                                x={x + barWidth / 2}
                                                                y={230}
                                                                textAnchor="middle"
                                                                className="fill-zinc-400 text-[11px] tabular-nums"
                                                            >
                                                                {d.dia}
                                                            </text>
                                                        )}
                                                    </g>
                                                );
                                            }

                                            const val = chartSeries === 'facturado' ? d.sumaBolFact : d.totalDia;
                                            const barHeight = (val / maxScale) * plotHeight;
                                            const y = plotBottom - barHeight;
                                            const fillColor = isPeak && chartSeries === 'total'
                                                ? '#fbbf24'
                                                : isHovered
                                                    ? '#6ee7b7'
                                                    : '#34d399';

                                            return (
                                                <g
                                                    key={d.dia}
                                                    onMouseEnter={() => setHoveredDay(d.dia)}
                                                    onMouseLeave={() => setHoveredDay(null)}
                                                    className="cursor-pointer"
                                                >
                                                    {/* Hit target */}
                                                    <rect
                                                        x={plotLeft + index * stepX}
                                                        y={plotTop}
                                                        width={stepX}
                                                        height={plotHeight}
                                                        fill="transparent"
                                                    />
                                                    {val > 0 && (
                                                        <rect
                                                            x={x}
                                                            y={y}
                                                            width={barWidth}
                                                            height={Math.max(barHeight, 2)}
                                                            fill={fillColor}
                                                        />
                                                    )}
                                                    {/* Peak annotation */}
                                                    {isPeak && chartSeries === 'total' && val > 0 && (
                                                        <text
                                                            x={Math.min(Math.max(x + barWidth / 2, 110), 800)}
                                                            y={Math.max(y - 6, 14)}
                                                            textAnchor="middle"
                                                            className="fill-amber-300 text-[11px] font-semibold tabular-nums"
                                                        >
                                                            Pico D{d.dia}
                                                        </text>
                                                    )}
                                                    {showXLabel && (
                                                        <text
                                                            x={x + barWidth / 2}
                                                            y={230}
                                                            textAnchor="middle"
                                                            className="fill-zinc-400 text-[11px] tabular-nums"
                                                        >
                                                            {d.dia}
                                                        </text>
                                                    )}
                                                </g>
                                            );
                                        })}
                                    </svg>
                                </div>
                            </div>

                            {/* SECONDARY CHARTS ROW: WEEKLY & WEEKDAY PERFORMANCE */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                {/* Chart 2: Rendimiento por Semana del Mes */}
                                <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 sm:p-5 space-y-4">
                                    <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                                        <div>
                                            <h3 className="text-sm font-semibold text-white tracking-tight">
                                                Recaudación por bloques semanales
                                            </h3>
                                            <p className="text-xs text-zinc-400 mt-0.5">
                                                Comparativa de ingresos acumulados cada 7 días
                                            </p>
                                        </div>
                                        <span className="text-xs text-zinc-400 tabular-nums">
                                            {statsData.weeks.length} semanas
                                        </span>
                                    </div>

                                    <div className="space-y-3">
                                        {statsData.weeks.map((w) => {
                                            const pctOfMonth = totales.totalDia > 0
                                                ? Math.round((w.total / totales.totalDia) * 100)
                                                : 0;
                                            const barWidthPct = statsData.maxWeekTotal > 0
                                                ? Math.round((w.total / statsData.maxWeekTotal) * 100)
                                                : 0;

                                            return (
                                                <div key={w.label} className="space-y-1.5">
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="font-medium text-zinc-200">{w.label}</span>
                                                        <div className="flex items-center gap-2 tabular-nums">
                                                            <span className="text-zinc-500">{pctOfMonth}% del mes</span>
                                                            <span className="font-semibold text-white">{formatPrice(w.total)}</span>
                                                        </div>
                                                    </div>
                                                    <div className="w-full h-2.5 rounded-sm bg-zinc-800/80 overflow-hidden">
                                                        <div
                                                            style={{ width: `${Math.max(barWidthPct, w.total > 0 ? 2 : 0)}%` }}
                                                            className="h-full bg-emerald-400 transition-[width] duration-300"
                                                        />
                                                    </div>
                                                    <div className="flex items-center justify-between text-[11px] text-zinc-500 tabular-nums">
                                                        <span>Efectivo: {formatPrice(w.efectivo)}</span>
                                                        <span>Digital &amp; BCP: {formatPrice(w.digital)}</span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Chart 3: Rendimiento por Día de la Semana */}
                                <div className="bg-zinc-950/60 border border-zinc-800 rounded-xl p-4 sm:p-5 space-y-4">
                                    <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                                        <div>
                                            <h3 className="text-sm font-semibold text-white tracking-tight">
                                                Comportamiento por día de la semana
                                            </h3>
                                            <p className="text-xs text-zinc-400 mt-0.5">
                                                Recaudación acumulada y media según el día (Lunes a Domingo)
                                            </p>
                                        </div>
                                        <span className="text-xs text-zinc-400">
                                            Frecuencia semanal
                                        </span>
                                    </div>

                                    <div className="space-y-2.5">
                                        {statsData.weekdayList.map((wd) => {
                                            const barPct = statsData.maxWeekdayTotal > 0
                                                ? Math.round((wd.total / statsData.maxWeekdayTotal) * 100)
                                                : 0;
                                            const isTopWeekday = wd.total === statsData.maxWeekdayTotal && wd.total > 0;

                                            return (
                                                <div key={wd.label} className="space-y-1">
                                                    <div className="flex items-center justify-between text-xs">
                                                        <div className="flex items-center gap-2">
                                                            <span className="font-medium text-zinc-200 w-20">{wd.label}</span>
                                                            <span className="text-[11px] text-zinc-500 tabular-nums">
                                                                ({wd.activeDays}/{wd.count} activos · prom. {formatPrice(wd.promedio)})
                                                            </span>
                                                        </div>
                                                        <span
                                                            className={`font-semibold tabular-nums ${
                                                                isTopWeekday ? 'text-amber-300' : 'text-zinc-100'
                                                            }`}
                                                        >
                                                            {formatPrice(wd.total)}
                                                        </span>
                                                    </div>
                                                    <div className="w-full h-2 rounded-sm bg-zinc-800/80 overflow-hidden">
                                                        <div
                                                            style={{ width: `${Math.max(barPct, wd.total > 0 ? 2 : 0)}%` }}
                                                            className={`h-full transition-[width] duration-300 ${
                                                                isTopWeekday ? 'bg-amber-400' : 'bg-zinc-300'
                                                            }`}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-5 py-3 border-t border-zinc-800 bg-zinc-950 flex items-center justify-between">
                            <span className="text-xs text-zinc-500">
                                Presione Esc o haga clic fuera de la ventana para cerrar los gráficos
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveModal('none')}
                                className="px-3.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                            >
                                Cerrar gráficos
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TablaMensual;

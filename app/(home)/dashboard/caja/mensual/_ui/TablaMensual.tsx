'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { cn } from '@heroui/react';
import {
    ChartBarIcon,
    ChartPieIcon,
    ClockIcon,
    KeyIcon,
    ShoppingBagIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import formatPrice from '@/lib/format-price';
import type {
    DatosDiaCaja,
    ResumenFaltaPagarMensual,
} from '@/server/actions/caja/get-caja-mensual-action';

interface TablaMensualProps {
    datos: DatosDiaCaja[];
    faltaPagar?: ResumenFaltaPagarMensual | null;
    mes: number; // 0-11
    anio: number;
    isLoading: boolean;
}

const MESES = [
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

const TablaMensual: React.FC<TablaMensualProps> = ({
    datos,
    faltaPagar,
    mes,
    anio,
    isLoading,
}) => {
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
                faltaPagar: sum.faltaPagar + (d.faltaPagar || 0),
            }),
            {
                tarjeta: 0,
                yapePlin: 0,
                efectivoConComprobante: 0,
                sumaBolFact: 0,
                bcp: 0,
                efectivoSinComprobante: 0,
                totalDia: 0,
                faltaPagar: 0,
            }
        );

        const efectivoTotal = acc.efectivoConComprobante + acc.efectivoSinComprobante;
        const pagosDigitales = acc.tarjeta + acc.yapePlin + acc.bcp;
        const hasTotal = acc.totalDia > 0;
        const pct = (val: number) => (hasTotal ? Math.round((val / acc.totalDia) * 100) : 0);

        const pctEfectivo = pct(efectivoTotal);
        const pctDigital = hasTotal ? Math.max(0, 100 - pctEfectivo) : 0;
        const pctFacturado = pct(acc.sumaBolFact);
        const pctEfectivoSinComp = pct(acc.efectivoSinComprobante);

        return {
            ...acc,
            efectivoTotal,
            pagosDigitales,
            pctEfectivo,
            pctDigital,
            pctTarjeta: pct(acc.tarjeta),
            pctYapePlin: pct(acc.yapePlin),
            pctBcp: pct(acc.bcp),
            pctEfectivoConComp: pct(acc.efectivoConComprobante),
            pctEfectivoSinComp,
            pctFacturado,
        };
    }, [datos]);

    const getDiaSemana = (dia: number): string => {
        const date = new Date(anio, mes, dia);
        return DIAS_SEMANA[date.getDay()];
    };

    const isWeekend = (dia: number): boolean => {
        const date = new Date(anio, mes, dia);
        const day = date.getDay();
        return day === 0 || day === 6;
    };

    const isToday = (dia: number): boolean => {
        const now = new Date();
        return now.getFullYear() === anio && now.getMonth() === mes && now.getDate() === dia;
    };

    const bestDay = useMemo(() => {
        if (datos.length === 0) return null;
        return datos.reduce((best, d) => (d.totalDia > best.totalDia ? d : best), datos[0]);
    }, [datos]);

    const diasConIngreso = useMemo(() => datos.filter((d) => d.totalDia > 0).length, [datos]);

    const promedioActivo = useMemo(() => {
        if (diasConIngreso === 0) return 0;
        return totales.totalDia / diasConIngreso;
    }, [totales.totalDia, diasConIngreso]);

    const diasMostrados = useMemo(() => {
        if (filtroDias === 'activos') {
            return datos.filter((d) => d.totalDia > 0);
        }
        return datos;
    }, [datos, filtroDias]);

    const statsData = useMemo(() => {
        const weeks = [
            { label: 'Semana 1 (Días 1-7)', range: [1, 7], total: 0, efectivo: 0, digital: 0 },
            { label: 'Semana 2 (Días 8-14)', range: [8, 14], total: 0, efectivo: 0, digital: 0 },
            { label: 'Semana 3 (Días 15-21)', range: [15, 21], total: 0, efectivo: 0, digital: 0 },
            { label: 'Semana 4 (Días 22-28)', range: [22, 28], total: 0, efectivo: 0, digital: 0 },
            {
                label: `Semana 5 (Días 29-${datos.length || 31})`,
                range: [29, 31],
                total: 0,
                efectivo: 0,
                digital: 0,
            },
        ].filter((w) => w.range[0] <= datos.length);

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
            <section className="rounded-lg border border-zinc-200 bg-white py-20 px-4 text-center space-y-1.5">
                <p className="text-sm font-medium text-zinc-900">Cargando datos del mes…</p>
                <p className="text-xs text-zinc-600">
                    Consolidando ingresos de {MESES[mes]} {anio}
                </p>
            </section>
        );
    }

    if (datos.length === 0) {
        return (
            <section className="rounded-lg border border-zinc-200 bg-white p-5">
                <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50/50 py-14 px-4 text-center space-y-1.5">
                    <p className="text-sm font-medium text-zinc-900">Sin datos disponibles</p>
                    <p className="text-xs text-zinc-600">
                        No se encontraron registros para {MESES[mes]} {anio}.
                    </p>
                </div>
            </section>
        );
    }

    const monthlyChannels = [
        {
            id: 'efectivo-sin',
            label: 'Efectivo sin comprobante',
            detail: 'Cobro directo en recepción',
            amount: totales.efectivoSinComprobante,
            pct: totales.pctEfectivoSinComp,
            dotClass: 'bg-amber-500',
            barClass: 'bg-amber-500',
            amountClass: 'text-amber-700',
        },
        {
            id: 'efectivo-con',
            label: 'Efectivo con Boleta / Factura',
            detail: 'Efectivo documentado con comprobante',
            amount: totales.efectivoConComprobante,
            pct: totales.pctEfectivoConComp,
            dotClass: 'bg-amber-400',
            barClass: 'bg-amber-400',
            amountClass: 'text-zinc-950',
        },
        {
            id: 'yape-plin',
            label: 'Billeteras Yape / Plin',
            detail: 'Transferencias móviles inmediatas',
            amount: totales.yapePlin,
            pct: totales.pctYapePlin,
            dotClass: 'bg-zinc-400',
            barClass: 'bg-zinc-400',
            amountClass: 'text-zinc-950',
        },
        {
            id: 'tarjeta',
            label: 'Tarjeta bancaria / POS',
            detail: 'Terminal punto de venta',
            amount: totales.tarjeta,
            pct: totales.pctTarjeta,
            dotClass: 'bg-zinc-400',
            barClass: 'bg-zinc-400',
            amountClass: 'text-zinc-950',
        },
        {
            id: 'bcp',
            label: 'Depósito BCP / Transferencia',
            detail: 'Abono bancario con comprobante',
            amount: totales.bcp,
            pct: totales.pctBcp,
            dotClass: 'bg-emerald-600',
            barClass: 'bg-emerald-600',
            amountClass: 'text-emerald-700',
        },
    ];

    return (
        <div className="space-y-6">
            {/* 1. EXECUTIVE MONTHLY LEDGER STRIP */}
            <section
                aria-label="Resumen mensual de caja"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200"
            >
                {/* Total Mensual (Lead Figure) */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-zinc-900 block">
                            Recaudación total ({MESES[mes]})
                        </span>
                        <p className="mt-2 text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {formatPrice(totales.totalDia)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        {diasConIngreso} de {datos.length} días con movimientos
                    </p>
                </div>

                {/* Suma Boleta + Factura */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-emerald-800 block">
                            Total con Boleta / Factura
                        </span>
                        <p
                            className={cn(
                                'mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                totales.sumaBolFact > 0 ? 'text-emerald-700' : 'text-zinc-500'
                            )}
                        >
                            {formatPrice(totales.sumaBolFact)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        {totales.pctFacturado}% del ingreso mensual documentado
                    </p>
                </div>

                {/* Recaudación Digital & BCP */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-sky-800 block">
                            Recaudación digital y bancos
                        </span>
                        <p
                            className={cn(
                                'mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                totales.pagosDigitales > 0 ? 'text-zinc-950' : 'text-zinc-500'
                            )}
                        >
                            {formatPrice(totales.pagosDigitales)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        Tarjeta, Yape/Plin y BCP ({totales.pctDigital}%)
                    </p>
                </div>

                {/* Efectivo Total */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-amber-800 block">
                            Efectivo físico recaudado
                        </span>
                        <p
                            className={cn(
                                'mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                totales.efectivoTotal > 0 ? 'text-amber-700' : 'text-zinc-500'
                            )}
                        >
                            {formatPrice(totales.efectivoTotal)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        Con y sin comprobante ({totales.pctEfectivo}%)
                    </p>
                </div>

                {/* Promedio Diario Activo */}
                <div className="bg-white p-5 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
                    <div>
                        <span className="text-xs font-medium text-zinc-700 block">
                            Promedio por día activo
                        </span>
                        <p
                            className={cn(
                                'mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                promedioActivo > 0 ? 'text-zinc-950' : 'text-zinc-500'
                            )}
                        >
                            {formatPrice(promedioActivo)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        {bestDay && bestDay.totalDia > 0
                            ? `Pico: Día ${bestDay.dia} (${formatPrice(bestDay.totalDia)})`
                            : 'Sin pico registrado'}
                    </p>
                </div>
            </section>

            {/* 2. CONSOLIDATED DAILY TABLE WITH MODAL TRIGGERS */}
            <section className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
                {/* Table Header / Action & Filter Bar */}
                <div className="px-5 py-4 border-b border-zinc-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-semibold text-zinc-950">
                            Libro diario consolidado ({MESES[mes]} {anio})
                        </h2>
                        <p className="text-xs text-zinc-600 mt-0.5">
                            Desglose cronológico por día, canal de cobro y facturación documentada
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {/* Trigger 1: Analytical Breakdown Modal */}
                        <button
                            type="button"
                            onClick={() => setActiveModal('breakdown')}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-800 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                        >
                            <ChartPieIcon
                                aria-hidden="true"
                                className="size-4 text-amber-700 shrink-0"
                            />
                            <span>Desglose analítico</span>
                        </button>

                        {/* Trigger 2: Statistical Charts Modal */}
                        <button
                            type="button"
                            onClick={() => setActiveModal('charts')}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-800 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                        >
                            <ChartBarIcon
                                aria-hidden="true"
                                className="size-4 text-emerald-700 shrink-0"
                            />
                            <span>Gráficos estadísticos</span>
                        </button>

                        {/* Day Filter Segmented Control */}
                        <div className="inline-flex h-9 items-center gap-1 rounded-md bg-zinc-100 p-1">
                            <button
                                type="button"
                                aria-pressed={filtroDias === 'todos'}
                                onClick={() => setFiltroDias('todos')}
                                className={cn(
                                    'h-7 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-zinc-900',
                                    filtroDias === 'todos'
                                        ? 'bg-white text-zinc-950 border border-zinc-200'
                                        : 'text-zinc-600 hover:text-zinc-950'
                                )}
                            >
                                Todos ({datos.length})
                            </button>
                            <button
                                type="button"
                                aria-pressed={filtroDias === 'activos'}
                                onClick={() => setFiltroDias('activos')}
                                className={cn(
                                    'h-7 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-zinc-900',
                                    filtroDias === 'activos'
                                        ? 'bg-white text-zinc-950 border border-zinc-200'
                                        : 'text-zinc-600 hover:text-zinc-950'
                                )}
                            >
                                Con ingresos ({diasConIngreso})
                            </button>
                        </div>
                    </div>
                </div>

                {diasMostrados.length === 0 ? (
                    <div className="p-5">
                        <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50/50 py-10 px-4 text-center space-y-1.5">
                            <p className="text-sm font-medium text-zinc-900">
                                No hay días con ingresos registrados en {MESES[mes]} {anio}
                            </p>
                            <p className="text-xs text-zinc-600">
                                Cambia el filtro a &ldquo;Todos&rdquo; para ver el calendario completo del mes.
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse min-w-[920px]">
                            <thead>
                                <tr className="border-b border-zinc-200 bg-white text-zinc-600 font-medium">
                                    <th
                                        scope="col"
                                        className="py-3 px-4 sticky left-0 bg-white z-10 font-medium"
                                    >
                                        Día
                                    </th>
                                    <th scope="col" className="py-3 px-3 text-right font-medium">
                                        Tarjeta / POS
                                    </th>
                                    <th scope="col" className="py-3 px-3 text-right font-medium">
                                        Yape / Plin
                                    </th>
                                    <th scope="col" className="py-3 px-3 text-right font-medium">
                                        Efectivo c/ comp.
                                    </th>
                                    <th
                                        scope="col"
                                        className="py-3 px-3 text-right font-medium text-emerald-800"
                                    >
                                        Suma Bol + Fact
                                    </th>
                                    <th scope="col" className="py-3 px-3 text-right font-medium">
                                        Depósito BCP
                                    </th>
                                    <th
                                        scope="col"
                                        className="py-3 px-3 text-right font-medium text-amber-800"
                                    >
                                        Efectivo s/ comp.
                                    </th>
                                    <th
                                        scope="col"
                                        className="py-3 px-4 text-right font-semibold text-zinc-950"
                                    >
                                        Total día
                                    </th>
                                    <th
                                        scope="col"
                                        className="py-3 px-4 text-right font-medium text-amber-800 border-l border-zinc-200 bg-amber-50/40"
                                    >
                                        Falta pagar
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100">
                                {diasMostrados.map((dia) => {
                                    const weekend = isWeekend(dia.dia);
                                    const today = isToday(dia.dia);
                                    const isBest = bestDay?.dia === dia.dia && dia.totalDia > 0;
                                    const hasData = dia.totalDia > 0;

                                    const rowBg = today
                                        ? 'bg-emerald-50/50 hover:bg-emerald-50/80 border-l-2 border-l-emerald-600'
                                        : weekend
                                          ? 'bg-zinc-50/70 hover:bg-zinc-100/70'
                                          : 'bg-white hover:bg-zinc-50';

                                    const stickyBg = today
                                        ? 'bg-[#f1fcf6]'
                                        : weekend
                                          ? 'bg-[#fafafa]'
                                          : 'bg-white';

                                    return (
                                        <tr
                                            key={dia.dia}
                                            className={cn(
                                                'transition-colors',
                                                rowBg,
                                                !hasData && 'opacity-60'
                                            )}
                                        >
                                            {/* Día */}
                                            <td
                                                className={cn(
                                                    'py-2.5 px-4 sticky left-0 z-10 whitespace-nowrap',
                                                    stickyBg
                                                )}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={cn(
                                                            'inline-flex items-center justify-center size-7 rounded-md text-xs font-semibold tabular-nums',
                                                            today
                                                                ? 'bg-emerald-700 text-white'
                                                                : weekend
                                                                  ? 'bg-zinc-200/80 text-zinc-700'
                                                                  : 'bg-zinc-100 text-zinc-900 border border-zinc-200'
                                                        )}
                                                    >
                                                        {dia.dia}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'text-xs font-medium',
                                                            today
                                                                ? 'text-emerald-800'
                                                                : 'text-zinc-600'
                                                        )}
                                                    >
                                                        {getDiaSemana(dia.dia)}
                                                    </span>
                                                    {today && (
                                                        <span className="px-1.5 py-0.5 rounded text-xs font-medium bg-emerald-50 text-emerald-900 border border-emerald-200">
                                                            Hoy
                                                        </span>
                                                    )}
                                                    {isBest && !today && (
                                                        <span className="px-1.5 py-0.5 rounded text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200">
                                                            Pico
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Tarjeta */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span
                                                    className={
                                                        dia.tarjeta > 0
                                                            ? 'text-zinc-900 font-medium'
                                                            : 'text-zinc-400'
                                                    }
                                                >
                                                    {dia.tarjeta > 0
                                                        ? formatPrice(dia.tarjeta)
                                                        : '-'}
                                                </span>
                                            </td>

                                            {/* Yape / Plin */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span
                                                    className={
                                                        dia.yapePlin > 0
                                                            ? 'text-zinc-900 font-medium'
                                                            : 'text-zinc-400'
                                                    }
                                                >
                                                    {dia.yapePlin > 0
                                                        ? formatPrice(dia.yapePlin)
                                                        : '-'}
                                                </span>
                                            </td>

                                            {/* Efectivo con Boleta/Factura */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span
                                                    className={
                                                        dia.efectivoConComprobante > 0
                                                            ? 'text-zinc-900 font-medium'
                                                            : 'text-zinc-400'
                                                    }
                                                >
                                                    {dia.efectivoConComprobante > 0
                                                        ? formatPrice(dia.efectivoConComprobante)
                                                        : '-'}
                                                </span>
                                            </td>

                                            {/* Suma Boleta + Factura */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span
                                                    className={
                                                        dia.sumaBolFact > 0
                                                            ? 'text-emerald-700 font-semibold'
                                                            : 'text-zinc-400'
                                                    }
                                                >
                                                    {dia.sumaBolFact > 0
                                                        ? formatPrice(dia.sumaBolFact)
                                                        : '-'}
                                                </span>
                                            </td>

                                            {/* BCP */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span
                                                    className={
                                                        dia.bcp > 0
                                                            ? 'text-zinc-900 font-medium'
                                                            : 'text-zinc-400'
                                                    }
                                                >
                                                    {dia.bcp > 0 ? formatPrice(dia.bcp) : '-'}
                                                </span>
                                            </td>

                                            {/* Efectivo sin Comprobante */}
                                            <td className="py-2.5 px-3 text-right tabular-nums whitespace-nowrap">
                                                <span
                                                    className={
                                                        dia.efectivoSinComprobante > 0
                                                            ? 'text-amber-700 font-medium'
                                                            : 'text-zinc-400'
                                                    }
                                                >
                                                    {dia.efectivoSinComprobante > 0
                                                        ? formatPrice(dia.efectivoSinComprobante)
                                                        : '-'}
                                                </span>
                                            </td>

                                            {/* Total Día */}
                                            <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap">
                                                <span
                                                    className={cn(
                                                        'text-xs font-semibold',
                                                        dia.totalDia > 0
                                                            ? isBest
                                                                ? 'text-amber-800'
                                                                : 'text-zinc-950'
                                                            : 'text-zinc-400'
                                                    )}
                                                >
                                                    {dia.totalDia > 0
                                                        ? formatPrice(dia.totalDia)
                                                        : '-'}
                                                </span>
                                            </td>

                                            {/* Falta pagar (separado, no suma a Total día) */}
                                            <td className="py-2.5 px-4 text-right tabular-nums whitespace-nowrap border-l border-zinc-200 bg-amber-50/20">
                                                <span
                                                    className={
                                                        (dia.faltaPagar || 0) > 0
                                                            ? 'text-amber-800 font-semibold'
                                                            : 'text-zinc-400'
                                                    }
                                                >
                                                    {(dia.faltaPagar || 0) > 0
                                                        ? formatPrice(dia.faltaPagar)
                                                        : '-'}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>

                            {/* TOTALS ROW */}
                            <tfoot>
                                <tr className="border-t border-zinc-200 bg-zinc-50 font-semibold text-xs">
                                    <td className="py-3.5 px-4 sticky left-0 bg-zinc-50 z-10 text-zinc-950">
                                        Totales del mes
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-zinc-900 whitespace-nowrap">
                                        {formatPrice(totales.tarjeta)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-zinc-900 whitespace-nowrap">
                                        {formatPrice(totales.yapePlin)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-zinc-900 whitespace-nowrap">
                                        {formatPrice(totales.efectivoConComprobante)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-emerald-700 whitespace-nowrap">
                                        {formatPrice(totales.sumaBolFact)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-zinc-900 whitespace-nowrap">
                                        {formatPrice(totales.bcp)}
                                    </td>
                                    <td className="py-3.5 px-3 text-right tabular-nums text-amber-700 whitespace-nowrap">
                                        {formatPrice(totales.efectivoSinComprobante)}
                                    </td>
                                    <td className="py-3.5 px-4 text-right tabular-nums text-sm font-semibold text-zinc-950 whitespace-nowrap">
                                        {formatPrice(totales.totalDia)}
                                    </td>
                                    <td className="py-3.5 px-4 text-right tabular-nums text-sm font-semibold text-amber-800 whitespace-nowrap border-l border-zinc-200 bg-amber-50/40">
                                        {formatPrice(totales.faltaPagar)}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                )}
            </section>

            {/* 2.5 PENDING PAYMENTS SECTION (FALTA PAGAR — SEPARATE FROM MONTHLY CASH TOTALS) */}
            <section
                aria-label="Pendientes de cobro del mes (Falta pagar)"
                className="rounded-lg border border-zinc-200 bg-white p-5 space-y-4"
            >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3.5 border-b border-zinc-100">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <ClockIcon className="size-4 text-amber-700 shrink-0" aria-hidden="true" />
                            <h2 className="text-base font-semibold text-zinc-950">
                                Pendiente de cobro (Falta pagar) · {MESES[mes]} {anio}
                            </h2>
                            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900 tabular-nums">
                                {faltaPagar?.cantTotal ?? 0}{' '}
                                {(faltaPagar?.cantTotal ?? 0) === 1 ? 'registro' : 'registros'}
                            </span>
                        </div>
                        <p className="text-xs text-zinc-600 mt-0.5">
                            Alquileres y ventas del mes con método de pago &ldquo;Falta pagar&rdquo;. No se suman a la recaudación total ni al efectivo.
                        </p>
                    </div>

                    <span
                        className={cn(
                            'text-sm font-semibold tabular-nums shrink-0',
                            (faltaPagar?.totalPendiente ?? totales.faltaPagar) > 0
                                ? 'text-amber-800'
                                : 'text-zinc-500'
                        )}
                    >
                        Total pendiente:{' '}
                        {formatPrice(faltaPagar?.totalPendiente ?? totales.faltaPagar)}
                    </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-zinc-200 rounded-md overflow-hidden border border-zinc-200">
                    <div className="bg-zinc-50 px-4 py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <KeyIcon
                                className={cn(
                                    'size-4 shrink-0',
                                    (faltaPagar?.alquileresTotal ?? 0) > 0
                                        ? 'text-amber-700'
                                        : 'text-zinc-400'
                                )}
                                aria-hidden="true"
                            />
                            <div className="min-w-0">
                                <span className="text-sm font-medium text-zinc-950 block truncate">
                                    Alquileres por cobrar
                                </span>
                                <span className="text-xs text-zinc-600 tabular-nums">
                                    {faltaPagar?.cantAlquileres ?? 0}{' '}
                                    {(faltaPagar?.cantAlquileres ?? 0) === 1
                                        ? 'alquiler pendiente'
                                        : 'alquileres pendientes'}
                                </span>
                            </div>
                        </div>
                        <span
                            className={cn(
                                'text-sm font-semibold tabular-nums shrink-0',
                                (faltaPagar?.alquileresTotal ?? 0) > 0
                                    ? 'text-amber-800'
                                    : 'text-zinc-500'
                            )}
                        >
                            {formatPrice(faltaPagar?.alquileresTotal ?? 0)}
                        </span>
                    </div>

                    <div className="bg-zinc-50 px-4 py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <ShoppingBagIcon
                                className={cn(
                                    'size-4 shrink-0',
                                    (faltaPagar?.ventasTotal ?? 0) > 0
                                        ? 'text-amber-700'
                                        : 'text-zinc-400'
                                )}
                                aria-hidden="true"
                            />
                            <div className="min-w-0">
                                <span className="text-sm font-medium text-zinc-950 block truncate">
                                    Ventas por cobrar
                                </span>
                                <span className="text-xs text-zinc-600 tabular-nums">
                                    {faltaPagar?.cantVentas ?? 0}{' '}
                                    {(faltaPagar?.cantVentas ?? 0) === 1
                                        ? 'venta pendiente'
                                        : 'ventas pendientes'}
                                </span>
                            </div>
                        </div>
                        <span
                            className={cn(
                                'text-sm font-semibold tabular-nums shrink-0',
                                (faltaPagar?.ventasTotal ?? 0) > 0
                                    ? 'text-amber-800'
                                    : 'text-zinc-500'
                            )}
                        >
                            {formatPrice(faltaPagar?.ventasTotal ?? 0)}
                        </span>
                    </div>
                </div>

                {!faltaPagar || faltaPagar.items.length === 0 ? (
                    <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50/50 px-4 py-5 text-center text-sm text-zinc-600">
                        No hay alquileres ni ventas con método de pago &ldquo;Falta pagar&rdquo; en {MESES[mes]} {anio}.
                    </div>
                ) : (
                    <>
                        <div className="hidden sm:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                                        <th scope="col" className="py-2.5 pr-4 font-medium">
                                            Fecha
                                        </th>
                                        <th scope="col" className="py-2.5 px-4 font-medium">
                                            Concepto
                                        </th>
                                        <th scope="col" className="py-2.5 px-4 font-medium">
                                            Detalle / Cliente
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-2.5 pl-4 font-medium text-right"
                                        >
                                            Monto pendiente
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100 text-sm">
                                    {faltaPagar.items.map((item) => (
                                        <tr key={item.id}>
                                            <td className="py-3 pr-4 text-xs text-zinc-600 tabular-nums whitespace-nowrap">
                                                {item.fecha}
                                            </td>
                                            <td className="py-3 px-4 font-medium text-zinc-950 whitespace-nowrap">
                                                <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">
                                                    {item.tipo === 'alquiler' ? 'Alquiler' : 'Venta'}
                                                </span>
                                            </td>
                                            <td className="py-3 px-4 text-zinc-600">
                                                {item.detalle}
                                            </td>
                                            <td className="py-3 pl-4 font-medium tabular-nums text-amber-800 text-right whitespace-nowrap">
                                                {formatPrice(item.monto)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <ul className="sm:hidden divide-y divide-zinc-100">
                            {faltaPagar.items.map((item) => (
                                <li key={`m-${item.id}`} className="py-3 space-y-1">
                                    <div className="flex items-baseline justify-between gap-3">
                                        <span className="text-sm font-medium text-zinc-950 truncate">
                                            {item.tipo === 'alquiler' ? 'Alquiler' : 'Venta'} · {item.detalle}
                                        </span>
                                        <span className="text-sm font-medium tabular-nums text-amber-800 shrink-0">
                                            {formatPrice(item.monto)}
                                        </span>
                                    </div>
                                    <p className="text-xs text-zinc-600 tabular-nums">
                                        Falta pagar · {item.fecha}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </section>

            {/* MODAL 1: TWO-COLUMN ANALYTICAL BREAKDOWN */}
            {activeModal === 'breakdown' && (
                <div
                    data-ui="breakdown-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="breakdown-modal-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-3 sm:p-6 overflow-y-auto"
                    onClick={() => setActiveModal('none')}
                >
                    <div
                        className="w-full max-w-5xl rounded-lg border border-zinc-200 bg-white shadow-lg overflow-hidden my-auto" // taste-skill-ignore
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="px-5 py-4 border-b border-zinc-200 flex items-center justify-between gap-4 bg-white">
                            <div>
                                <h2
                                    id="breakdown-modal-title"
                                    className="text-base font-semibold text-zinc-950"
                                >
                                    Desglose analítico mensual · {MESES[mes]} {anio}
                                </h2>
                                <p className="text-xs text-zinc-600 mt-0.5">
                                    Participación por canal de cobro, conciliación de comprobantes y ritmo operativo del mes
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveModal('none')}
                                aria-label="Cerrar desglose analítico"
                                className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                            >
                                <XMarkIcon aria-hidden="true" className="size-5" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-4 sm:p-6 max-h-[82svh] overflow-y-auto bg-zinc-50/50">
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                                {/* Column 1: Desglose por Método de Pago */}
                                <section className="rounded-lg border border-zinc-200 bg-white p-5 flex flex-col">
                                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between pb-3.5 border-b border-zinc-100 gap-2">
                                        <div>
                                            <h3 className="text-sm font-semibold text-zinc-950">
                                                Distribución mensual por canal de cobro
                                            </h3>
                                            <p className="text-xs text-zinc-600 mt-0.5">
                                                Participación acumulada de efectivo frente a medios bancarios
                                            </p>
                                        </div>
                                        <span className="text-xs font-semibold text-zinc-900 bg-zinc-100 px-2.5 py-1 rounded-md tabular-nums self-start sm:self-auto shrink-0">
                                            Total {formatPrice(totales.totalDia)}
                                        </span>
                                    </div>

                                    {/* Proportional Segmented Bar */}
                                    <div className="py-3.5 border-b border-zinc-100 space-y-2">
                                        <div className="flex flex-wrap items-center justify-between text-xs text-zinc-600 gap-2 tabular-nums">
                                            <span className="inline-flex items-center gap-1.5">
                                                <span
                                                    aria-hidden="true"
                                                    className="size-2 rounded-full bg-amber-500"
                                                />
                                                Efectivo total:{' '}
                                                <strong className="font-semibold text-zinc-950">
                                                    {totales.pctEfectivo}%
                                                </strong>
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <span
                                                    aria-hidden="true"
                                                    className="size-2 rounded-full bg-emerald-600"
                                                />
                                                Digital y BCP:{' '}
                                                <strong className="font-semibold text-zinc-950">
                                                    {totales.pctDigital}%
                                                </strong>
                                            </span>
                                        </div>
                                        <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden flex gap-0.5">
                                            {totales.pctEfectivo > 0 && (
                                                <div
                                                    style={{ width: `${totales.pctEfectivo}%` }}
                                                    className="h-full bg-amber-500 transition-[width] duration-300 ease-out"
                                                />
                                            )}
                                            {totales.pctDigital > 0 && (
                                                <div
                                                    style={{ width: `${totales.pctDigital}%` }}
                                                    className="h-full bg-emerald-600 transition-[width] duration-300 ease-out"
                                                />
                                            )}
                                        </div>
                                    </div>

                                    {/* Channel Rows */}
                                    <ul className="divide-y divide-zinc-100 mt-1">
                                        {monthlyChannels.map((ch) => (
                                            <li key={ch.id} className="py-3 space-y-2">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-start gap-2.5 min-w-0">
                                                        <span
                                                            aria-hidden="true"
                                                            className={cn(
                                                                'size-2 rounded-full shrink-0 mt-1.5',
                                                                ch.dotClass
                                                            )}
                                                        />
                                                        <div className="min-w-0">
                                                            <span className="text-sm font-medium text-zinc-950 block truncate">
                                                                {ch.label}
                                                            </span>
                                                            <span className="text-xs text-zinc-600 block">
                                                                {ch.detail}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="text-right shrink-0 tabular-nums">
                                                        <span
                                                            className={cn(
                                                                'text-sm font-semibold block',
                                                                ch.amount > 0
                                                                    ? ch.amountClass
                                                                    : 'text-zinc-500'
                                                            )}
                                                        >
                                                            {formatPrice(ch.amount)}
                                                        </span>
                                                        <span className="text-xs text-zinc-600 block">
                                                            {ch.pct}% del mes
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                                                    {ch.amount > 0 && (
                                                        <div
                                                            style={{
                                                                width: `${(ch.amount / (totales.totalDia || 1)) * 100}%`,
                                                            }}
                                                            className={cn(
                                                                'h-full rounded-full transition-[width] duration-300 ease-out',
                                                                ch.barClass
                                                            )}
                                                        />
                                                    )}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="mt-2 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-600 tabular-nums">
                                        <span>Suma canales digitales y bancarios:</span>
                                        <span className="font-semibold text-zinc-950">
                                            {formatPrice(totales.pagosDigitales)}
                                        </span>
                                    </div>
                                </section>

                                {/* Column 2: Conciliación Tributaria & Desempeño */}
                                <section className="rounded-lg border border-zinc-200 bg-white p-5 flex flex-col">
                                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between pb-3.5 border-b border-zinc-100 gap-2">
                                        <div>
                                            <h3 className="text-sm font-semibold text-zinc-950">
                                                Conciliación de comprobantes y ritmo mensual
                                            </h3>
                                            <p className="text-xs text-zinc-600 mt-0.5">
                                                Relación entre facturación documentada (Boleta + Factura) y cobros directos
                                            </p>
                                        </div>
                                        <span className="text-xs font-semibold text-zinc-900 bg-zinc-100 px-2.5 py-1 rounded-md tabular-nums self-start sm:self-auto shrink-0">
                                            {MESES[mes]} {anio}
                                        </span>
                                    </div>

                                    {/* Proportional Bar: Facturado vs Sin Comprobante */}
                                    <div className="py-3.5 border-b border-zinc-100 space-y-2">
                                        <div className="flex flex-wrap items-center justify-between text-xs text-zinc-600 gap-2 tabular-nums">
                                            <span className="inline-flex items-center gap-1.5">
                                                <span
                                                    aria-hidden="true"
                                                    className="size-2 rounded-full bg-emerald-600"
                                                />
                                                Boleta + Factura:{' '}
                                                <strong className="font-semibold text-zinc-950">
                                                    {totales.pctFacturado}%
                                                </strong>
                                            </span>
                                            <span className="inline-flex items-center gap-1.5">
                                                <span
                                                    aria-hidden="true"
                                                    className="size-2 rounded-full bg-amber-500"
                                                />
                                                Sin comprobante:{' '}
                                                <strong className="font-semibold text-zinc-950">
                                                    {totales.pctEfectivoSinComp}%
                                                </strong>
                                            </span>
                                        </div>
                                        <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden flex gap-0.5">
                                            {totales.pctFacturado > 0 && (
                                                <div
                                                    style={{ width: `${totales.pctFacturado}%` }}
                                                    className="h-full bg-emerald-600 transition-[width] duration-300 ease-out"
                                                />
                                            )}
                                            {totales.pctEfectivoSinComp > 0 && (
                                                <div
                                                    style={{
                                                        width: `${totales.pctEfectivoSinComp}%`,
                                                    }}
                                                    className="h-full bg-amber-500 transition-[width] duration-300 ease-out"
                                                />
                                            )}
                                        </div>
                                    </div>

                                    {/* Breakdown Rows */}
                                    <ul className="divide-y divide-zinc-100 mt-1">
                                        {/* Suma Boleta + Factura */}
                                        <li className="py-3 space-y-2">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <span className="text-sm font-medium text-zinc-950 block truncate">
                                                        Total documentado (Boleta + Factura)
                                                    </span>
                                                    <span className="text-xs text-zinc-600 block">
                                                        Tarjeta, Yape/Plin, BCP y efectivo con comprobante
                                                    </span>
                                                </div>
                                                <div className="text-right shrink-0 tabular-nums">
                                                    <span
                                                        className={cn(
                                                            'text-sm font-semibold block',
                                                            totales.sumaBolFact > 0
                                                                ? 'text-emerald-700'
                                                                : 'text-zinc-500'
                                                        )}
                                                    >
                                                        {formatPrice(totales.sumaBolFact)}
                                                    </span>
                                                    <span className="text-xs text-zinc-600 block">
                                                        {totales.pctFacturado}% del total
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                                                {totales.sumaBolFact > 0 && (
                                                    <div
                                                        style={{
                                                            width: `${(totales.sumaBolFact / (totales.totalDia || 1)) * 100}%`,
                                                        }}
                                                        className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 ease-out"
                                                    />
                                                )}
                                            </div>
                                        </li>

                                        {/* Efectivo sin comprobante */}
                                        <li className="py-3 space-y-2">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <span className="text-sm font-medium text-zinc-950 block truncate">
                                                        Efectivo sin comprobante emitido
                                                    </span>
                                                    <span className="text-xs text-zinc-600 block">
                                                        Recaudación en efectivo libre de boleta o factura
                                                    </span>
                                                </div>
                                                <div className="text-right shrink-0 tabular-nums">
                                                    <span
                                                        className={cn(
                                                            'text-sm font-semibold block',
                                                            totales.efectivoSinComprobante > 0
                                                                ? 'text-amber-700'
                                                                : 'text-zinc-500'
                                                        )}
                                                    >
                                                        {formatPrice(
                                                            totales.efectivoSinComprobante
                                                        )}
                                                    </span>
                                                    <span className="text-xs text-zinc-600 block">
                                                        {totales.pctEfectivoSinComp}% del total
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                                                {totales.efectivoSinComprobante > 0 && (
                                                    <div
                                                        style={{
                                                            width: `${(totales.efectivoSinComprobante / (totales.totalDia || 1)) * 100}%`,
                                                        }}
                                                        className="h-full rounded-full bg-amber-500 transition-[width] duration-300 ease-out"
                                                    />
                                                )}
                                            </div>
                                        </li>

                                        {/* Mejor día del mes */}
                                        <li className="py-3 flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <span className="text-sm font-medium text-zinc-950 block truncate">
                                                    Jornada de mayor recaudación
                                                </span>
                                                <span className="text-xs text-zinc-600 block">
                                                    {bestDay && bestDay.totalDia > 0
                                                        ? `${getDiaSemana(bestDay.dia)} ${bestDay.dia} de ${MESES[mes]} ${anio}`
                                                        : 'Sin movimientos en el período'}
                                                </span>
                                            </div>
                                            <div className="text-right shrink-0 tabular-nums">
                                                <span className="text-sm font-semibold text-zinc-950 block">
                                                    {bestDay && bestDay.totalDia > 0
                                                        ? formatPrice(bestDay.totalDia)
                                                        : '-'}
                                                </span>
                                                <span className="text-xs text-zinc-600 block">
                                                    Pico mensual
                                                </span>
                                            </div>
                                        </li>

                                        {/* Promedio general vs activo */}
                                        <li className="py-3 flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <span className="text-sm font-medium text-zinc-950 block truncate">
                                                    Promedio diario calendario ({datos.length} días)
                                                </span>
                                                <span className="text-xs text-zinc-600 block tabular-nums">
                                                    {diasConIngreso} días activos ·{' '}
                                                    {datos.length - diasConIngreso} días sin cobros
                                                </span>
                                            </div>
                                            <div className="text-right shrink-0 tabular-nums">
                                                <span className="text-sm font-semibold text-zinc-950 block">
                                                    {formatPrice(
                                                        totales.totalDia / (datos.length || 1)
                                                    )}
                                                </span>
                                                <span className="text-xs text-zinc-600 block">
                                                    Media mensual
                                                </span>
                                            </div>
                                        </li>
                                    </ul>

                                    <div className="mt-2 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-600 tabular-nums">
                                        <span>Efectivo total (con + sin comprobante):</span>
                                        <span className="font-semibold text-amber-700">
                                            {formatPrice(totales.efectivoTotal)}
                                        </span>
                                    </div>
                                </section>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-5 py-3.5 border-t border-zinc-200 bg-zinc-50 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs text-zinc-600">
                                Presiona Esc o haz clic fuera de la ventana para volver al libro mensual
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveModal('none')}
                                className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 hover:bg-zinc-800 px-3.5 text-xs font-medium text-white transition-colors cursor-pointer"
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
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="charts-modal-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-3 sm:p-6 overflow-y-auto"
                    onClick={() => setActiveModal('none')}
                >
                    <div
                        className="w-full max-w-6xl rounded-lg border border-zinc-200 bg-white shadow-lg overflow-hidden my-auto" // taste-skill-ignore
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="px-5 py-4 border-b border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
                            <div>
                                <h2
                                    id="charts-modal-title"
                                    className="text-base font-semibold text-zinc-950"
                                >
                                    Gráficos estadísticos · {MESES[mes]} {anio}
                                </h2>
                                <p className="text-xs text-zinc-600 mt-0.5">
                                    Evolución diaria de ingresos, comparativa por semanas y comportamiento por día de la semana
                                </p>
                            </div>
                            <div className="flex items-center gap-2 self-end sm:self-auto">
                                <button
                                    type="button"
                                    onClick={() => setActiveModal('breakdown')}
                                    className="inline-flex h-8 items-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 px-3 text-xs font-medium text-zinc-800 hover:text-zinc-950 transition-colors cursor-pointer"
                                >
                                    Ver desglose analítico
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveModal('none')}
                                    aria-label="Cerrar gráficos estadísticos"
                                    className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                >
                                    <XMarkIcon aria-hidden="true" className="size-5" />
                                </button>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <div className="p-4 sm:p-6 max-h-[82svh] overflow-y-auto space-y-5 bg-zinc-50/50">
                            {/* CHART 1: DAILY EVOLUTION BAR CHART */}
                            <section className="rounded-lg border border-zinc-200 bg-white p-5 space-y-4">
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3.5 border-b border-zinc-100">
                                    <div>
                                        <h3 className="text-sm font-semibold text-zinc-950">
                                            Evolución diaria de ingresos (Días 1 al {datos.length})
                                        </h3>
                                        <p className="text-xs text-zinc-600 mt-0.5">
                                            Pasa el cursor sobre cualquier barra para inspeccionar el detalle del día
                                        </p>
                                    </div>

                                    {/* Series Switcher */}
                                    <div className="flex flex-wrap items-center gap-2.5">
                                        {chartSeries === 'canales' && (
                                            <div className="flex items-center gap-3 text-xs text-zinc-600">
                                                <span className="inline-flex items-center gap-1.5">
                                                    <span
                                                        aria-hidden="true"
                                                        className="size-2.5 rounded-xs bg-amber-600"
                                                    />
                                                    Efectivo
                                                </span>
                                                <span className="inline-flex items-center gap-1.5">
                                                    <span
                                                        aria-hidden="true"
                                                        className="size-2.5 rounded-xs bg-emerald-600"
                                                    />
                                                    Digital y BCP
                                                </span>
                                            </div>
                                        )}
                                        <div className="inline-flex h-9 items-center gap-1 rounded-md bg-zinc-100 p-1">
                                            <button
                                                type="button"
                                                onClick={() => setChartSeries('total')}
                                                className={cn(
                                                    'h-7 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer',
                                                    chartSeries === 'total'
                                                        ? 'bg-white text-zinc-950 border border-zinc-200'
                                                        : 'text-zinc-600 hover:text-zinc-950'
                                                )}
                                            >
                                                Total día
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setChartSeries('canales')}
                                                className={cn(
                                                    'h-7 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer',
                                                    chartSeries === 'canales'
                                                        ? 'bg-white text-zinc-950 border border-zinc-200'
                                                        : 'text-zinc-600 hover:text-zinc-950'
                                                )}
                                            >
                                                Efectivo vs. Digital
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setChartSeries('facturado')}
                                                className={cn(
                                                    'h-7 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer',
                                                    chartSeries === 'facturado'
                                                        ? 'bg-white text-zinc-950 border border-zinc-200'
                                                        : 'text-zinc-600 hover:text-zinc-950'
                                                )}
                                            >
                                                Boleta + Factura
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Interactive Day Inspection Bar */}
                                {activeDayObj && (
                                    <div className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 rounded-md bg-zinc-50 border border-zinc-200 text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-0.5 rounded bg-white border border-zinc-200 text-zinc-950 font-medium tabular-nums">
                                                {getDiaSemana(activeDayObj.dia)} {activeDayObj.dia}{' '}
                                                de {MESES[mes]}
                                            </span>
                                            {bestDay?.dia === activeDayObj.dia &&
                                                activeDayObj.totalDia > 0 && (
                                                    <span className="text-amber-800 font-medium">
                                                        · Día pico del mes
                                                    </span>
                                                )}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-4 tabular-nums">
                                            <span className="text-zinc-600">
                                                Total día:{' '}
                                                <strong className="text-zinc-950 font-semibold">
                                                    {formatPrice(activeDayObj.totalDia)}
                                                </strong>
                                            </span>
                                            <span className="text-zinc-600">
                                                Efectivo:{' '}
                                                <strong className="text-amber-700 font-semibold">
                                                    {formatPrice(
                                                        activeDayObj.efectivoConComprobante +
                                                            activeDayObj.efectivoSinComprobante
                                                    )}
                                                </strong>
                                            </span>
                                            <span className="text-zinc-600">
                                                Digital y BCP:{' '}
                                                <strong className="text-emerald-700 font-semibold">
                                                    {formatPrice(
                                                        activeDayObj.tarjeta +
                                                            activeDayObj.yapePlin +
                                                            activeDayObj.bcp
                                                    )}
                                                </strong>
                                            </span>
                                            <span className="text-zinc-600">
                                                Bol + Fact:{' '}
                                                <strong className="text-zinc-950 font-semibold">
                                                    {formatPrice(activeDayObj.sumaBolFact)}
                                                </strong>
                                            </span>
                                        </div>
                                    </div>
                                )}

                                {/* SVG Cartesian Column Chart */}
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
                                                        stroke={isBaseline ? '#a1a1aa' : '#e4e4e7'}
                                                        strokeWidth={isBaseline ? 1.5 : 1}
                                                    />
                                                    <text
                                                        x={60}
                                                        y={y + 4}
                                                        textAnchor="end"
                                                        className="fill-zinc-600 text-xs tabular-nums"
                                                    >
                                                        S/ {tickVal.toLocaleString('es-PE')}
                                                    </text>
                                                </g>
                                            );
                                        })}

                                        {/* Average Active Day Reference Line */}
                                        {promedioActivo > 0 &&
                                            chartSeries !== 'facturado' &&
                                            (() => {
                                                const plotTop = 24;
                                                const plotBottom = 210;
                                                const plotHeight = plotBottom - plotTop;
                                                const ratio = Math.min(
                                                    promedioActivo /
                                                        (statsData.dailyScale.max || 1),
                                                    1
                                                );
                                                const yAvg = plotBottom - ratio * plotHeight;

                                                return (
                                                    <g>
                                                        <line
                                                            x1={68}
                                                            y1={yAvg}
                                                            x2={845}
                                                            y2={yAvg}
                                                            stroke="#71717a"
                                                            strokeWidth={1}
                                                            strokeDasharray="4 4"
                                                        />
                                                        <rect
                                                            x={716}
                                                            y={yAvg - 18}
                                                            width={128}
                                                            height={16}
                                                            rx={3}
                                                            fill="#ffffff"
                                                            stroke="#e4e4e7"
                                                        />
                                                        <text
                                                            x={840}
                                                            y={yAvg - 6}
                                                            textAnchor="end"
                                                            className="fill-zinc-700 text-xs tabular-nums"
                                                        >
                                                            Prom. S/{' '}
                                                            {Math.round(
                                                                promedioActivo
                                                            ).toLocaleString('es-PE')}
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
                                            const x =
                                                plotLeft +
                                                index * stepX +
                                                (stepX - barWidth) / 2;

                                            const maxScale = statsData.dailyScale.max || 1;
                                            const isHovered = hoveredDay === d.dia;
                                            const isPeak =
                                                bestDay?.dia === d.dia && d.totalDia > 0;
                                            const showXLabel =
                                                d.dia === 1 ||
                                                d.dia % 5 === 0 ||
                                                d.dia === datos.length;

                                            if (chartSeries === 'canales') {
                                                const ef =
                                                    d.efectivoConComprobante +
                                                    d.efectivoSinComprobante;
                                                const dig = d.tarjeta + d.yapePlin + d.bcp;
                                                const hEf = (ef / maxScale) * plotHeight;
                                                const hDig = (dig / maxScale) * plotHeight;
                                                const yEf = plotBottom - hEf;
                                                const yDig =
                                                    yEf - hDig - (hEf > 0 && hDig > 0 ? 1 : 0);

                                                return (
                                                    <g
                                                        key={d.dia}
                                                        onMouseEnter={() => setHoveredDay(d.dia)}
                                                        onMouseLeave={() => setHoveredDay(null)}
                                                        className="cursor-pointer"
                                                    >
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
                                                                fill={
                                                                    isHovered
                                                                        ? '#b45309'
                                                                        : '#d97706'
                                                                }
                                                            />
                                                        )}
                                                        {hDig > 0 && (
                                                            <rect
                                                                x={x}
                                                                y={Math.max(yDig, plotTop)}
                                                                width={barWidth}
                                                                height={Math.max(hDig, 2)}
                                                                fill={
                                                                    isHovered
                                                                        ? '#047857'
                                                                        : '#059669'
                                                                }
                                                            />
                                                        )}
                                                        {showXLabel && (
                                                            <text
                                                                x={x + barWidth / 2}
                                                                y={230}
                                                                textAnchor="middle"
                                                                className="fill-zinc-600 text-xs tabular-nums"
                                                            >
                                                                {d.dia}
                                                            </text>
                                                        )}
                                                    </g>
                                                );
                                            }

                                            const val =
                                                chartSeries === 'facturado'
                                                    ? d.sumaBolFact
                                                    : d.totalDia;
                                            const barHeight = (val / maxScale) * plotHeight;
                                            const y = plotBottom - barHeight;
                                            const fillColor =
                                                isPeak && chartSeries === 'total'
                                                    ? isHovered
                                                        ? '#b45309'
                                                        : '#d97706'
                                                    : isHovered
                                                      ? '#047857'
                                                      : '#059669';

                                            return (
                                                <g
                                                    key={d.dia}
                                                    onMouseEnter={() => setHoveredDay(d.dia)}
                                                    onMouseLeave={() => setHoveredDay(null)}
                                                    className="cursor-pointer"
                                                >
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
                                                    {isPeak &&
                                                        chartSeries === 'total' &&
                                                        val > 0 && (
                                                            <text
                                                                x={Math.min(
                                                                    Math.max(
                                                                        x + barWidth / 2,
                                                                        110
                                                                    ),
                                                                    800
                                                                )}
                                                                y={Math.max(y - 6, 14)}
                                                                textAnchor="middle"
                                                                className="fill-amber-800 text-xs font-semibold tabular-nums"
                                                            >
                                                                Pico D{d.dia}
                                                            </text>
                                                        )}
                                                    {showXLabel && (
                                                        <text
                                                            x={x + barWidth / 2}
                                                            y={230}
                                                            textAnchor="middle"
                                                            className="fill-zinc-600 text-xs tabular-nums"
                                                        >
                                                            {d.dia}
                                                        </text>
                                                    )}
                                                </g>
                                            );
                                        })}
                                    </svg>
                                </div>
                            </section>

                            {/* SECONDARY CHARTS ROW: WEEKLY & WEEKDAY PERFORMANCE */}
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                                {/* Chart 2: Rendimiento por Semana */}
                                <section className="rounded-lg border border-zinc-200 bg-white p-5 space-y-4">
                                    <div className="flex items-baseline justify-between pb-3.5 border-b border-zinc-100">
                                        <div>
                                            <h3 className="text-sm font-semibold text-zinc-950">
                                                Recaudación por bloques semanales
                                            </h3>
                                            <p className="text-xs text-zinc-600 mt-0.5">
                                                Comparativa de ingresos acumulados cada 7 días
                                            </p>
                                        </div>
                                        <span className="text-xs text-zinc-600 tabular-nums shrink-0">
                                            {statsData.weeks.length} semanas
                                        </span>
                                    </div>

                                    <div className="space-y-3.5">
                                        {statsData.weeks.map((w) => {
                                            const pctOfMonth =
                                                totales.totalDia > 0
                                                    ? Math.round(
                                                          (w.total / totales.totalDia) * 100
                                                      )
                                                    : 0;
                                            const barWidthPct =
                                                statsData.maxWeekTotal > 0
                                                    ? (w.total / statsData.maxWeekTotal) * 100
                                                    : 0;

                                            return (
                                                <div key={w.label} className="space-y-1.5">
                                                    <div className="flex items-center justify-between text-xs">
                                                        <span className="font-medium text-zinc-900">
                                                            {w.label}
                                                        </span>
                                                        <div className="flex items-center gap-2 tabular-nums">
                                                            <span className="text-zinc-600">
                                                                {pctOfMonth}% del mes
                                                            </span>
                                                            <span className="font-semibold text-zinc-950">
                                                                {formatPrice(w.total)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                                                        {w.total > 0 && (
                                                            <div
                                                                style={{
                                                                    width: `${barWidthPct}%`,
                                                                }}
                                                                className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 ease-out"
                                                            />
                                                        )}
                                                    </div>
                                                    <div className="flex items-center justify-between text-xs text-zinc-600 tabular-nums">
                                                        <span>
                                                            Efectivo: {formatPrice(w.efectivo)}
                                                        </span>
                                                        <span>
                                                            Digital y BCP: {formatPrice(w.digital)}
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>

                                {/* Chart 3: Rendimiento por Día de la Semana */}
                                <section className="rounded-lg border border-zinc-200 bg-white p-5 space-y-4">
                                    <div className="flex items-baseline justify-between pb-3.5 border-b border-zinc-100">
                                        <div>
                                            <h3 className="text-sm font-semibold text-zinc-950">
                                                Comportamiento por día de la semana
                                            </h3>
                                            <p className="text-xs text-zinc-600 mt-0.5">
                                                Recaudación acumulada y media según el día (Lunes a Domingo)
                                            </p>
                                        </div>
                                        <span className="text-xs text-zinc-600 shrink-0">
                                            Frecuencia semanal
                                        </span>
                                    </div>

                                    <div className="space-y-3">
                                        {statsData.weekdayList.map((wd) => {
                                            const barPct =
                                                statsData.maxWeekdayTotal > 0
                                                    ? (wd.total / statsData.maxWeekdayTotal) * 100
                                                    : 0;
                                            const isTopWeekday =
                                                wd.total === statsData.maxWeekdayTotal &&
                                                wd.total > 0;

                                            return (
                                                <div key={wd.label} className="space-y-1.5">
                                                    <div className="flex items-center justify-between text-xs gap-2">
                                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
                                                            <span className="font-medium text-zinc-900 w-20 shrink-0">
                                                                {wd.label}
                                                            </span>
                                                            <span className="text-xs text-zinc-600 tabular-nums">
                                                                ({wd.activeDays}/{wd.count} activos ·
                                                                prom. {formatPrice(wd.promedio)})
                                                            </span>
                                                        </div>
                                                        <span
                                                            className={cn(
                                                                'font-semibold tabular-nums shrink-0',
                                                                isTopWeekday
                                                                    ? 'text-amber-700'
                                                                    : wd.total > 0
                                                                      ? 'text-zinc-950'
                                                                      : 'text-zinc-500'
                                                            )}
                                                        >
                                                            {formatPrice(wd.total)}
                                                        </span>
                                                    </div>
                                                    <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
                                                        {wd.total > 0 && (
                                                            <div
                                                                style={{ width: `${barPct}%` }}
                                                                className={cn(
                                                                    'h-full rounded-full transition-[width] duration-300 ease-out',
                                                                    isTopWeekday
                                                                        ? 'bg-amber-500'
                                                                        : 'bg-zinc-400'
                                                                )}
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="px-5 py-3.5 border-t border-zinc-200 bg-zinc-50 flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs text-zinc-600">
                                Presiona Esc o haz clic fuera de la ventana para cerrar los gráficos
                            </span>
                            <button
                                type="button"
                                onClick={() => setActiveModal('none')}
                                className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 hover:bg-zinc-800 px-3.5 text-xs font-medium text-white transition-colors cursor-pointer"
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

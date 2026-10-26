'use client';

import React, { useRef, useMemo } from 'react';
import { Icon } from '@iconify/react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import formatPrice from '@/lib/format-price';
import type { DatosDiaCaja } from '@/server/actions/caja/get-caja-mensual-action';

gsap.registerPlugin(useGSAP);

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

const TablaMensual: React.FC<TablaMensualProps> = ({ datos, mes, anio, isLoading }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const tableRef = useRef<HTMLDivElement>(null);
    const summaryRef = useRef<HTMLDivElement>(null);

    // GSAP entrance animation for header and table
    // useGSAP(
    //     () => {
    //         if (!containerRef.current) return;

    //         // Animate the header
    //         gsap.fromTo(
    //             '.tabla-header',
    //             { opacity: 0, y: -20 },
    //             { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }
    //         );

    //         // Animate summary cards with stagger
    //         const summaryCards = containerRef.current.querySelectorAll('.summary-card');
    //         if (summaryCards.length > 0) {
    //             gsap.fromTo(
    //                 summaryCards,
    //                 { opacity: 0, y: 20, scale: 0.96 },
    //                 {
    //                     opacity: 1,
    //                     y: 0,
    //                     scale: 1,
    //                     duration: 0.45,
    //                     stagger: 0.06,
    //                     ease: 'power2.out',
    //                     delay: 0.15,
    //                 }
    //             );
    //         }

    //         // Animate table rows with stagger
    //         const rows = containerRef.current.querySelectorAll('.table-row');
    //         if (rows.length > 0) {
    //             gsap.fromTo(
    //                 rows,
    //                 { opacity: 0, x: -12 },
    //                 {
    //                     opacity: 1,
    //                     x: 0,
    //                     duration: 0.3,
    //                     stagger: 0.02,
    //                     ease: 'power2.out',
    //                     delay: 0.3,
    //                 }
    //             );
    //         }

    //         // Animate the totals row
    //         gsap.fromTo(
    //             '.totals-row',
    //             { opacity: 0, y: 10 },
    //             { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', delay: 0.8 }
    //         );
    //     },
    //     { dependencies: [datos, mes, anio], scope: containerRef }
    // );

    // Compute totals
    const totales = useMemo(() => {
        return datos.reduce(
            (acc, d) => ({
                tarjeta: acc.tarjeta + d.tarjeta,
                yapePlin: acc.yapePlin + d.yapePlin,
                efectivoConComprobante: acc.efectivoConComprobante + d.efectivoConComprobante,
                sumaBolFact: acc.sumaBolFact + d.sumaBolFact,
                bcp: acc.bcp + d.bcp,
                efectivoSinComprobante: acc.efectivoSinComprobante + d.efectivoSinComprobante,
                totalDia: acc.totalDia + d.totalDia,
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
    }, [totales, diasConIngreso]);

    if (isLoading) {
        return (
            <div ref={containerRef} className="flex flex-col items-center justify-center py-24 space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center">
                    <Icon icon="solar:refresh-circle-bold-duotone" className="w-6 h-6 text-lime-400 animate-spin" />
                </div>
                <p className="text-sm font-semibold text-zinc-300">Cargando datos del mes...</p>
                <p className="text-xs text-zinc-500">Consolidando ingresos de {MESES[mes]} {anio}</p>
            </div>
        );
    }

    if (datos.length === 0) {
        return (
            <div ref={containerRef} className="flex flex-col items-center justify-center py-24 space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center">
                    <Icon icon="solar:calendar-minimalistic-bold-duotone" className="w-7 h-7 text-zinc-500" />
                </div>
                <p className="text-sm font-semibold text-zinc-300">Sin datos disponibles</p>
                <p className="text-xs text-zinc-500">
                    No se encontraron registros para {MESES[mes]} {anio}
                </p>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="space-y-6">
            {/* HEADER */}
            <div className="tabla-header rounded-3xl bg-linear-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-zinc-800/80 p-5 md:p-6 backdrop-blur-xl shadow-xl">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
                            <Icon icon="solar:calendar-bold-duotone" className="w-6 h-6" />
                        </div>
                        <div>
                            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                                Reporte Mensual — {MESES[mes]} {anio}
                            </h2>
                            <p className="text-xs text-zinc-400 mt-0.5">
                                Consolidado diario de ingresos por método de pago y comprobante
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-lime-500/10 border border-lime-500/30 text-lime-400 text-xs font-bold uppercase tracking-wider">
                            <span className="w-2 h-2 rounded-full bg-lime-400 animate-pulse" />
                            {datos.length} días
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                            {diasConIngreso} con ingresos
                        </span>
                    </div>
                </div>
            </div>

            {/* SUMMARY BENTO CARDS */}
            <div ref={summaryRef} className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Total Mensual */}
                <div className="summary-card col-span-2 md:col-span-1 relative overflow-hidden rounded-2xl bg-linear-to-br from-zinc-900 to-emerald-950/40 border border-emerald-500/30 p-5 group hover:border-emerald-500/50 transition-all duration-300">
                    <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-500/20 transition-all" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">Total Mensual</span>
                    <p className="text-2xl font-black text-white mt-1 tracking-tight">{formatPrice(totales.totalDia)}</p>
                    <p className="text-[11px] text-zinc-500 mt-1">Suma de todos los días</p>
                </div>

                {/* Mejor día */}
                <div className="summary-card relative overflow-hidden rounded-2xl bg-zinc-900/90 border border-zinc-800 p-5 group hover:border-amber-500/40 transition-all duration-300">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">Mejor Día</span>
                    {bestDay && bestDay.totalDia > 0 ? (
                        <>
                            <p className="text-2xl font-black text-white mt-1 tracking-tight">{formatPrice(bestDay.totalDia)}</p>
                            <p className="text-[11px] text-zinc-500 mt-1">Día {bestDay.dia} de {MESES[mes]}</p>
                        </>
                    ) : (
                        <p className="text-sm text-zinc-500 mt-2">Sin datos</p>
                    )}
                </div>

                {/* Promedio diario activo */}
                <div className="summary-card relative overflow-hidden rounded-2xl bg-zinc-900/90 border border-zinc-800 p-5 group hover:border-sky-500/40 transition-all duration-300">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-sky-400">Promedio / Día Activo</span>
                    <p className="text-2xl font-black text-white mt-1 tracking-tight">{formatPrice(promedioActivo)}</p>
                    <p className="text-[11px] text-zinc-500 mt-1">{diasConIngreso} días con operación</p>
                </div>

                {/* Bol + Fact vs Sin Comprobante */}
                <div className="summary-card relative overflow-hidden rounded-2xl bg-zinc-900/90 border border-zinc-800 p-5 group hover:border-purple-500/40 transition-all duration-300">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-purple-400">Bol + Fact Total</span>
                    <p className="text-2xl font-black text-white mt-1 tracking-tight">{formatPrice(totales.sumaBolFact)}</p>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-[11px] text-zinc-500">Sin comp.</span>
                        <span className="text-[11px] font-bold text-amber-400">{formatPrice(totales.efectivoSinComprobante)}</span>
                    </div>
                </div>
            </div>

            {/* TABLE */}
            <div ref={tableRef} className="rounded-3xl bg-zinc-900/90 border border-zinc-800/80 backdrop-blur-xl shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse min-w-[900px]">
                        <thead>
                            <tr className="border-b border-zinc-800 bg-zinc-950/60 text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
                                <th className="py-3.5 px-4 sticky left-0 bg-zinc-950/95 z-10 backdrop-blur-sm">
                                    <div className="flex items-center gap-1.5">
                                        <Icon icon="solar:calendar-date-bold-duotone" className="w-3.5 h-3.5 text-lime-400" />
                                        Día
                                    </div>
                                </th>
                                <th className="py-3.5 px-3 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <Icon icon="solar:card-bold-duotone" className="w-3.5 h-3.5 text-blue-400" />
                                        Tarjeta
                                    </div>
                                </th>
                                <th className="py-3.5 px-3 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <Icon icon="solar:smartphone-bold-duotone" className="w-3.5 h-3.5 text-purple-400" />
                                        Yape / Plin
                                    </div>
                                </th>
                                <th className="py-3.5 px-3 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <Icon icon="solar:document-text-bold-duotone" className="w-3.5 h-3.5 text-teal-400" />
                                        Efect. con Bol/Fact
                                    </div>
                                </th>
                                <th className="py-3.5 px-3 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <Icon icon="solar:bill-list-bold-duotone" className="w-3.5 h-3.5 text-emerald-400" />
                                        Σ Bol + Fact
                                    </div>
                                </th>
                                <th className="py-3.5 px-3 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <Icon icon="solar:safe-square-bold-duotone" className="w-3.5 h-3.5 text-sky-400" />
                                        BCP(Deposito)
                                    </div>
                                </th>
                                <th className="py-3.5 px-3 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <Icon icon="solar:wallet-money-bold-duotone" className="w-3.5 h-3.5 text-amber-400" />
                                        Efect. sin Comp.
                                    </div>
                                </th>
                                <th className="py-3.5 px-4 text-right">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <Icon icon="solar:chart-2-bold-duotone" className="w-3.5 h-3.5 text-lime-400" />
                                        Total Día
                                    </div>
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/40">
                            {datos.map((dia) => {
                                const weekend = isWeekend(dia.dia);
                                const today = isToday(dia.dia);
                                const isBest = bestDay?.dia === dia.dia && dia.totalDia > 0;
                                const hasData = dia.totalDia > 0;

                                return (
                                    <tr
                                        key={dia.dia}
                                        className={`table-row transition-colors ${today
                                            ? 'bg-lime-500/5 hover:bg-lime-500/10 border-l-2 border-l-lime-400'
                                            : weekend
                                                ? 'bg-zinc-950/30 hover:bg-zinc-800/30'
                                                : 'hover:bg-zinc-800/40'
                                            } ${!hasData ? 'opacity-40' : ''}`}
                                    >
                                        {/* Día */}
                                        <td className="py-3 px-4 sticky left-0 bg-zinc-900/95 z-10 backdrop-blur-sm">
                                            <div className="flex items-center gap-2.5">
                                                <span className={`inline-flex items-center justify-center w-8 h-8 rounded-xl text-xs font-black ${today
                                                    ? 'bg-lime-400 text-zinc-950 shadow-md shadow-lime-400/30'
                                                    : weekend
                                                        ? 'bg-zinc-800 text-zinc-400 border border-zinc-700/60'
                                                        : 'bg-zinc-800/60 text-zinc-300 border border-zinc-700/40'
                                                    }`}>
                                                    {dia.dia}
                                                </span>
                                                <div className="flex flex-col">
                                                    <span className={`text-[11px] font-bold ${today ? 'text-lime-400' : weekend ? 'text-zinc-500' : 'text-zinc-400'
                                                        }`}>
                                                        {getDiaSemana(dia.dia)}
                                                    </span>
                                                    {today && (
                                                        <span className="text-[9px] font-bold text-lime-400 uppercase tracking-widest">Hoy</span>
                                                    )}
                                                    {isBest && !today && (
                                                        <span className="text-[9px] font-bold text-amber-400 uppercase tracking-widest flex items-center gap-0.5">
                                                            <Icon icon="solar:star-bold" className="w-2.5 h-2.5" />
                                                            Mejor
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        {/* Tarjeta */}
                                        <td className="py-3 px-3 text-right">
                                            <span className={`font-mono text-xs font-semibold ${dia.tarjeta > 0 ? 'text-blue-400' : 'text-zinc-600'}`}>
                                                {dia.tarjeta > 0 ? formatPrice(dia.tarjeta) : '—'}
                                            </span>
                                        </td>

                                        {/* Yape / Plin */}
                                        <td className="py-3 px-3 text-right">
                                            <span className={`font-mono text-xs font-semibold ${dia.yapePlin > 0 ? 'text-purple-400' : 'text-zinc-600'}`}>
                                                {dia.yapePlin > 0 ? formatPrice(dia.yapePlin) : '—'}
                                            </span>
                                        </td>

                                        {/* Efectivo con Boleta/Factura */}
                                        <td className="py-3 px-3 text-right">
                                            <span className={`font-mono text-xs font-semibold ${dia.efectivoConComprobante > 0 ? 'text-teal-400' : 'text-zinc-600'}`}>
                                                {dia.efectivoConComprobante > 0 ? formatPrice(dia.efectivoConComprobante) : '—'}
                                            </span>
                                        </td>

                                        {/* Suma Boleta + Factura */}
                                        <td className="py-3 px-3 text-right">
                                            <span className={`font-mono text-xs font-bold ${dia.sumaBolFact > 0 ? 'text-emerald-400' : 'text-zinc-600'}`}>
                                                {dia.sumaBolFact > 0 ? formatPrice(dia.sumaBolFact) : '—'}
                                            </span>
                                        </td>

                                        {/* BCP */}
                                        <td className="py-3 px-3 text-right">
                                            <span className={`font-mono text-xs font-semibold ${dia.bcp > 0 ? 'text-sky-400' : 'text-zinc-600'}`}>
                                                {dia.bcp > 0 ? formatPrice(dia.bcp) : '—'}
                                            </span>
                                        </td>

                                        {/* Efectivo sin Comprobante */}
                                        <td className="py-3 px-3 text-right">
                                            <span className={`font-mono text-xs font-semibold ${dia.efectivoSinComprobante > 0 ? 'text-amber-400' : 'text-zinc-600'}`}>
                                                {dia.efectivoSinComprobante > 0 ? formatPrice(dia.efectivoSinComprobante) : '—'}
                                            </span>
                                        </td>

                                        {/* Total Día */}
                                        <td className="py-3 px-4 text-right">
                                            <span className={`font-mono text-sm font-black ${dia.totalDia > 0
                                                ? isBest
                                                    ? 'text-amber-300'
                                                    : 'text-white'
                                                : 'text-zinc-600'
                                                }`}>
                                                {dia.totalDia > 0 ? formatPrice(dia.totalDia) : '—'}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>

                        {/* TOTALS ROW */}
                        <tfoot>
                            <tr className="totals-row border-t-2 border-lime-500/30 bg-linear-to-r from-zinc-950 via-zinc-900 to-zinc-950">
                                <td className="py-4 px-4 sticky left-0 bg-zinc-950/95 z-10 backdrop-blur-sm">
                                    <div className="flex items-center gap-2">
                                        <div className="p-1.5 rounded-lg bg-lime-500/20 text-lime-400">
                                            <Icon icon="solar:calculator-bold-duotone" className="w-4 h-4" />
                                        </div>
                                        <span className="text-xs font-extrabold text-lime-400 uppercase tracking-wider">
                                            Totales
                                        </span>
                                    </div>
                                </td>
                                <td className="py-4 px-3 text-right">
                                    <span className="font-mono text-xs font-extrabold text-blue-300">
                                        {formatPrice(totales.tarjeta)}
                                    </span>
                                </td>
                                <td className="py-4 px-3 text-right">
                                    <span className="font-mono text-xs font-extrabold text-purple-300">
                                        {formatPrice(totales.yapePlin)}
                                    </span>
                                </td>
                                <td className="py-4 px-3 text-right">
                                    <span className="font-mono text-xs font-extrabold text-teal-300">
                                        {formatPrice(totales.efectivoConComprobante)}
                                    </span>
                                </td>
                                <td className="py-4 px-3 text-right">
                                    <span className="font-mono text-xs font-extrabold text-emerald-300">
                                        {formatPrice(totales.sumaBolFact)}
                                    </span>
                                </td>
                                <td className="py-4 px-3 text-right">
                                    <span className="font-mono text-xs font-extrabold text-sky-300">
                                        {formatPrice(totales.bcp)}
                                    </span>
                                </td>
                                <td className="py-4 px-3 text-right">
                                    <span className="font-mono text-xs font-extrabold text-amber-300">
                                        {formatPrice(totales.efectivoSinComprobante)}
                                    </span>
                                </td>
                                <td className="py-4 px-4 text-right">
                                    <span className="font-mono text-base font-black text-lime-400">
                                        {formatPrice(totales.totalDia)}
                                    </span>
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            {/* DISTRIBUTION FOOTER BAR */}
            <div className="rounded-2xl bg-zinc-900/80 border border-zinc-800/60 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 mb-3">
                    Distribución por Método de Pago
                </p>
                <div className="flex flex-wrap gap-3">
                    {[
                        { label: 'Tarjeta', value: totales.tarjeta, color: 'bg-blue-500', textColor: 'text-blue-400' },
                        { label: 'Yape / Plin', value: totales.yapePlin, color: 'bg-purple-500', textColor: 'text-purple-400' },
                        { label: 'Efect. c/ Bol/Fact', value: totales.efectivoConComprobante, color: 'bg-teal-500', textColor: 'text-teal-400' },
                        { label: 'BCP', value: totales.bcp, color: 'bg-sky-500', textColor: 'text-sky-400' },
                        { label: 'Efect. sin Comp.', value: totales.efectivoSinComprobante, color: 'bg-amber-500', textColor: 'text-amber-400' },
                    ].map((item) => {
                        const pct = totales.totalDia > 0 ? Math.round((item.value / totales.totalDia) * 100) : 0;
                        return (
                            <div key={item.label} className="flex items-center gap-2 bg-zinc-800/40 border border-zinc-700/40 rounded-xl px-3 py-2">
                                <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                                <span className="text-[11px] font-semibold text-zinc-400">{item.label}</span>
                                <span className={`text-[11px] font-bold ${item.textColor}`}>{pct}%</span>
                                <span className="text-[11px] font-semibold text-zinc-500">{formatPrice(item.value)}</span>
                            </div>
                        );
                    })}
                </div>

                {/* Progress bar */}
                {totales.totalDia > 0 && (
                    <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden flex mt-3">
                        {[
                            { value: totales.tarjeta, color: 'bg-blue-500' },
                            { value: totales.yapePlin, color: 'bg-purple-500' },
                            { value: totales.efectivoConComprobante, color: 'bg-teal-500' },
                            { value: totales.bcp, color: 'bg-sky-500' },
                            { value: totales.efectivoSinComprobante, color: 'bg-amber-500' },
                        ].map((seg, i) => {
                            const pct = Math.max((seg.value / totales.totalDia) * 100, seg.value > 0 ? 2 : 0);
                            return (
                                <div
                                    key={i}
                                    style={{ width: `${pct}%` }}
                                    className={`h-full ${seg.color} transition-all duration-500`}
                                />
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default TablaMensual;

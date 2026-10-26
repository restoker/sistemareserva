'use client';

import { Alquileres, Caja, Egresos, Ingresos, Recojo, Venta } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import React, { useMemo, useState } from 'react';
import ModalCerrarCaja from './ModalCerrarCaja';
import { Icon } from '@iconify/react';

interface IProps {
    caja: Caja;
    egresos: Egresos[];
    otrosIngresos: Ingresos[];
    ingresosVenta: Ingresos[];
    alquileres: Alquileres[];
    ventas: Venta[];
    recojos: Recojo[];
    ingresosAdelantosAlquiler: Ingresos[];
}

const CurrentCajaState = ({
    caja,
    egresos,
    otrosIngresos,
    ingresosVenta,
    alquileres,
    ventas,
    recojos,
    ingresosAdelantosAlquiler,
}: IProps) => {
    const [closemodal, setClosemodal] = useState(false);

    // Pure memoized financial calculations incorporating room advances
    const metrics = useMemo(() => {
        let plin = 0;
        let yape = 0;
        let tarjeta = 0;
        let deposito = 0;
        let efectivo = 0;

        const processPayment = (nombre?: string | null, monto: number = 0) => {
            if (!nombre || !monto) return;
            const lower = nombre.toLowerCase();
            if (lower.includes('plin')) {
                plin += monto;
            } else if (lower.includes('yape')) {
                yape += monto;
            } else if (lower.includes('tarjeta') || lower.includes('card') || lower.includes('pos')) {
                tarjeta += monto;
            } else if (lower.includes('deposito') || lower.includes('depósito') || lower.includes('transferencia') || lower.includes('bcp')) {
                deposito += monto;
            } else if (lower.includes('efectivo') || lower.includes('cash')) {
                efectivo += monto;
            } else {
                efectivo += monto;
            }
        };

        let otrosIngresosTotal = 0;
        otrosIngresos.forEach((ing) => {
            otrosIngresosTotal += ing.monto;
            processPayment(ing.tipoPago?.nombre, ing.monto);
        });

        let ingresosVentaTotal = 0;
        ingresosVenta.forEach((ing) => {
            ingresosVentaTotal += ing.monto;
            processPayment(ing.tipoPago?.nombre, ing.monto);
        });

        let alquileresTotal = 0;
        alquileres.forEach((alq) => {
            alquileresTotal += alq.recivio;
            processPayment(alq.tipoPago?.nombre, alq.recivio);
        });

        let adelantoAlquilerTotal = 0;
        ingresosAdelantosAlquiler.forEach((ing) => {
            adelantoAlquilerTotal += ing.monto;
            processPayment(ing.tipoPago?.nombre, ing.monto);
        });

        let recojosTotal = 0;
        recojos.forEach((rec) => {
            recojosTotal += rec.precio;
            processPayment(rec.tipoPagoRecojo?.nombre, rec.precio);
        });

        let egresosTotal = 0;
        egresos.forEach((eg) => {
            egresosTotal += eg.monto;
        });

        const totalIngresos = otrosIngresosTotal + ingresosVentaTotal + alquileresTotal + recojosTotal + adelantoAlquilerTotal;
        const saldoFinal = caja.montoApertura + totalIngresos - egresosTotal;
        const efectivoEnCaja = caja.montoApertura + efectivo - egresosTotal;
        const pagosDigitales = yape + plin + tarjeta + deposito;

        const totalFlujo = totalIngresos || 1;
        const pctEfectivo = Math.round((efectivo / totalFlujo) * 100);
        const pctDigital = Math.round((pagosDigitales / totalFlujo) * 100);
        const pctYape = Math.round((yape / totalFlujo) * 100);
        const pctPlin = Math.round((plin / totalFlujo) * 100);
        const pctTarjeta = Math.round((tarjeta / totalFlujo) * 100);
        const pctDeposito = Math.round((deposito / totalFlujo) * 100);

        const pctAlquileres = Math.round((alquileresTotal / totalFlujo) * 100);
        const pctAdelantos = Math.round((adelantoAlquilerTotal / totalFlujo) * 100);
        const pctVentas = Math.round((ingresosVentaTotal / totalFlujo) * 100);
        const pctOtros = Math.round(((otrosIngresosTotal + recojosTotal) / totalFlujo) * 100);

        return {
            montoApertura: caja.montoApertura,
            otrosIngresosTotal,
            ingresosVentaTotal,
            alquileresTotal,
            adelantoAlquilerTotal,
            recojosTotal,
            egresosTotal,
            totalIngresos,
            saldoFinal,
            efectivo,
            efectivoEnCaja,
            pagosDigitales,
            plin,
            yape,
            tarjeta,
            deposito,
            pctEfectivo,
            pctDigital,
            pctYape,
            pctPlin,
            pctTarjeta,
            pctDeposito,
            pctAlquileres,
            pctAdelantos,
            pctVentas,
            pctOtros,
            cantAlquileres: alquileres.length,
            cantAdelantos: ingresosAdelantosAlquiler.length,
            cantVentas: ventas.length,
            cantOtrosIngresos: otrosIngresos.length,
            cantEgresos: egresos.length,
            cantRecojos: recojos.length,
            totalOperaciones: alquileres.length + ingresosAdelantosAlquiler.length + ventas.length + otrosIngresos.length + recojos.length,
        };
    }, [caja.montoApertura, otrosIngresos, ingresosVenta, alquileres, ingresosAdelantosAlquiler, recojos, egresos, ventas]);

    const fechaFormateada = useMemo(() => {
        if (!caja.fechaApertura) return { fecha: 'N/A', hora: 'N/A' };
        const dateObj = new Date(caja.fechaApertura);
        return {
            fecha: dateObj.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }),
            hora: dateObj.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true }),
        };
    }, [caja.fechaApertura]);

    const tiempoTranscurrido = useMemo(() => {
        if (!caja.fechaApertura) return null;
        const diffMs = Date.now() - new Date(caja.fechaApertura).getTime();
        if (diffMs < 0) return null;
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        if (hours === 0) return `${minutes} min`;
        return `${hours}h ${minutes}m`;
    }, [caja.fechaApertura]);

    const cajeroNombre = useMemo(() => {
        if (!caja.usuario) return 'Operador no asignado';
        return `${caja.usuario.name ?? ''} ${caja.usuario.lastname ?? ''}`.trim() || 'Operador';
    }, [caja.usuario]);

    return (
        <div className="w-full max-w-7xl mx-auto space-y-6 p-3 sm:p-5 md:p-6 text-stone-100 font-sans">
            <ModalCerrarCaja
                open={closemodal}
                setOpen={setClosemodal}
                idCaja={caja.id}
                monto={metrics.saldoFinal}
            />

            {/* COMMAND BAR & SESSION STATUS */}
            <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4 sm:p-5 backdrop-blur-sm">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                Turno Activo
                            </span>
                            <span className="text-xs text-stone-400 font-mono">
                                Apertura: {fechaFormateada.fecha} • {fechaFormateada.hora}
                            </span>
                            {tiempoTranscurrido && (
                                <span className="text-xs text-stone-400 font-mono hidden sm:inline">
                                    • {tiempoTranscurrido} en servicio
                                </span>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
                            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                                Control de Caja
                            </h1>
                            <span className="text-sm text-stone-400 flex items-center gap-1.5">
                                <Icon icon="solar:user-circle-linear" className="w-4 h-4 text-stone-400" />
                                <span>Cajero:</span>
                                <span className="font-medium text-stone-200">{cajeroNombre}</span>
                            </span>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setClosemodal(true)}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-medium text-sm tracking-wide shadow-xs border border-rose-500/30 transition-colors cursor-pointer"
                        >
                            <Icon icon="solar:lock-keyhole-bold" className="w-4 h-4" />
                            <span>Cerrar Caja</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* PRIMARY FINANCIAL METRICS - HAIRLINE GRID */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-px bg-stone-800 rounded-xl overflow-hidden border border-stone-800">
                {/* 1. LEAD FIGURE: SALDO TOTAL ESTIMADO */}
                <div className="bg-stone-900/90 p-5 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-stone-400">
                                Balance Total en Libros
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Contable
                            </span>
                        </div>
                        <p className="text-3xl sm:text-4xl font-mono tabular-nums font-bold text-white tracking-tight">
                            {formatPrice(metrics.saldoFinal)}
                        </p>
                    </div>
                    <div className="pt-2 border-t border-stone-800/80 text-[11px] text-stone-400 flex items-center justify-between font-mono">
                        <span>Apertura + Ingresos − Egresos</span>
                        <span className="text-stone-300 font-semibold">{metrics.totalOperaciones} ops</span>
                    </div>
                </div>

                {/* 2. CASH IN HAND (PHYSICAL DRAWER RECONCILIATION) */}
                <div className="bg-stone-900/90 p-5 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-amber-400">
                                Efectivo en Caja
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                                Físico
                            </span>
                        </div>
                        <p className="text-3xl sm:text-4xl font-mono tabular-nums font-bold text-amber-400 tracking-tight">
                            {formatPrice(metrics.efectivoEnCaja)}
                        </p>
                    </div>
                    <div className="pt-2 border-t border-stone-800/80 text-[11px] text-stone-400 flex items-center justify-between font-mono">
                        <span>Cobrado Cash:</span>
                        <span className="text-amber-300 font-medium">+{formatPrice(metrics.efectivo)}</span>
                    </div>
                </div>

                {/* 3. DIGITAL PAYMENTS TOTAL */}
                <div className="bg-stone-900/90 p-5 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-stone-400">
                                Recaudación Digital
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                                Bancario
                            </span>
                        </div>
                        <p className="text-3xl sm:text-4xl font-mono tabular-nums font-bold text-stone-100 tracking-tight">
                            {formatPrice(metrics.pagosDigitales)}
                        </p>
                    </div>
                    <div className="pt-2 border-t border-stone-800/80 text-[11px] text-stone-400 flex items-center justify-between font-mono">
                        <span>Yape, Plin, POS y Depósitos:</span>
                        <span className="text-indigo-300 font-medium">{metrics.pctDigital}% del flujo</span>
                    </div>
                </div>

                {/* 4. TOTAL EXPENSES (SALIDAS) */}
                <div className="bg-stone-900/90 p-5 flex flex-col justify-between space-y-3">
                    <div className="space-y-1">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium uppercase tracking-wider text-rose-400">
                                Total Egresos
                            </span>
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                {metrics.cantEgresos} salidas
                            </span>
                        </div>
                        <p className="text-3xl sm:text-4xl font-mono tabular-nums font-bold text-rose-400 tracking-tight">
                            -{formatPrice(metrics.egresosTotal)}
                        </p>
                    </div>
                    <div className="pt-2 border-t border-stone-800/80 text-[11px] text-stone-400 flex items-center justify-between font-mono">
                        <span>Monto de apertura:</span>
                        <span className="text-stone-300 font-medium">{formatPrice(metrics.montoApertura)}</span>
                    </div>
                </div>
            </div>

            {/* AUDIT EQUATION LEDGER BAR */}
            <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-3 sm:p-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-stone-400">
                        <Icon icon="solar:calculator-minimalistic-linear" className="w-4 h-4 text-stone-400" />
                        <span className="font-semibold uppercase tracking-wider text-[11px]">Cuadre de Turno:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-stone-800/80 border border-stone-700/50">
                            <span className="text-stone-400 text-[11px]">Apertura</span>
                            <span className="font-semibold text-stone-200">{formatPrice(metrics.montoApertura)}</span>
                        </div>

                        <span className="text-stone-500 font-bold">+</span>

                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-stone-800/80 border border-stone-700/50">
                            <span className="text-stone-400 text-[11px]">Ingresos</span>
                            <span className="font-semibold text-emerald-400">+{formatPrice(metrics.totalIngresos)}</span>
                        </div>

                        <span className="text-stone-500 font-bold">−</span>

                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-stone-800/80 border border-stone-700/50">
                            <span className="text-stone-400 text-[11px]">Egresos</span>
                            <span className="font-semibold text-rose-400">-{formatPrice(metrics.egresosTotal)}</span>
                        </div>

                        <span className="text-stone-500 font-bold">=</span>

                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-stone-800 border border-stone-600/60 text-white font-bold">
                            <span className="text-stone-300 text-[11px]">Saldo</span>
                            <span className="text-emerald-300">{formatPrice(metrics.saldoFinal)}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* TWO-COLUMN ANALYTICAL BREAKDOWN */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* COLUMN 1: PAYMENT CHANNELS MIX */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-stone-800 gap-2">
                        <div className="space-y-0.5">
                            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
                                Canales de Pago
                            </h2>
                            <p className="text-xs text-stone-400">
                                Distribución de fondos cobrados en el turno
                            </p>
                        </div>
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-stone-800 border border-stone-700/60 text-stone-300 self-start sm:self-auto">
                            Total: {formatPrice(metrics.totalIngresos)}
                        </span>
                    </div>

                    {/* PROPORTIONAL SEGMENTED BAR */}
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between text-xs text-stone-400 font-mono gap-1">
                            <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-amber-400" />
                                Efectivo: <strong className="text-stone-200">{metrics.pctEfectivo}%</strong>
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-indigo-400" />
                                Digital: <strong className="text-stone-200">{metrics.pctDigital}%</strong>
                            </span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-stone-800 overflow-hidden flex">
                            <div
                                style={{ width: `${Math.max(metrics.pctEfectivo, metrics.totalIngresos ? 2 : 0)}%` }}
                                className="h-full bg-amber-400 transition-all duration-300"
                                title={`Efectivo: ${metrics.pctEfectivo}%`}
                            />
                            <div
                                style={{ width: `${Math.max(metrics.pctDigital, metrics.totalIngresos ? 2 : 0)}%` }}
                                className="h-full bg-indigo-400 transition-all duration-300"
                                title={`Digital: ${metrics.pctDigital}%`}
                            />
                        </div>
                    </div>

                    {/* CHANNELS LIST - ADAPTIVE LIST WITH PROPORTIONAL FILLS */}
                    <div className="space-y-2">
                        {/* CASH */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-stone-800/80 bg-stone-900/80 hover:border-stone-700/60 transition-colors flex items-center justify-between gap-3">
                            <div
                                className="absolute left-0 top-0 bottom-0 bg-amber-400/5 pointer-events-none transition-all duration-300"
                                style={{ width: `${metrics.pctEfectivo}%` }}
                            />
                            <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                <span className="w-2 h-2 rounded-full shrink-0 bg-amber-400" />
                                <div className="min-w-0">
                                    <span className="text-xs sm:text-sm font-medium text-stone-200 block truncate">
                                        Efectivo
                                    </span>
                                    <span className="text-[11px] text-stone-400 font-mono block">
                                        Gaveta física
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 text-right shrink-0">
                                <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-amber-400 block">
                                    {formatPrice(metrics.efectivo)}
                                </span>
                                <span className="text-[10px] text-stone-400 font-mono block">
                                    {metrics.pctEfectivo}% del flujo
                                </span>
                            </div>
                        </div>

                        {/* YAPE */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-stone-800/80 bg-stone-900/80 hover:border-stone-700/60 transition-colors flex items-center justify-between gap-3">
                            <div
                                className="absolute left-0 top-0 bottom-0 bg-purple-400/5 pointer-events-none transition-all duration-300"
                                style={{ width: `${metrics.pctYape}%` }}
                            />
                            <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                <span className="w-2 h-2 rounded-full shrink-0 bg-purple-400" />
                                <div className="min-w-0">
                                    <span className="text-xs sm:text-sm font-medium text-stone-200 block truncate">
                                        Yape
                                    </span>
                                    <span className="text-[11px] text-stone-400 font-mono block">
                                        Billetera móvil
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 text-right shrink-0">
                                <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-purple-300 block">
                                    {formatPrice(metrics.yape)}
                                </span>
                                <span className="text-[10px] text-stone-400 font-mono block">
                                    {metrics.pctYape}% del flujo
                                </span>
                            </div>
                        </div>

                        {/* PLIN */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-stone-800/80 bg-stone-900/80 hover:border-stone-700/60 transition-colors flex items-center justify-between gap-3">
                            <div
                                className="absolute left-0 top-0 bottom-0 bg-cyan-400/5 pointer-events-none transition-all duration-300"
                                style={{ width: `${metrics.pctPlin}%` }}
                            />
                            <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                <span className="w-2 h-2 rounded-full shrink-0 bg-cyan-400" />
                                <div className="min-w-0">
                                    <span className="text-xs sm:text-sm font-medium text-stone-200 block truncate">
                                        Plin
                                    </span>
                                    <span className="text-[11px] text-stone-400 font-mono block">
                                        Billetera móvil
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 text-right shrink-0">
                                <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-cyan-300 block">
                                    {formatPrice(metrics.plin)}
                                </span>
                                <span className="text-[10px] text-stone-400 font-mono block">
                                    {metrics.pctPlin}% del flujo
                                </span>
                            </div>
                        </div>

                        {/* CARD / POS */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-stone-800/80 bg-stone-900/80 hover:border-stone-700/60 transition-colors flex items-center justify-between gap-3">
                            <div
                                className="absolute left-0 top-0 bottom-0 bg-sky-400/5 pointer-events-none transition-all duration-300"
                                style={{ width: `${metrics.pctTarjeta}%` }}
                            />
                            <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                <span className="w-2 h-2 rounded-full shrink-0 bg-sky-400" />
                                <div className="min-w-0">
                                    <span className="text-xs sm:text-sm font-medium text-stone-200 block truncate">
                                        Tarjeta / POS
                                    </span>
                                    <span className="text-[11px] text-stone-400 font-mono block">
                                        Terminal bancario
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 text-right shrink-0">
                                <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-sky-300 block">
                                    {formatPrice(metrics.tarjeta)}
                                </span>
                                <span className="text-[10px] text-stone-400 font-mono block">
                                    {metrics.pctTarjeta}% del flujo
                                </span>
                            </div>
                        </div>

                        {/* DEPOSITO / TRANSFERENCIA */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-stone-800/80 bg-stone-900/80 hover:border-stone-700/60 transition-colors flex items-center justify-between gap-3">
                            <div
                                className="absolute left-0 top-0 bottom-0 bg-teal-400/5 pointer-events-none transition-all duration-300"
                                style={{ width: `${metrics.pctDeposito}%` }}
                            />
                            <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                <span className="w-2 h-2 rounded-full shrink-0 bg-teal-400" />
                                <div className="min-w-0">
                                    <span className="text-xs sm:text-sm font-medium text-stone-200 block truncate">
                                        Depósito / Transferencia
                                    </span>
                                    <span className="text-[11px] text-stone-400 font-mono block">
                                        Abono en cuenta
                                    </span>
                                </div>
                            </div>
                            <div className="relative z-10 text-right shrink-0">
                                <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-teal-300 block">
                                    {formatPrice(metrics.deposito)}
                                </span>
                                <span className="text-[10px] text-stone-400 font-mono block">
                                    {metrics.pctDeposito}% del flujo
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* COLUMN 2: REVENUE BY SOURCE */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4 sm:p-5 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-stone-800 gap-2">
                        <div className="space-y-0.5">
                            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
                                Origen de Ingresos
                            </h2>
                            <p className="text-xs text-stone-400">
                                Desglose por concepto operativo del hotel
                            </p>
                        </div>
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-stone-800 border border-stone-700/60 text-emerald-400 self-start sm:self-auto">
                            {metrics.totalOperaciones} transacciones
                        </span>
                    </div>

                    <div className="space-y-2">
                        {/* 1. HOSPEDAJE */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-stone-800/80 bg-stone-900/80 hover:border-stone-700/60 transition-colors flex items-center justify-between gap-3">
                            <div
                                className="absolute left-0 top-0 bottom-0 bg-emerald-400/5 pointer-events-none transition-all duration-300"
                                style={{ width: `${metrics.pctAlquileres}%` }}
                            />
                            <div className="relative z-10 min-w-0 space-y-0.5">
                                <span className="text-xs sm:text-sm font-medium text-stone-200 block truncate">
                                    Hospedaje & Alquiler de Habitaciones
                                </span>
                                <span className="text-[11px] text-stone-400 font-mono block">
                                    {metrics.cantAlquileres} liquidaciones registradas
                                </span>
                            </div>
                            <div className="relative z-10 text-right shrink-0">
                                <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-emerald-400 block">
                                    {formatPrice(metrics.alquileresTotal)}
                                </span>
                                <span className="text-[10px] text-stone-400 font-mono block">
                                    {metrics.pctAlquileres}% del total
                                </span>
                            </div>
                        </div>

                        {/* 2. ADELANTOS */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-stone-800/80 bg-stone-900/80 hover:border-stone-700/60 transition-colors flex items-center justify-between gap-3">
                            <div
                                className="absolute left-0 top-0 bottom-0 bg-emerald-400/5 pointer-events-none transition-all duration-300"
                                style={{ width: `${metrics.pctAdelantos}%` }}
                            />
                            <div className="relative z-10 min-w-0 space-y-0.5">
                                <span className="text-xs sm:text-sm font-medium text-stone-200 block truncate">
                                    Adelantos de Reserva & Garantías
                                </span>
                                <span className="text-[11px] text-stone-400 font-mono block">
                                    {metrics.cantAdelantos} anticipos cobrados
                                </span>
                            </div>
                            <div className="relative z-10 text-right shrink-0">
                                <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-emerald-400 block">
                                    {formatPrice(metrics.adelantoAlquilerTotal)}
                                </span>
                                <span className="text-[10px] text-stone-400 font-mono block">
                                    {metrics.pctAdelantos}% del total
                                </span>
                            </div>
                        </div>

                        {/* 3. MARKET / VENTAS */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-stone-800/80 bg-stone-900/80 hover:border-stone-700/60 transition-colors flex items-center justify-between gap-3">
                            <div
                                className="absolute left-0 top-0 bottom-0 bg-emerald-400/5 pointer-events-none transition-all duration-300"
                                style={{ width: `${metrics.pctVentas}%` }}
                            />
                            <div className="relative z-10 min-w-0 space-y-0.5">
                                <span className="text-xs sm:text-sm font-medium text-stone-200 block truncate">
                                    Ventas Market & Cafetería
                                </span>
                                <span className="text-[11px] text-stone-400 font-mono block">
                                    {metrics.cantVentas} boletas / notas de venta
                                </span>
                            </div>
                            <div className="relative z-10 text-right shrink-0">
                                <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-emerald-400 block">
                                    {formatPrice(metrics.ingresosVentaTotal)}
                                </span>
                                <span className="text-[10px] text-stone-400 font-mono block">
                                    {metrics.pctVentas}% del total
                                </span>
                            </div>
                        </div>

                        {/* 4. OTROS & RECOJOS */}
                        <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-stone-800/80 bg-stone-900/80 hover:border-stone-700/60 transition-colors flex items-center justify-between gap-3">
                            <div
                                className="absolute left-0 top-0 bottom-0 bg-emerald-400/5 pointer-events-none transition-all duration-300"
                                style={{ width: `${metrics.pctOtros}%` }}
                            />
                            <div className="relative z-10 min-w-0 space-y-0.5">
                                <span className="text-xs sm:text-sm font-medium text-stone-200 block truncate">
                                    Otros Ingresos & Servicios Adicionales
                                </span>
                                <span className="text-[11px] text-stone-400 font-mono block">
                                    {metrics.cantOtrosIngresos + metrics.cantRecojos} operaciones (recojos, varios)
                                </span>
                            </div>
                            <div className="relative z-10 text-right shrink-0">
                                <span className="text-xs sm:text-sm font-bold font-mono tabular-nums text-emerald-400 block">
                                    {formatPrice(metrics.otrosIngresosTotal + metrics.recojosTotal)}
                                </span>
                                <span className="text-[10px] text-stone-400 font-mono block">
                                    {metrics.pctOtros}% del total
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* SHIFT EXPENSES AUDIT LOG (EGRESOS DEL TURNO) */}
            <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                    <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                            <h2 className="text-sm font-semibold text-white uppercase tracking-wider">
                                Auditoría de Egresos del Turno
                            </h2>
                            <span className="text-xs font-mono px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                {metrics.cantEgresos} {metrics.cantEgresos === 1 ? 'salida' : 'salidas'}
                            </span>
                        </div>
                        <p className="text-xs text-stone-400">
                            Salidas de dinero registradas contra la caja activa
                        </p>
                    </div>

                    <span className="font-mono text-sm font-bold text-rose-400">
                        Total: -{formatPrice(metrics.egresosTotal)}
                    </span>
                </div>

                {egresos.length === 0 ? (
                    <div className="p-8 text-center rounded-lg border border-dashed border-stone-800 bg-stone-900/40 text-stone-400 text-xs font-mono">
                        No se han registrado salidas de dinero durante el turno activo.
                    </div>
                ) : (
                    <div className="rounded-lg border border-stone-800 overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs">
                                <thead className="bg-stone-950/80 text-stone-400 uppercase tracking-wider font-semibold border-b border-stone-800">
                                    <tr>
                                        <th scope="col" className="px-4 py-2.5 font-medium">Motivo / Concepto</th>
                                        <th scope="col" className="px-4 py-2.5 font-medium">Descripción</th>
                                        <th scope="col" className="px-4 py-2.5 font-medium">Comprobante</th>
                                        <th scope="col" className="px-4 py-2.5 font-medium text-right">Monto</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-stone-800/60 bg-stone-900/60">
                                    {egresos.map((eg) => (
                                        <tr key={eg.id} className="hover:bg-stone-800/40 transition-colors">
                                            <td className="px-4 py-2.5 font-medium text-stone-200">
                                                {eg.motivo || 'Egreso de caja'}
                                            </td>
                                            <td className="px-4 py-2.5 text-stone-400">
                                                {eg.descripcion || '—'}
                                            </td>
                                            <td className="px-4 py-2.5 font-mono text-stone-400">
                                                {eg.tipoDocumento ? `${eg.tipoDocumento} ${eg.serie ?? ''}-${eg.numero ?? ''}`.trim() : 'Recibo Interno'}
                                            </td>
                                            <td className="px-4 py-2.5 font-mono tabular-nums font-semibold text-rose-400 text-right">
                                                -{formatPrice(eg.monto)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default CurrentCajaState;
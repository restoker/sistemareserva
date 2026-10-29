'use client';

import React, { useMemo, useState, useRef } from 'react';
import { Icon } from '@iconify/react';
import formatPrice from '@/lib/format-price';

export interface MovimientoConsolidado {
    id: string;
    tipo: 'ingreso' | 'egreso';
    categoria: string;
    descripcion: string;
    monto: number;
    metodoPago: string;
    responsable: string;
    fecha: Date;
    hora: string;
    estado: 'activo' | 'anulado';
    source: 'alquiler' | 'ingreso' | 'venta' | 'recojo' | 'egreso';
    rawId?: string;
}

interface ResumenDiarioTabProps {
    data: {
        ingresos: any[];
        egresos: any[];
        alquileres: any[];
        ventas: any[];
        recojos: any[];
        cajaDia: any | null;
    };
    fechaSeleccionada: string;
    onChangeFecha: (fecha: string) => void;
    isLoading: boolean;
}

const ResumenDiarioTab: React.FC<ResumenDiarioTabProps> = ({
    data,
    fechaSeleccionada,
    onChangeFecha,
    isLoading,
}) => {
    const containerRef = useRef<HTMLDivElement>(null);

    // Filters state
    const [tipoFiltro, setTipoFiltro] = useState<'todos' | 'ingreso' | 'egreso'>('todos');
    const [metodoFiltro, setMetodoFiltro] = useState<string>('todos');
    const [searchQuery, setSearchQuery] = useState<string>('');

    // Consolidated chronological movements
    const movimientos = useMemo<MovimientoConsolidado[]>(() => {
        const list: MovimientoConsolidado[] = [];

        // 1. Alquileres checkout
        data.alquileres.forEach((alq) => {
            const dateObj = new Date(alq.createdAt);
            list.push({
                id: `alq-${alq.id}`,
                tipo: 'ingreso',
                categoria: 'Hospedaje checkout',
                descripcion: 'Liquidación de habitación en recepción',
                monto: Number(alq.recivio) || 0,
                metodoPago: alq.tipoPago?.nombre || 'Efectivo',
                responsable: 'Recepción',
                fecha: dateObj,
                hora: dateObj.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true }),
                estado: 'activo',
                source: 'alquiler',
            });
        });

        // 2. Ingresos table (Adelantos, Ventas, Otros)
        data.ingresos.forEach((ing) => {
            const dateObj = new Date(ing.createdAt);
            let categoria = 'Otro ingreso';
            if (ing.isfromAdelanto) {
                categoria = 'Adelanto de reserva';
            } else if (!ing.otros) {
                categoria = 'Venta de productos';
            }

            const responsable = ing.createdByUser
                ? `${ing.createdByUser.name} ${ing.createdByUser.lastname || ''}`.trim()
                : 'Sistema';

            list.push({
                id: `ing-${ing.id}`,
                tipo: 'ingreso',
                categoria,
                descripcion: ing.descripcion,
                monto: Number(ing.monto) || 0,
                metodoPago: ing.tipoPago?.nombre || 'Efectivo',
                responsable,
                fecha: dateObj,
                hora: dateObj.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true }),
                estado: ing.estado || 'activo',
                source: 'ingreso',
                rawId: ing.id,
            });
        });

        // 3. Recojos
        data.recojos.forEach((rec) => {
            const dateObj = new Date(rec.createdAt || rec.hora);
            list.push({
                id: `rec-${rec.id}`,
                tipo: 'ingreso',
                categoria: 'Servicio de traslado',
                descripcion: rec.observacion || 'Recojo y traslado de huésped',
                monto: Number(rec.precio) || 0,
                metodoPago: rec.tipoPagoRecojo?.nombre || 'Efectivo',
                responsable: 'Operador / chofer',
                fecha: dateObj,
                hora: dateObj.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true }),
                estado: 'activo',
                source: 'recojo',
            });
        });

        // 4. Egresos
        data.egresos.forEach((eg) => {
            const dateObj = new Date(eg.createdAt || eg.fecha);
            const responsable = eg.createdByUser
                ? `${eg.createdByUser.name} ${eg.createdByUser.lastname || ''}`.trim()
                : 'Administración';

            list.push({
                id: `eg-${eg.id}`,
                tipo: 'egreso',
                categoria: `Gasto: ${eg.motivo || 'General'}`,
                descripcion: eg.descripcion,
                monto: Number(eg.monto) || 0,
                metodoPago: 'Efectivo',
                responsable,
                fecha: dateObj,
                hora: dateObj.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true }),
                estado: eg.estado || 'activo',
                source: 'egreso',
                rawId: eg.id,
            });
        });

        // Sort descending by timestamp
        return list.sort((a, b) => b.fecha.getTime() - a.fecha.getTime());
    }, [data]);

    // Financial Metrics Calculations (matching CurrentCajaState logic + deposits)
    const metrics = useMemo(() => {
        let totalIngresos = 0;
        let totalEgresos = 0;
        let efectivoIn = 0;
        let yape = 0;
        let plin = 0;
        let tarjeta = 0;
        let deposito = 0;

        let totalHospedajes = 0;
        let totalAdelantos = 0;
        let totalVentas = 0;
        let totalOtros = 0;
        let totalRecojos = 0;

        // Process active transactions
        movimientos.forEach((mov) => {
            if (mov.estado === 'anulado') return;

            if (mov.tipo === 'ingreso') {
                totalIngresos += mov.monto;

                const lowerMetodo = (mov.metodoPago || '').toLowerCase();
                if (lowerMetodo.includes('plin')) {
                    plin += mov.monto;
                } else if (lowerMetodo.includes('yape')) {
                    yape += mov.monto;
                } else if (lowerMetodo.includes('tarjeta') || lowerMetodo.includes('card') || lowerMetodo.includes('pos')) {
                    tarjeta += mov.monto;
                } else if (
                    lowerMetodo.includes('deposito') ||
                    lowerMetodo.includes('depósito') ||
                    lowerMetodo.includes('transferencia') ||
                    lowerMetodo.includes('bcp') ||
                    lowerMetodo.includes('interbank') ||
                    lowerMetodo.includes('bbva') ||
                    lowerMetodo.includes('scotiabank') ||
                    lowerMetodo.includes('banco')
                ) {
                    deposito += mov.monto;
                } else if (lowerMetodo.includes('efectivo') || lowerMetodo.includes('cash')) {
                    efectivoIn += mov.monto;
                } else {
                    efectivoIn += mov.monto;
                }

                if (mov.source === 'alquiler') totalHospedajes += mov.monto;
                if (mov.categoria.includes('Adelanto')) totalAdelantos += mov.monto;
                if (mov.categoria.includes('Venta')) totalVentas += mov.monto;
                if (mov.categoria.includes('Otro')) totalOtros += mov.monto;
                if (mov.source === 'recojo') totalRecojos += mov.monto;
            } else if (mov.tipo === 'egreso') {
                totalEgresos += mov.monto;
            }
        });

        const montoApertura = Number(data.cajaDia?.montoApertura) || 0;
        const balanceNeto = totalIngresos - totalEgresos;
        const saldoFinal = montoApertura + totalIngresos - totalEgresos;
        const efectivoEnCaja = montoApertura + efectivoIn - totalEgresos;
        const efectivoNetoSinApertura = efectivoIn - totalEgresos;
        const pagosDigitales = yape + plin + tarjeta + deposito;

        const baseTotal = totalIngresos || 1;
        const pctEfectivo = Math.round((efectivoIn / baseTotal) * 100);
        const pctDigital = Math.round((pagosDigitales / baseTotal) * 100);
        const pctYape = Math.round((yape / baseTotal) * 100);
        const pctPlin = Math.round((plin / baseTotal) * 100);
        const pctTarjeta = Math.round((tarjeta / baseTotal) * 100);
        const pctDeposito = Math.round((deposito / baseTotal) * 100);

        const pctAlquileres = Math.round((totalHospedajes / baseTotal) * 100);
        const pctAdelantos = Math.round((totalAdelantos / baseTotal) * 100);
        const pctVentas = Math.round((totalVentas / baseTotal) * 100);
        const pctOtros = Math.round(((totalOtros + totalRecojos) / baseTotal) * 100);

        return {
            montoApertura,
            totalIngresos,
            totalEgresos,
            balanceNeto,
            saldoFinal,
            efectivoIn,
            efectivoEnCaja,
            efectivoNetoSinApertura,
            yape,
            plin,
            tarjeta,
            deposito,
            pagosDigitales,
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
            totalHospedajes,
            totalAdelantos,
            totalVentas,
            totalOtros,
            totalRecojos,
            cantidadIngresos: movimientos.filter((m) => m.tipo === 'ingreso' && m.estado === 'activo').length,
            cantidadEgresos: movimientos.filter((m) => m.tipo === 'egreso' && m.estado === 'activo').length,
            totalOperaciones: movimientos.filter((m) => m.estado === 'activo').length,
        };
    }, [movimientos, data.cajaDia]);

    // Filtered transaction list
    const movimientosFiltrados = useMemo(() => {
        return movimientos.filter((mov) => {
            // Type filter
            if (tipoFiltro !== 'todos' && mov.tipo !== tipoFiltro) return false;

            // Payment method filter (including deposits)
            if (metodoFiltro !== 'todos') {
                const lower = (mov.metodoPago || '').toLowerCase();
                if (metodoFiltro === 'efectivo' && !lower.includes('efectivo') && !lower.includes('cash')) return false;
                if (metodoFiltro === 'yape' && !lower.includes('yape')) return false;
                if (metodoFiltro === 'plin' && !lower.includes('plin')) return false;
                if (metodoFiltro === 'tarjeta' && !lower.includes('tarjeta') && !lower.includes('card') && !lower.includes('pos')) return false;
                if (
                    metodoFiltro === 'deposito' &&
                    !lower.includes('deposito') &&
                    !lower.includes('depósito') &&
                    !lower.includes('transferencia') &&
                    !lower.includes('bcp') &&
                    !lower.includes('interbank') &&
                    !lower.includes('bbva') &&
                    !lower.includes('scotiabank') &&
                    !lower.includes('banco')
                ) return false;
            }

            // Search query filter
            if (searchQuery.trim()) {
                const query = searchQuery.toLowerCase();
                const matchDesc = mov.descripcion.toLowerCase().includes(query);
                const matchCat = mov.categoria.toLowerCase().includes(query);
                const matchResp = mov.responsable.toLowerCase().includes(query);
                const matchMet = mov.metodoPago.toLowerCase().includes(query);
                if (!matchDesc && !matchCat && !matchResp && !matchMet) return false;
            }

            return true;
        });
    }, [movimientos, tipoFiltro, metodoFiltro, searchQuery]);

    // Date presets helper without padStart
    const getDateOffsetStr = (offsetDays: number) => {
        const d = new Date();
        d.setDate(d.getDate() - offsetDays);
        return d.toLocaleDateString('en-CA');
    };

    const todayStr = useMemo(() => getDateOffsetStr(0), []);

    const datePresets = useMemo(() => [
        { label: 'Hoy', date: getDateOffsetStr(0) },
        { label: 'Ayer', date: getDateOffsetStr(1) },
        { label: 'Anteayer', date: getDateOffsetStr(2) },
    ], []);

    return (
        <div ref={containerRef} className="space-y-6">
            {/* 1. EXECUTIVE FINANCIAL LEDGER STRIP (Aligned with CurrentCajaState metrics) */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-zinc-800/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
                {/* Balance Contable / Neto */}
                <div className="p-4 sm:p-5 space-y-1">
                    <span className="text-xs font-medium text-zinc-400 block">
                        {data.cajaDia ? 'Balance total en libros' : 'Balance neto del día'}
                    </span>
                    <div className="text-2xl sm:text-3xl font-semibold text-white tracking-tight tabular-nums">
                        {formatPrice(data.cajaDia ? metrics.saldoFinal : metrics.balanceNeto)}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                        {data.cajaDia
                            ? 'Apertura + ingresos − egresos'
                            : 'Flujo neto (ingresos − egresos)'}
                    </p>
                </div>

                {/* Total Ingresos */}
                <div className="p-4 sm:p-5 space-y-1">
                    <span className="text-xs font-medium text-zinc-400 block">
                        Total ingresos del día
                    </span>
                    <div className="text-xl sm:text-2xl font-semibold text-emerald-400 tracking-tight tabular-nums">
                        +{formatPrice(metrics.totalIngresos)}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                        {metrics.cantidadIngresos} cobros confirmados
                    </p>
                </div>

                {/* Total Egresos */}
                <div className="p-4 sm:p-5 space-y-1">
                    <span className="text-xs font-medium text-zinc-400 block">
                        Total egresos del turno
                    </span>
                    <div className="text-xl sm:text-2xl font-semibold text-rose-400 tracking-tight tabular-nums">
                        -{formatPrice(metrics.totalEgresos)}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                        {metrics.cantidadEgresos} salidas registradas
                    </p>
                </div>

                {/* Efectivo en Caja (Gaveta) */}
                <div className="p-4 sm:p-5 space-y-1">
                    <span className="text-xs font-medium text-amber-400/90 block">
                        Efectivo físico en caja
                    </span>
                    <div className="text-xl sm:text-2xl font-semibold text-amber-300 tracking-tight tabular-nums">
                        {formatPrice(data.cajaDia ? metrics.efectivoEnCaja : metrics.efectivoNetoSinApertura)}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                        Cobrado {formatPrice(metrics.efectivoIn)} en cash
                    </p>
                </div>

                {/* Recaudación Digital (Yape, Plin, POS y Depósitos) */}
                <div className="p-4 sm:p-5 space-y-1 sm:col-span-2 lg:col-span-1">
                    <span className="text-xs font-medium text-zinc-400 block">
                        Recaudación digital &amp; bancos
                    </span>
                    <div className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums">
                        {formatPrice(metrics.pagosDigitales)}
                    </div>
                    <p className="text-[11px] text-zinc-500">
                        Yape, Plin, POS y depósitos ({metrics.pctDigital}% flujo)
                    </p>
                </div>
            </div>

            {/* 2. AUDIT EQUATION LEDGER BAR (Cuadre de Turno) */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3 sm:px-4 sm:py-3 text-xs">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-zinc-400">
                        <Icon icon="solar:calculator-minimalistic-linear" className="w-4 h-4 text-zinc-400 shrink-0" />
                        <span className="font-medium text-zinc-200">Ecuación de cuadre contable:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 tabular-nums text-xs">
                        {data.cajaDia ? (
                            <>
                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800">
                                    <span className="text-zinc-500 text-[11px]">Apertura</span>
                                    <span className="font-semibold text-zinc-200">{formatPrice(metrics.montoApertura)}</span>
                                </div>
                                <span className="text-zinc-600 font-bold">+</span>
                            </>
                        ) : null}

                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800">
                            <span className="text-zinc-500 text-[11px]">Ingresos</span>
                            <span className="font-semibold text-emerald-400">+{formatPrice(metrics.totalIngresos)}</span>
                        </div>

                        <span className="text-zinc-600 font-bold">−</span>

                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800">
                            <span className="text-zinc-500 text-[11px]">Egresos</span>
                            <span className="font-semibold text-rose-400">-{formatPrice(metrics.totalEgresos)}</span>
                        </div>

                        <span className="text-zinc-600 font-bold">=</span>

                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-zinc-950 border border-zinc-700">
                            <span className="text-zinc-400 text-[11px]">
                                {data.cajaDia ? 'Saldo final en libros' : 'Balance neto del día'}
                            </span>
                            <span className="text-emerald-400 font-semibold">
                                {formatPrice(data.cajaDia ? metrics.saldoFinal : metrics.balanceNeto)}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* 3. TWO-COLUMN ANALYTICAL BREAKDOWN (Proportional fills as in CurrentCajaState) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Column 1: Canales de Pago (Efectivo, Yape, Plin, Tarjeta, Depósito) */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-zinc-800 gap-2">
                            <div className="space-y-0.5">
                                <h2 className="text-sm font-semibold text-white tracking-tight">
                                    Canales de pago y recaudación
                                </h2>
                                <p className="text-xs text-zinc-400">
                                    Distribución de fondos entre efectivo físico y cobros bancarios
                                </p>
                            </div>
                            <span className="text-xs font-medium text-zinc-300 bg-zinc-800 px-2.5 py-1 rounded-md tabular-nums self-start sm:self-auto">
                                Total {formatPrice(metrics.totalIngresos)}
                            </span>
                        </div>

                        {/* Proportional Segmented Bar: Cash vs Digital */}
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between text-xs text-zinc-400 gap-1">
                                <span className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                                    Efectivo: <strong className="text-zinc-200 tabular-nums">{metrics.pctEfectivo}%</strong>
                                </span>
                                <span className="flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                    Digital &amp; Depósitos: <strong className="text-zinc-200 tabular-nums">{metrics.pctDigital}%</strong>
                                </span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden flex">
                                <div
                                    style={{ width: `${Math.max(metrics.pctEfectivo, metrics.totalIngresos ? 2 : 0)}%` }}
                                    className="h-full bg-amber-400 transition-[width] duration-300"
                                    title={`Efectivo: ${metrics.pctEfectivo}%`}
                                />
                                <div
                                    style={{ width: `${Math.max(metrics.pctDigital, metrics.totalIngresos ? 2 : 0)}%` }}
                                    className="h-full bg-emerald-400 transition-[width] duration-300"
                                    title={`Digital: ${metrics.pctDigital}%`}
                                />
                            </div>
                        </div>

                        {/* Adaptive Channels List with Proportional Background Fills */}
                        <div className="space-y-2">
                            {/* EFECTIVO */}
                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                <div
                                    className="absolute left-0 top-0 bottom-0 bg-amber-400/5 pointer-events-none transition-[width] duration-300"
                                    style={{ width: `${metrics.pctEfectivo}%` }}
                                />
                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                    <span className="w-2 h-2 rounded-full shrink-0 bg-amber-400" />
                                    <div className="min-w-0">
                                        <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                            Efectivo físico
                                        </span>
                                        <span className="text-[11px] text-zinc-500 block">
                                            Gaveta física de recepción
                                        </span>
                                    </div>
                                </div>
                                <div className="relative z-10 text-right shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-amber-300 block">
                                        {formatPrice(metrics.efectivoIn)}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                        {metrics.pctEfectivo}% del flujo
                                    </span>
                                </div>
                            </div>

                            {/* YAPE */}
                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                <div
                                    className="absolute left-0 top-0 bottom-0 bg-zinc-700/20 pointer-events-none transition-[width] duration-300"
                                    style={{ width: `${metrics.pctYape}%` }}
                                />
                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                    <span className="w-2 h-2 rounded-full shrink-0 bg-zinc-400" />
                                    <div className="min-w-0">
                                        <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                            Yape
                                        </span>
                                        <span className="text-[11px] text-zinc-500 block">
                                            Billetera móvil BCP
                                        </span>
                                    </div>
                                </div>
                                <div className="relative z-10 text-right shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-zinc-100 block">
                                        {formatPrice(metrics.yape)}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                        {metrics.pctYape}% del flujo
                                    </span>
                                </div>
                            </div>

                            {/* PLIN */}
                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                <div
                                    className="absolute left-0 top-0 bottom-0 bg-zinc-700/20 pointer-events-none transition-[width] duration-300"
                                    style={{ width: `${metrics.pctPlin}%` }}
                                />
                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                    <span className="w-2 h-2 rounded-full shrink-0 bg-zinc-400" />
                                    <div className="min-w-0">
                                        <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                            Plin
                                        </span>
                                        <span className="text-[11px] text-zinc-500 block">
                                            Billetera móvil Interbank / BBVA / Scotiabank
                                        </span>
                                    </div>
                                </div>
                                <div className="relative z-10 text-right shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-zinc-100 block">
                                        {formatPrice(metrics.plin)}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                        {metrics.pctPlin}% del flujo
                                    </span>
                                </div>
                            </div>

                            {/* TARJETA / POS */}
                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                <div
                                    className="absolute left-0 top-0 bottom-0 bg-zinc-700/20 pointer-events-none transition-[width] duration-300"
                                    style={{ width: `${metrics.pctTarjeta}%` }}
                                />
                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                    <span className="w-2 h-2 rounded-full shrink-0 bg-zinc-400" />
                                    <div className="min-w-0">
                                        <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                            Tarjeta bancaria / POS
                                        </span>
                                        <span className="text-[11px] text-zinc-500 block">
                                            Terminal de cobro físico
                                        </span>
                                    </div>
                                </div>
                                <div className="relative z-10 text-right shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-zinc-100 block">
                                        {formatPrice(metrics.tarjeta)}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                        {metrics.pctTarjeta}% del flujo
                                    </span>
                                </div>
                            </div>

                            {/* DEPÓSITO / TRANSFERENCIA */}
                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                <div
                                    className="absolute left-0 top-0 bottom-0 bg-emerald-500/10 pointer-events-none transition-[width] duration-300"
                                    style={{ width: `${metrics.pctDeposito}%` }}
                                />
                                <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                                    <span className="w-2 h-2 rounded-full shrink-0 bg-emerald-400" />
                                    <div className="min-w-0">
                                        <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                            Depósito / Transferencia
                                        </span>
                                        <span className="text-[11px] text-zinc-500 block">
                                            Abono directo en cuenta bancaria
                                        </span>
                                    </div>
                                </div>
                                <div className="relative z-10 text-right shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-emerald-300 block">
                                        {formatPrice(metrics.deposito)}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                        {metrics.pctDeposito}% del flujo
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-800 flex justify-between text-xs text-zinc-500">
                        <span>Total recaudación digital (bancos y billeteras):</span>
                        <span className="font-semibold text-zinc-300 tabular-nums">{formatPrice(metrics.pagosDigitales)}</span>
                    </div>
                </div>

                {/* Column 2: Origen de Ingresos (Hospedajes, Adelantos, Ventas, Traslados) */}
                <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 sm:p-5 flex flex-col justify-between space-y-4">
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-3 border-b border-zinc-800 gap-2">
                            <div className="space-y-0.5">
                                <h2 className="text-sm font-semibold text-white tracking-tight">
                                    Líneas de servicio hotelero
                                </h2>
                                <p className="text-xs text-zinc-400">
                                    Desglose por concepto de estadía, tienda y servicios extraordinarios
                                </p>
                            </div>
                            <span className="text-xs font-medium text-zinc-300 bg-zinc-800 px-2.5 py-1 rounded-md tabular-nums self-start sm:self-auto">
                                {metrics.totalOperaciones} operaciones
                            </span>
                        </div>

                        {/* Adaptive Service Breakdown with Proportional Fills */}
                        <div className="space-y-2">
                            {/* HOSPEDAJE / ALQUILERES */}
                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                <div
                                    className="absolute left-0 top-0 bottom-0 bg-emerald-500/10 pointer-events-none transition-[width] duration-300"
                                    style={{ width: `${metrics.pctAlquileres}%` }}
                                />
                                <div className="relative z-10 min-w-0 space-y-0.5">
                                    <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                        Hospedaje &amp; checkouts de habitación
                                    </span>
                                    <span className="text-[11px] text-zinc-500 block">
                                        {data.alquileres.length} liquidaciones registradas
                                    </span>
                                </div>
                                <div className="relative z-10 text-right shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-emerald-400 block">
                                        {formatPrice(metrics.totalHospedajes)}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                        {metrics.pctAlquileres}% del total
                                    </span>
                                </div>
                            </div>

                            {/* ADELANTOS DE RESERVA */}
                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                <div
                                    className="absolute left-0 top-0 bottom-0 bg-emerald-500/10 pointer-events-none transition-[width] duration-300"
                                    style={{ width: `${metrics.pctAdelantos}%` }}
                                />
                                <div className="relative z-10 min-w-0 space-y-0.5">
                                    <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                        Adelantos de reserva &amp; garantías
                                    </span>
                                    <span className="text-[11px] text-zinc-500 block">
                                        {data.ingresos.filter((i) => i.isfromAdelanto && i.estado === 'activo').length} anticipos cobrados
                                    </span>
                                </div>
                                <div className="relative z-10 text-right shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-emerald-400 block">
                                        {formatPrice(metrics.totalAdelantos)}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                        {metrics.pctAdelantos}% del total
                                    </span>
                                </div>
                            </div>

                            {/* VENTAS DE MARKET */}
                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                <div
                                    className="absolute left-0 top-0 bottom-0 bg-emerald-500/10 pointer-events-none transition-[width] duration-300"
                                    style={{ width: `${metrics.pctVentas}%` }}
                                />
                                <div className="relative z-10 min-w-0 space-y-0.5">
                                    <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                        Ventas market &amp; cafetería
                                    </span>
                                    <span className="text-[11px] text-zinc-500 block">
                                        {data.ventas.length} ventas directas registradas
                                    </span>
                                </div>
                                <div className="relative z-10 text-right shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-emerald-400 block">
                                        {formatPrice(metrics.totalVentas)}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                        {metrics.pctVentas}% del total
                                    </span>
                                </div>
                            </div>

                            {/* TRASLADOS Y OTROS */}
                            <div className="relative overflow-hidden p-2.5 sm:p-3 rounded-lg border border-zinc-800/80 bg-zinc-950/60 hover:border-zinc-700/60 transition-colors flex items-center justify-between gap-3">
                                <div
                                    className="absolute left-0 top-0 bottom-0 bg-emerald-500/10 pointer-events-none transition-[width] duration-300"
                                    style={{ width: `${metrics.pctOtros}%` }}
                                />
                                <div className="relative z-10 min-w-0 space-y-0.5">
                                    <span className="text-xs sm:text-sm font-medium text-zinc-200 block truncate">
                                        Traslados, recojos &amp; servicios varios
                                    </span>
                                    <span className="text-[11px] text-zinc-500 block">
                                        {data.recojos.length} recojos y servicios adicionales
                                    </span>
                                </div>
                                <div className="relative z-10 text-right shrink-0">
                                    <span className="text-xs sm:text-sm font-semibold tabular-nums text-emerald-400 block">
                                        {formatPrice(metrics.totalRecojos + metrics.totalOtros)}
                                    </span>
                                    <span className="text-[10px] text-zinc-500 tabular-nums block">
                                        {metrics.pctOtros}% del total
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-3 border-t border-zinc-800 flex justify-between text-xs text-zinc-500">
                        <span>Total egresos registrados en el día:</span>
                        <span className="font-semibold text-rose-400 tabular-nums">-{formatPrice(metrics.totalEgresos)}</span>
                    </div>
                </div>
            </div>

            {/* 4. INTERACTIVE FILTER & SEARCH TOOLBAR */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-3.5 space-y-3">
                {/* Top Row: Date Picker & Presets */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex items-center gap-2 bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs">
                            <Icon icon="solar:calendar-linear" className="w-4 h-4 text-zinc-400 shrink-0" />
                            <span className="text-zinc-400 font-medium">Fecha:</span>
                            <input
                                type="date"
                                max={todayStr}
                                value={fechaSeleccionada}
                                onChange={(e) => {
                                    const val = e.target.value;
                                    if (!val) return;
                                    if (val > todayStr) {
                                        onChangeFecha(todayStr);
                                        return;
                                    }
                                    onChangeFecha(val);
                                }}
                                className="bg-transparent text-white text-xs font-medium focus:outline-none cursor-pointer scheme-dark"
                            />
                        </div>

                        {/* Presets */}
                        <div className="flex items-center gap-1 bg-zinc-950 p-1 border border-zinc-800 rounded-lg">
                            {datePresets.map((preset) => {
                                const isSelected = fechaSeleccionada === preset.date;
                                return (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => onChangeFecha(preset.date)}
                                        className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer ${isSelected
                                                ? 'bg-zinc-200 text-zinc-950'
                                                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                                            }`}
                                    >
                                        {preset.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-zinc-400">
                        {isLoading && (
                            <span className="inline-flex items-center gap-1.5 text-zinc-300">
                                <Icon icon="solar:refresh-linear" className="w-3.5 h-3.5 animate-spin" />
                                Cargando datos…
                            </span>
                        )}
                        <span className="tabular-nums">
                            {movimientos.length} operaciones registradas el {fechaSeleccionada}
                        </span>
                    </div>
                </div>

                {/* Bottom Row: Filters (Type, Method & Search) */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    {/* Movement Type Filter */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs text-zinc-400 mr-1 font-medium">Tipo:</span>
                        <button
                            type="button"
                            onClick={() => setTipoFiltro('todos')}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${tipoFiltro === 'todos'
                                    ? 'bg-zinc-200 text-zinc-950'
                                    : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                                }`}
                        >
                            Todos ({movimientos.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTipoFiltro('ingreso')}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${tipoFiltro === 'ingreso'
                                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                    : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                                }`}
                        >
                            Solo ingresos ({metrics.cantidadIngresos})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTipoFiltro('egreso')}
                            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${tipoFiltro === 'egreso'
                                    ? 'bg-rose-950 text-rose-300 border border-rose-800'
                                    : 'bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                                }`}
                        >
                            Solo egresos ({metrics.cantidadEgresos})
                        </button>
                    </div>

                    {/* Method Selector (with Depósito) & Search Query */}
                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={metodoFiltro}
                            onChange={(e) => setMetodoFiltro(e.target.value)}
                            aria-label="Filtrar por método de pago"
                            className="bg-zinc-950 border border-zinc-800 text-xs text-zinc-300 rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-zinc-700 cursor-pointer"
                        >
                            <option value="todos">Todos los métodos de pago</option>
                            <option value="efectivo">Efectivo físico</option>
                            <option value="yape">Yape</option>
                            <option value="plin">Plin</option>
                            <option value="tarjeta">Tarjeta / POS</option>
                            <option value="deposito">Depósito / Transferencia</option>
                        </select>

                        <div className="relative min-w-[220px]">
                            <Icon icon="solar:magnifer-linear" className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar por concepto o usuario…"
                                className="w-full bg-zinc-950 border border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-zinc-700 transition-colors"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* 5. LIBRO CRONOLÓGICO DE MOVIMIENTOS TABLE */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                <div className="p-4 sm:px-5 sm:py-3.5 border-b border-zinc-800 flex items-center justify-between">
                    <div>
                        <h2 className="text-sm font-semibold text-white tracking-tight">
                            Libro cronológico de movimientos
                        </h2>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            Historial detallado de todas las transacciones registradas
                        </p>
                    </div>
                    <span className="text-xs text-zinc-400 tabular-nums">
                        {movimientosFiltrados.length} de {movimientos.length} operaciones
                    </span>
                </div>

                {movimientosFiltrados.length === 0 ? (
                    <div className="py-12 px-4 text-center space-y-2">
                        <p className="text-xs font-medium text-zinc-300">
                            No se encontraron movimientos registrados para la fecha o los filtros aplicados
                        </p>
                        <p className="text-xs text-zinc-500 max-w-md mx-auto">
                            Verifica la fecha seleccionada o limpia los términos de búsqueda para visualizar operaciones.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="border-b border-zinc-800 bg-zinc-950/40 text-zinc-400 font-medium">
                                    <th className="py-2.5 px-3.5">Hora</th>
                                    <th className="py-2.5 px-3.5">Tipo</th>
                                    <th className="py-2.5 px-3.5">Categoría</th>
                                    <th className="py-2.5 px-3.5">Descripción / concepto</th>
                                    <th className="py-2.5 px-3.5">Método de pago</th>
                                    <th className="py-2.5 px-3.5">Registrado por</th>
                                    <th className="py-2.5 px-3.5 text-right">Monto</th>
                                    <th className="py-2.5 px-3.5 text-center">Estado</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
                                {movimientosFiltrados.map((mov) => {
                                    const isIngreso = mov.tipo === 'ingreso';
                                    const isAnulado = mov.estado === 'anulado';

                                    return (
                                        <tr
                                            key={mov.id}
                                            className={`hover:bg-zinc-800/40 transition-colors ${isAnulado ? 'opacity-40 line-through bg-zinc-950/30' : ''
                                                }`}
                                        >
                                            {/* Hora */}
                                            <td className="py-2.5 px-3.5 text-zinc-400 tabular-nums whitespace-nowrap">
                                                {mov.hora}
                                            </td>

                                            {/* Tipo Badge */}
                                            <td className="py-2.5 px-3.5 whitespace-nowrap">
                                                {isIngreso ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-950/50 text-emerald-400 border border-emerald-800/40">
                                                        Ingreso
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-rose-950/50 text-rose-400 border border-rose-800/40">
                                                        Egreso
                                                    </span>
                                                )}
                                            </td>

                                            {/* Categoria */}
                                            <td className="py-2.5 px-3.5 whitespace-nowrap">
                                                <span className="font-medium text-zinc-200">
                                                    {mov.categoria}
                                                </span>
                                            </td>

                                            {/* Descripcion */}
                                            <td className="py-2.5 px-3.5 max-w-xs truncate text-zinc-300">
                                                {mov.descripcion}
                                            </td>

                                            {/* Metodo de pago */}
                                            <td className="py-2.5 px-3.5 whitespace-nowrap text-zinc-400">
                                                <span className="inline-flex items-center gap-1.5">
                                                    {mov.metodoPago}
                                                </span>
                                            </td>

                                            {/* Responsable */}
                                            <td className="py-2.5 px-3.5 text-zinc-400 whitespace-nowrap">
                                                {mov.responsable}
                                            </td>

                                            {/* Monto */}
                                            <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                                                <span
                                                    className={`tabular-nums font-semibold ${isIngreso ? 'text-emerald-400' : 'text-rose-400'
                                                        }`}
                                                >
                                                    {isIngreso ? '+' : '-'}
                                                    {formatPrice(mov.monto)}
                                                </span>
                                            </td>

                                            {/* Estado */}
                                            <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                                {isAnulado ? (
                                                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-zinc-800 text-zinc-500 border border-zinc-700">
                                                        Anulado
                                                    </span>
                                                ) : (
                                                    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-zinc-800/80 text-zinc-300">
                                                        Activo
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ResumenDiarioTab;

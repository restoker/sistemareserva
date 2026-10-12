'use client';

import React, { useMemo, useState, useRef } from 'react';
import { Icon } from '@iconify/react';
import formatPrice from '@/lib/format-price';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';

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
    const bentoRef = useRef<HTMLDivElement>(null);

    // Filters state
    const [tipoFiltro, setTipoFiltro] = useState<'todos' | 'ingreso' | 'egreso'>('todos');
    const [metodoFiltro, setMetodoFiltro] = useState<string>('todos');
    const [searchQuery, setSearchQuery] = useState<string>('');

    // GSAP Stagger Entrance for Bento and Controls
    useGSAP(
        () => {
            if (!bentoRef.current) return;
            const cards = bentoRef.current.querySelectorAll('.bento-item');
            gsap.fromTo(
                cards,
                { opacity: 0, y: 18, scale: 0.98 },
                {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    duration: 0.45,
                    stagger: 0.05,
                    ease: 'power2.out',
                }
            );
        },
        { dependencies: [data, fechaSeleccionada], scope: containerRef }
    );

    // Consolidated chronological movements
    const movimientos = useMemo<MovimientoConsolidado[]>(() => {
        const list: MovimientoConsolidado[] = [];

        // 1. Alquileres checkout
        data.alquileres.forEach((alq) => {
            const dateObj = new Date(alq.createdAt);
            list.push({
                id: `alq-${alq.id}`,
                tipo: 'ingreso',
                categoria: 'Hospedaje Checkout',
                descripcion: `Liquidación de Habitación - Alquiler`,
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
            let categoria = 'Otro Ingreso';
            if (ing.isfromAdelanto) {
                categoria = 'Adelanto Reserva';
            } else if (!ing.otros) {
                categoria = 'Venta de Productos';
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
                categoria: 'Servicio de Recojo',
                descripcion: rec.observacion || 'Traslado / Recojo',
                monto: Number(rec.precio) || 0,
                metodoPago: rec.tipoPagoRecojo?.nombre || 'Efectivo',
                responsable: 'Chofer / Operador',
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

        // Sort descending by date
        return list.sort((a, b) => b.fecha.getTime() - a.fecha.getTime());
    }, [data]);

    // Financial Metrics Calculations
    const metrics = useMemo(() => {
        let totalIngresos = 0;
        let totalEgresos = 0;
        let efectivoIn = 0;
        let yape = 0;
        let plin = 0;
        let tarjeta = 0;

        let totalHospedajes = 0;
        let totalAdelantos = 0;
        let totalVentas = 0;
        let totalOtros = 0;
        let totalRecojos = 0;

        // Process active income
        movimientos.forEach((mov) => {
            if (mov.estado === 'anulado') return;

            if (mov.tipo === 'ingreso') {
                totalIngresos += mov.monto;

                const lowerMetodo = mov.metodoPago.toLowerCase();
                if (lowerMetodo.includes('yape')) {
                    yape += mov.monto;
                } else if (lowerMetodo.includes('plin')) {
                    plin += mov.monto;
                } else if (lowerMetodo.includes('tarjeta') || lowerMetodo.includes('card') || lowerMetodo.includes('pos')) {
                    tarjeta += mov.monto;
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

        const balanceNeto = totalIngresos - totalEgresos;
        const efectivoNeto = efectivoIn - totalEgresos;
        const totalDigital = yape + plin + tarjeta;

        const baseTotal = totalIngresos || 1;
        const pctEfectivo = Math.round((efectivoIn / baseTotal) * 100);
        const pctDigital = Math.round((totalDigital / baseTotal) * 100);

        return {
            totalIngresos,
            totalEgresos,
            balanceNeto,
            efectivoIn,
            efectivoNeto,
            yape,
            plin,
            tarjeta,
            totalDigital,
            pctEfectivo,
            pctDigital,
            totalHospedajes,
            totalAdelantos,
            totalVentas,
            totalOtros,
            totalRecojos,
            cantidadIngresos: movimientos.filter((m) => m.tipo === 'ingreso' && m.estado === 'activo').length,
            cantidadEgresos: movimientos.filter((m) => m.tipo === 'egreso' && m.estado === 'activo').length,
        };
    }, [movimientos]);

    // Movements filtered by toolbar
    const movimientosFiltrados = useMemo(() => {
        return movimientos.filter((mov) => {
            // Type filter
            if (tipoFiltro !== 'todos' && mov.tipo !== tipoFiltro) return false;

            // Payment method filter
            if (metodoFiltro !== 'todos') {
                const lower = mov.metodoPago.toLowerCase();
                if (metodoFiltro === 'efectivo' && !lower.includes('efectivo') && !lower.includes('cash')) return false;
                if (metodoFiltro === 'yape' && !lower.includes('yape')) return false;
                if (metodoFiltro === 'plin' && !lower.includes('plin')) return false;
                if (metodoFiltro === 'tarjeta' && !lower.includes('tarjeta') && !lower.includes('card')) return false;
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

    // Date helper for offsets in local time (YYYY-MM-DD)
    const getDateOffsetStr = (offsetDays: number) => {
        const d = new Date();
        d.setDate(d.getDate() - offsetDays);
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}`;
    };

    const todayStr = useMemo(() => getDateOffsetStr(0), []);

    const datePresets = useMemo(() => [
        { label: 'Hoy', date: getDateOffsetStr(0) },
        { label: 'Ayer', date: getDateOffsetStr(1) },
        { label: 'Anteayer', date: getDateOffsetStr(2) },
    ], []);

    return (
        <div ref={containerRef} className="space-y-6">
            {/* CONTROL PANEL & INTERACTIVE DATE FILTER */}
            <div className="rounded-3xl bg-zinc-900/90 border border-zinc-800/80 p-5 md:p-6 backdrop-blur-xl shadow-xl space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Left: Date Picker & Quick Selectors */}
                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 bg-zinc-950/80 border border-zinc-700/60 rounded-2xl px-3.5 py-2">
                            <Icon icon="solar:calendar-date-bold-duotone" className="w-5 h-5 text-lime-400 shrink-0" />
                            <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Fecha:</label>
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
                                className="bg-transparent text-white text-sm font-bold focus:outline-none cursor-pointer scheme-dark"
                            />
                        </div>

                        {/* Quick preset buttons */}
                        <div className="flex items-center gap-1.5 bg-zinc-950/50 p-1 border border-zinc-800 rounded-2xl">
                            {datePresets.map((preset) => {
                                const isSelected = fechaSeleccionada === preset.date;
                                return (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => onChangeFecha(preset.date)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                                            isSelected
                                                ? 'bg-lime-400 text-zinc-950 shadow-md shadow-lime-400/20 font-extrabold'
                                                : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                                        }`}
                                    >
                                        {preset.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right: State indicator and loading spinner */}
                    <div className="flex items-center gap-3">
                        {isLoading && (
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-400/10 border border-lime-400/30 text-lime-400 text-xs font-semibold">
                                <Icon icon="solar:refresh-circle-bold-duotone" className="w-4 h-4 animate-spin" />
                                Actualizando libro diario...
                            </span>
                        )}
                        <span className="text-xs text-zinc-400 font-medium">
                            {movimientos.length} operaciones registradas el {fechaSeleccionada}
                        </span>
                    </div>
                </div>

                {/* Secondary Filters: Type, Method & Real-Time Search */}
                <div className="pt-3 border-t border-zinc-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    {/* Movement Type Selector */}
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs text-zinc-500 font-semibold uppercase tracking-wider mr-1">Filtrar:</span>
                        <button
                            type="button"
                            onClick={() => setTipoFiltro('todos')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${tipoFiltro === 'todos'
                                ? 'bg-zinc-200 text-zinc-950 font-extrabold'
                                : 'bg-zinc-800/60 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                                }`}
                        >
                            Todos ({movimientos.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTipoFiltro('ingreso')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${tipoFiltro === 'ingreso'
                                ? 'bg-emerald-500 text-zinc-950 font-extrabold shadow-md shadow-emerald-500/20'
                                : 'bg-zinc-800/60 text-zinc-400 hover:text-emerald-300 hover:bg-zinc-800'
                                }`}
                        >
                            Solo Ingresos ({metrics.cantidadIngresos})
                        </button>
                        <button
                            type="button"
                            onClick={() => setTipoFiltro('egreso')}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${tipoFiltro === 'egreso'
                                ? 'bg-rose-500 text-white font-extrabold shadow-md shadow-rose-500/20'
                                : 'bg-zinc-800/60 text-zinc-400 hover:text-rose-300 hover:bg-zinc-800'
                                }`}
                        >
                            Solo Egresos ({metrics.cantidadEgresos})
                        </button>
                    </div>

                    {/* Payment Method Selector & Search input */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        <select
                            value={metodoFiltro}
                            onChange={(e) => setMetodoFiltro(e.target.value)}
                            className="bg-zinc-950/80 border border-zinc-700/60 text-xs font-semibold text-zinc-300 rounded-xl px-3 py-2 focus:outline-none focus:border-lime-400 cursor-pointer"
                        >
                            <option value="todos">Todos los métodos de pago</option>
                            <option value="efectivo">Efectivo Físico</option>
                            <option value="yape">Yape</option>
                            <option value="plin">Plin</option>
                            <option value="tarjeta">Tarjeta / POS</option>
                        </select>

                        <div className="relative min-w-[200px]">
                            <Icon icon="solar:magnifer-linear" className="w-4 h-4 text-zinc-400 absolute left-3 top-2.5" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar por concepto o usuario..."
                                className="w-full bg-zinc-950/80 border border-zinc-700/60 rounded-xl pl-9 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-lime-400 transition-colors"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* GAPLESS FINANCIAL BENTO MATRIX (grid-flow-dense) */}
            <div ref={bentoRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 grid-flow-dense">

                {/* CARD 1: BALANCE NETO DEL DÍA (SPAN 2 COLS) */}
                <div className="bento-item lg:col-span-2 relative overflow-hidden rounded-3xl bg-linear-to-br from-zinc-900 via-zinc-900/90 to-emerald-950/40 border border-emerald-500/30 p-6 shadow-xl group hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between min-h-[220px]">
                    <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />

                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400/90 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1 rounded-full">
                                Balance Neto del Día
                            </span>
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mt-3 font-sans">
                                {formatPrice(metrics.balanceNeto)}
                            </h2>
                            <p className="text-xs text-zinc-400 mt-1">
                                Flujo consolidado del {fechaSeleccionada}
                            </p>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:chart-2-bold-duotone" className="w-8 h-8" />
                        </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-zinc-800/80 grid grid-cols-2 gap-2 text-center text-xs">
                        <div className="bg-zinc-900/70 p-2.5 rounded-xl border border-zinc-800/60">
                            <span className="text-zinc-400 block text-[11px]">Ingresos del Día</span>
                            <span className="font-bold text-emerald-400 text-sm">+{formatPrice(metrics.totalIngresos)}</span>
                        </div>
                        <div className="bg-zinc-900/70 p-2.5 rounded-xl border border-zinc-800/60">
                            <span className="text-zinc-400 block text-[11px]">Egresos del Día</span>
                            <span className="font-bold text-rose-400 text-sm">-{formatPrice(metrics.totalEgresos)}</span>
                        </div>
                    </div>
                </div>

                {/* CARD 2: EFECTIVO FÍSICO (SPAN 1 COL) */}
                <div className="bento-item relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 shadow-xl group hover:border-amber-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-amber-400/90">
                                Efectivo Físico Neto
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-sans">
                                {formatPrice(metrics.efectivoNeto)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:wallet-money-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 space-y-1 text-xs text-zinc-400">
                        <div className="flex justify-between">
                            <span>Ingreso Cash:</span>
                            <span className="font-semibold text-amber-300">+{formatPrice(metrics.efectivoIn)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Egresos Cash:</span>
                            <span className="font-semibold text-rose-300">-{formatPrice(metrics.totalEgresos)}</span>
                        </div>
                    </div>
                </div>

                {/* CARD 3: TOTAL EGRESOS (SPAN 1 COL) */}
                <div className="bento-item relative overflow-hidden rounded-3xl bg-linear-to-br from-zinc-900 to-rose-950/30 border border-rose-500/20 p-6 shadow-xl group hover:border-rose-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                                Total Egresos
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-rose-400 tracking-tight mt-1 font-sans">
                                -{formatPrice(metrics.totalEgresos)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:card-send-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Salidas registradas:</span>
                        <span className="font-semibold text-rose-300">{metrics.cantidadEgresos} egresos</span>
                    </div>
                </div>

                {/* CARD 4: CANALES VIRTUALES / DIGITALES (SPAN 2 COLS) */}
                <div className="bento-item lg:col-span-2 relative overflow-hidden rounded-3xl bg-linear-to-br from-zinc-900 via-zinc-900 to-purple-950/30 border border-purple-500/20 p-6 shadow-xl group hover:border-purple-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-2">
                                <Icon icon="solar:qr-code-bold-duotone" className="w-5 h-5 text-purple-400" />
                                <span className="text-xs font-bold uppercase tracking-wider text-purple-300">
                                    Canales Virtuales / Digitales
                                </span>
                            </div>
                            <span className="text-xs font-extrabold text-purple-400 bg-purple-950/60 border border-purple-800/40 px-3 py-1 rounded-full">
                                Total: {formatPrice(metrics.totalDigital)}
                            </span>
                        </div>

                        {/* Channels Breakdown */}
                        <div className="grid grid-cols-3 gap-2.5">
                            <div className="bg-purple-950/30 border border-purple-500/20 p-3 rounded-2xl text-center">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300 block">Yape</span>
                                <span className="text-base font-bold text-white block mt-0.5">{formatPrice(metrics.yape)}</span>
                            </div>
                            <div className="bg-cyan-950/30 border border-cyan-500/20 p-3 rounded-2xl text-center">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 block">Plin</span>
                                <span className="text-base font-bold text-white block mt-0.5">{formatPrice(metrics.plin)}</span>
                            </div>
                            <div className="bg-blue-950/30 border border-blue-500/20 p-3 rounded-2xl text-center">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300 block">Tarjeta / POS</span>
                                <span className="text-base font-bold text-white block mt-0.5">{formatPrice(metrics.tarjeta)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Relative Bar */}
                    <div className="mt-4 pt-3 border-t border-zinc-800/80">
                        <div className="flex justify-between text-xs text-zinc-400 mb-1 font-medium">
                            <span>Distribución de Ingresos</span>
                            <span>{metrics.pctEfectivo}% Efectivo • {metrics.pctDigital}% Digital</span>
                        </div>
                        <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden flex">
                            <div
                                style={{ width: `${Math.max(metrics.pctEfectivo, 5)}%` }}
                                className="h-full bg-amber-400 transition-all duration-500"
                                title={`Efectivo: ${metrics.pctEfectivo}%`}
                            />
                            <div
                                style={{ width: `${Math.max(metrics.pctDigital, 5)}%` }}
                                className="h-full bg-purple-500 transition-all duration-500"
                                title={`Digital: ${metrics.pctDigital}%`}
                            />
                        </div>
                    </div>
                </div>

                {/* CARD 5: HOSPEDAJES / ALQUILERES (SPAN 1 COL) */}
                <div className="bento-item relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 shadow-xl group hover:border-sky-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                                Hospedajes / Checkouts
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-sans">
                                {formatPrice(metrics.totalHospedajes)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:bed-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Checkouts liquidados:</span>
                        <span className="font-semibold text-sky-300">{data.alquileres.length} registros</span>
                    </div>
                </div>

                {/* CARD 6: VENTAS DE MARKET (SPAN 1 COL) */}
                <div className="bento-item relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 shadow-xl group hover:border-lime-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-lime-400">
                                Ventas de Productos
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-sans">
                                {formatPrice(metrics.totalVentas)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-lime-500/10 border border-lime-500/20 text-lime-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:cart-large-minimalistic-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Ventas registradas:</span>
                        <span className="font-semibold text-lime-300">{data.ventas.length} ventas</span>
                    </div>
                </div>

                {/* CARD 7: ADELANTOS DE RESERVAS (SPAN 2 COLS) */}
                <div className="bento-item lg:col-span-2 relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 shadow-xl group hover:border-teal-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                                Adelantos de Reserva
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-sans">
                                {formatPrice(metrics.totalAdelantos)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:card-recive-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Anticipos cobrados hoy:</span>
                        <span className="font-semibold text-teal-300">
                            {data.ingresos.filter((i) => i.isfromAdelanto && i.estado === 'activo').length} operaciones
                        </span>
                    </div>
                </div>

                {/* CARD 8: OTROS INGRESOS & RECOJOS (SPAN 2 COLS) */}
                <div className="bento-item lg:col-span-2 relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 shadow-xl group hover:border-purple-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                                Otros Ingresos & Traslados
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-sans">
                                {formatPrice(metrics.totalOtros + metrics.totalRecojos)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:hand-stars-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Servicios y conceptos extraordinarios:</span>
                        <span className="font-semibold text-purple-300">
                            {data.ingresos.filter((i) => i.otros && i.estado === 'activo').length + data.recojos.length} movimientos
                        </span>
                    </div>
                </div>

            </div>

            {/* CONSOLIDATED CHRONOLOGICAL MOVEMENTS TABLE */}
            <div className="rounded-3xl bg-zinc-900/90 border border-zinc-800/80 backdrop-blur-xl shadow-2xl overflow-hidden">
                <div className="p-5 md:p-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                            <Icon icon="solar:document-text-bold-duotone" className="w-5 h-5 text-lime-400" />
                            Libro Cronológico de Movimientos
                        </h3>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            Historial detallado de todas las transacciones financieras del día
                        </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <span className="px-2.5 py-1 rounded-full bg-zinc-800 border border-zinc-700 font-semibold text-zinc-200">
                            {movimientosFiltrados.length} mostrados
                        </span>
                    </div>
                </div>

                {movimientosFiltrados.length === 0 ? (
                    <div className="py-16 text-center space-y-3">
                        <div className="w-12 h-12 rounded-2xl bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center mx-auto text-zinc-500">
                            <Icon icon="solar:box-minimalistic-linear" className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-semibold text-zinc-300">No se encontraron movimientos para esta fecha o filtro</p>
                        <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                            Verifica la fecha seleccionada o limpia los términos de búsqueda para ver más transacciones.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs border-collapse">
                            <thead>
                                <tr className="border-b border-zinc-800 bg-zinc-950/40 text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
                                    <th className="py-3.5 px-4">Hora</th>
                                    <th className="py-3.5 px-4">Tipo</th>
                                    <th className="py-3.5 px-4">Categoría</th>
                                    <th className="py-3.5 px-4">Descripción / Concepto</th>
                                    <th className="py-3.5 px-4">Método de Pago</th>
                                    <th className="py-3.5 px-4">Registrado Por</th>
                                    <th className="py-3.5 px-4 text-right">Monto</th>
                                    <th className="py-3.5 px-4 text-center">Estado</th>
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
                                            <td className="py-3 px-4 font-mono text-zinc-400 font-semibold whitespace-nowrap">
                                                {mov.hora}
                                            </td>

                                            {/* Tipo Badge */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                {isIngreso ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                                        <Icon icon="solar:arrow-down-left-bold" className="w-3 h-3" />
                                                        Ingreso
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                                        <Icon icon="solar:arrow-up-right-bold" className="w-3 h-3" />
                                                        Egreso
                                                    </span>
                                                )}
                                            </td>

                                            {/* Categoria */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                <span className="font-semibold text-zinc-200">
                                                    {mov.categoria}
                                                </span>
                                            </td>

                                            {/* Descripcion */}
                                            <td className="py-3 px-4 max-w-xs truncate text-zinc-300">
                                                {mov.descripcion}
                                            </td>

                                            {/* Metodo de pago */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-zinc-800 border border-zinc-700/60 text-zinc-300 text-[11px]">
                                                    <Icon icon="solar:card-bold-duotone" className="w-3 h-3 text-zinc-400" />
                                                    {mov.metodoPago}
                                                </span>
                                            </td>

                                            {/* Responsable */}
                                            <td className="py-3 px-4 text-zinc-400 whitespace-nowrap">
                                                {mov.responsable}
                                            </td>

                                            {/* Monto */}
                                            <td className="py-3 px-4 text-right whitespace-nowrap">
                                                <span
                                                    className={`text-sm font-bold font-mono ${isIngreso ? 'text-emerald-400' : 'text-rose-400'
                                                        }`}
                                                >
                                                    {isIngreso ? '+' : '-'}
                                                    {formatPrice(mov.monto)}
                                                </span>
                                            </td>

                                            {/* Estado */}
                                            <td className="py-3 px-4 text-center whitespace-nowrap">
                                                {isAnulado ? (
                                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-zinc-800 text-zinc-500 border border-zinc-700">
                                                        Anulado
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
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

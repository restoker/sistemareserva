'use client';

import React, { useMemo, useState } from 'react';
import { cn } from '@heroui/react';
import {
    ArrowPathIcon,
    CalculatorIcon,
    CalendarIcon,
    ClockIcon,
    KeyIcon,
    MagnifyingGlassIcon,
    ShoppingBagIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import formatPrice from '@/lib/format-price';
import type { CajaDiarioData } from './CajaDiarioView';

const isFaltaPagarNombre = (nombre?: string | null) =>
    nombre?.trim().toLowerCase() === 'falta pagar';

const getVentaMonto = (ventaItem: CajaDiarioData['ventas'][number]) => {
    const montoComprobante = Number(ventaItem.comprobantePago?.monto ?? 0);
    if (montoComprobante > 0) return montoComprobante;
    return (
        ventaItem.productoVenta?.reduce(
            (sum, item) => sum + Number(item.precio || 0) * Number(item.cantidad || 0),
            0
        ) || 0
    );
};

const getAlquilerPendienteMonto = (alq: CajaDiarioData['alquileres'][number]) => {
    if (Number(alq.recivio || 0) > 0) return Number(alq.recivio);
    const neto = Math.max(0, Number(alq.total || 0) - Number(alq.descuento || 0));
    return neto > 0 ? neto : Number(alq.total || 0);
};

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
    data: Pick<
        CajaDiarioData,
        | 'ingresos'
        | 'egresos'
        | 'alquileres'
        | 'ventas'
        | 'alquileresFaltaPagar'
        | 'ventasFaltaPagar'
        | 'recojos'
        | 'cajaDia'
    >;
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
    const [tipoFiltro, setTipoFiltro] = useState<'todos' | 'ingreso' | 'egreso'>('todos');
    const [metodoFiltro, setMetodoFiltro] = useState<string>('todos');
    const [searchQuery, setSearchQuery] = useState<string>('');

    const alquileresPagados = useMemo(
        () => data.alquileres.filter((alq) => !isFaltaPagarNombre(alq.tipoPago?.nombre)),
        [data.alquileres]
    );
    const alquileresPendientesAll = useMemo(
        () => [
            ...(data.alquileresFaltaPagar ?? []),
            ...data.alquileres.filter((alq) => isFaltaPagarNombre(alq.tipoPago?.nombre)),
        ],
        [data.alquileres, data.alquileresFaltaPagar]
    );

    const ventasPagadas = useMemo(
        () => data.ventas.filter((v) => !isFaltaPagarNombre(v.tipoDePago?.nombre)),
        [data.ventas]
    );
    const ventasPendientesAll = useMemo(
        () => [
            ...(data.ventasFaltaPagar ?? []),
            ...data.ventas.filter((v) => isFaltaPagarNombre(v.tipoDePago?.nombre)),
        ],
        [data.ventas, data.ventasFaltaPagar]
    );

    // Consolidated chronological movements (paid operations only; excludes "Falta pagar")
    const movimientos = useMemo<MovimientoConsolidado[]>(() => {
        const list: MovimientoConsolidado[] = [];

        alquileresPagados.forEach((alq) => {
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
                hora: dateObj.toLocaleTimeString('es-PE', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                }),
                estado: 'activo',
                source: 'alquiler',
            });
        });

        ventasPagadas.forEach((v) => {
            const dateObj = new Date(v.createdAt);
            const monto = getVentaMonto(v);
            const responsable = v.user
                ? `${v.user.name ?? ''} ${v.user.lastname ?? ''}`.trim() || 'Recepción'
                : 'Recepción';
            const productosResumen = v.productoVenta
                ?.map((pv) =>
                    pv.producto?.nombre ? `${pv.cantidad}x ${pv.producto.nombre}` : null
                )
                .filter(Boolean)
                .join(', ');
            const descripcion = [v.cliente || 'Cliente general', productosResumen]
                .filter(Boolean)
                .join(' · ');

            list.push({
                id: `venta-${v.id}`,
                tipo: 'ingreso',
                categoria: 'Venta de productos',
                descripcion: descripcion || 'Venta directa',
                monto,
                metodoPago: v.tipoDePago?.nombre || 'Efectivo',
                responsable,
                fecha: dateObj,
                hora: dateObj.toLocaleTimeString('es-PE', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                }),
                estado: 'activo',
                source: 'venta',
            });
        });

        data.ingresos.forEach((ing) => {
            if (isFaltaPagarNombre(ing.tipoPago?.nombre)) return;
            const dateObj = ing.createdAt ? new Date(ing.createdAt) : new Date();
            let categoria = 'Otro ingreso';
            if (ing.isfromAdelanto) {
                categoria = 'Adelanto de reserva';
            } else if (!ing.otros) {
                categoria = 'Venta de productos';
            }

            const responsable = ing.createdByUser
                ? `${ing.createdByUser.name ?? ''} ${ing.createdByUser.lastname ?? ''}`.trim() ||
                  'Sistema'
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
                hora: dateObj.toLocaleTimeString('es-PE', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                }),
                estado: ing.estado === 'anulado' ? 'anulado' : 'activo',
                source: 'ingreso',
                rawId: ing.id,
            });
        });

        data.recojos.forEach((rec) => {
            if (isFaltaPagarNombre(rec.tipoPagoRecojo?.nombre)) return;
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
                hora: dateObj.toLocaleTimeString('es-PE', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                }),
                estado: 'activo',
                source: 'recojo',
            });
        });

        data.egresos.forEach((eg) => {
            const rawDate = eg.createdAt ?? eg.fecha;
            const dateObj = rawDate ? new Date(rawDate) : new Date();
            const responsable = eg.createdByUser
                ? `${eg.createdByUser.name ?? ''} ${eg.createdByUser.lastname ?? ''}`.trim() ||
                  'Administración'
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
                hora: dateObj.toLocaleTimeString('es-PE', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                }),
                estado: eg.estado === 'anulado' ? 'anulado' : 'activo',
                source: 'egreso',
                rawId: eg.id,
            });
        });

        return list.sort((a, b) => b.fecha.getTime() - a.fecha.getTime());
    }, [alquileresPagados, ventasPagadas, data.ingresos, data.recojos, data.egresos]);

    // Financial metrics calculations (excludes "Falta pagar", tracked separately)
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

        movimientos.forEach((mov) => {
            if (mov.estado === 'anulado') return;

            if (mov.tipo === 'ingreso') {
                if (isFaltaPagarNombre(mov.metodoPago)) return;
                totalIngresos += mov.monto;

                const lowerMetodo = (mov.metodoPago || '').toLowerCase();
                if (lowerMetodo.includes('plin')) {
                    plin += mov.monto;
                } else if (lowerMetodo.includes('yape')) {
                    yape += mov.monto;
                } else if (
                    lowerMetodo.includes('tarjeta') ||
                    lowerMetodo.includes('card') ||
                    lowerMetodo.includes('pos')
                ) {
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
                if (mov.source === 'venta' || mov.categoria.includes('Venta')) totalVentas += mov.monto;
                if (mov.categoria.includes('Otro')) totalOtros += mov.monto;
                if (mov.source === 'recojo') totalRecojos += mov.monto;
            } else if (mov.tipo === 'egreso') {
                totalEgresos += mov.monto;
            }
        });

        // Totales separados para "Falta pagar" (NO se suman al balance ni al efectivo)
        let alquileresFaltaPagarTotal = 0;
        alquileresPendientesAll.forEach((alq) => {
            alquileresFaltaPagarTotal += getAlquilerPendienteMonto(alq);
        });

        let ventasFaltaPagarTotal = 0;
        ventasPendientesAll.forEach((v) => {
            ventasFaltaPagarTotal += getVentaMonto(v);
        });

        const faltaPagarTotal = alquileresFaltaPagarTotal + ventasFaltaPagarTotal;

        const montoApertura = Number(data.cajaDia?.montoApertura) || 0;
        const balanceNeto = totalIngresos - totalEgresos;
        const saldoFinal = montoApertura + totalIngresos - totalEgresos;
        const efectivoEnCaja = montoApertura + efectivoIn - totalEgresos;
        const efectivoNetoSinApertura = efectivoIn - totalEgresos;
        const pagosDigitales = yape + plin + tarjeta + deposito;

        const hasFlow = totalIngresos > 0;
        const pct = (amount: number) => (hasFlow ? Math.round((amount / totalIngresos) * 100) : 0);

        const pctEfectivo = pct(efectivoIn);
        const pctDigital = hasFlow ? Math.max(0, 100 - pctEfectivo) : 0;
        const pctYape = pct(yape);
        const pctPlin = pct(plin);
        const pctTarjeta = pct(tarjeta);
        const pctDeposito = pct(deposito);

        const pctAlquileres = pct(totalHospedajes);
        const pctAdelantos = pct(totalAdelantos);
        const pctVentas = pct(totalVentas);
        const pctOtros = pct(totalOtros + totalRecojos);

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
            alquileresFaltaPagarTotal,
            ventasFaltaPagarTotal,
            faltaPagarTotal,
            cantAlquileresFaltaPagar: alquileresPendientesAll.length,
            cantVentasFaltaPagar: ventasPendientesAll.length,
            cantFaltaPagar: alquileresPendientesAll.length + ventasPendientesAll.length,
            cantidadIngresos: movimientos.filter(
                (m) => m.tipo === 'ingreso' && m.estado === 'activo'
            ).length,
            cantidadEgresos: movimientos.filter(
                (m) => m.tipo === 'egreso' && m.estado === 'activo'
            ).length,
            totalOperaciones: movimientos.filter((m) => m.estado === 'activo').length,
        };
    }, [movimientos, data.cajaDia, alquileresPendientesAll, ventasPendientesAll]);

    // Filtered transaction list
    const movimientosFiltrados = useMemo(() => {
        return movimientos.filter((mov) => {
            if (tipoFiltro !== 'todos' && mov.tipo !== tipoFiltro) return false;

            if (metodoFiltro !== 'todos') {
                const lower = (mov.metodoPago || '').toLowerCase();
                if (
                    metodoFiltro === 'efectivo' &&
                    !lower.includes('efectivo') &&
                    !lower.includes('cash')
                ) {
                    return false;
                }
                if (metodoFiltro === 'yape' && !lower.includes('yape')) return false;
                if (metodoFiltro === 'plin' && !lower.includes('plin')) return false;
                if (
                    metodoFiltro === 'tarjeta' &&
                    !lower.includes('tarjeta') &&
                    !lower.includes('card') &&
                    !lower.includes('pos')
                ) {
                    return false;
                }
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
                ) {
                    return false;
                }
            }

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

    const getDateOffsetStr = (offsetDays: number) => {
        const d = new Date();
        d.setDate(d.getDate() - offsetDays);
        return d.toLocaleDateString('en-CA');
    };

    const todayStr = useMemo(() => getDateOffsetStr(0), []);

    const datePresets = useMemo(
        () => [
            { label: 'Hoy', date: getDateOffsetStr(0) },
            { label: 'Ayer', date: getDateOffsetStr(1) },
            { label: 'Anteayer', date: getDateOffsetStr(2) },
        ],
        []
    );

    const hasActiveFilters =
        tipoFiltro !== 'todos' || metodoFiltro !== 'todos' || searchQuery.trim() !== '';

    const resetFilters = () => {
        setTipoFiltro('todos');
        setMetodoFiltro('todos');
        setSearchQuery('');
    };

    const leadBalanceValue = data.cajaDia ? metrics.saldoFinal : metrics.balanceNeto;
    const cashDrawerValue = data.cajaDia
        ? metrics.efectivoEnCaja
        : metrics.efectivoNetoSinApertura;

    const cantAdelantosActivos = data.ingresos.filter(
        (i) => i.isfromAdelanto && i.estado === 'activo'
    ).length;

    const paymentChannels = [
        {
            id: 'efectivo',
            label: 'Efectivo físico',
            detail: 'Gaveta física de recepción',
            amount: metrics.efectivoIn,
            pct: metrics.pctEfectivo,
            dotClass: 'bg-amber-500',
            barClass: 'bg-amber-500',
            amountClass: 'text-amber-700',
        },
        {
            id: 'yape',
            label: 'Yape',
            detail: 'Billetera móvil BCP',
            amount: metrics.yape,
            pct: metrics.pctYape,
            dotClass: 'bg-zinc-400',
            barClass: 'bg-zinc-400',
            amountClass: 'text-zinc-950',
        },
        {
            id: 'plin',
            label: 'Plin',
            detail: 'Billetera móvil Interbank / BBVA / Scotiabank',
            amount: metrics.plin,
            pct: metrics.pctPlin,
            dotClass: 'bg-zinc-400',
            barClass: 'bg-zinc-400',
            amountClass: 'text-zinc-950',
        },
        {
            id: 'tarjeta',
            label: 'Tarjeta bancaria / POS',
            detail: 'Terminal de cobro físico',
            amount: metrics.tarjeta,
            pct: metrics.pctTarjeta,
            dotClass: 'bg-zinc-400',
            barClass: 'bg-zinc-400',
            amountClass: 'text-zinc-950',
        },
        {
            id: 'deposito',
            label: 'Depósito / Transferencia',
            detail: 'Abono directo en cuenta bancaria',
            amount: metrics.deposito,
            pct: metrics.pctDeposito,
            dotClass: 'bg-emerald-600',
            barClass: 'bg-emerald-600',
            amountClass: 'text-emerald-700',
        },
    ];

    const serviceLines = [
        {
            id: 'hospedaje',
            label: 'Hospedaje y checkouts de habitación',
            detail: `${alquileresPagados.length} ${alquileresPagados.length === 1 ? 'liquidación registrada' : 'liquidaciones registradas'}`,
            amount: metrics.totalHospedajes,
            pct: metrics.pctAlquileres,
        },
        {
            id: 'adelantos',
            label: 'Adelantos de reserva y garantías',
            detail: `${cantAdelantosActivos} ${cantAdelantosActivos === 1 ? 'anticipo cobrado' : 'anticipos cobrados'}`,
            amount: metrics.totalAdelantos,
            pct: metrics.pctAdelantos,
        },
        {
            id: 'ventas',
            label: 'Ventas market y cafetería',
            detail: `${ventasPagadas.length} ${ventasPagadas.length === 1 ? 'venta directa registrada' : 'ventas directas registradas'}`,
            amount: metrics.totalVentas,
            pct: metrics.pctVentas,
        },
        {
            id: 'otros',
            label: 'Traslados, recojos y servicios varios',
            detail: `${data.recojos.length} ${data.recojos.length === 1 ? 'recojo y servicio adicional' : 'recojos y servicios adicionales'}`,
            amount: metrics.totalRecojos + metrics.totalOtros,
            pct: metrics.pctOtros,
        },
    ];

    return (
        <div className="space-y-6">
            {/* 1. EXECUTIVE FINANCIAL LEDGER STRIP */}
            <section
                aria-label="Resumen financiero del día"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200"
            >
                {/* Balance Contable / Neto */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-zinc-900 block">
                            {data.cajaDia ? 'Balance total en libros' : 'Balance neto del día'}
                        </span>
                        <p className="mt-2 text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {formatPrice(leadBalanceValue)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600">
                        {data.cajaDia
                            ? 'Apertura + ingresos − egresos'
                            : 'Flujo neto (ingresos − egresos)'}
                    </p>
                </div>

                {/* Total Ingresos (emerald preserved) */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-emerald-800 block">
                            Total ingresos del día
                        </span>
                        <p
                            className={cn(
                                'mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                metrics.totalIngresos > 0 ? 'text-emerald-700' : 'text-zinc-500'
                            )}
                        >
                            {metrics.totalIngresos > 0
                                ? `+${formatPrice(metrics.totalIngresos)}`
                                : formatPrice(0)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        {metrics.cantidadIngresos}{' '}
                        {metrics.cantidadIngresos === 1 ? 'cobro confirmado' : 'cobros confirmados'}
                    </p>
                </div>

                {/* Total Egresos (rose preserved) */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-rose-800 block">
                            Total egresos del turno
                        </span>
                        <p
                            className={cn(
                                'mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                metrics.totalEgresos > 0 ? 'text-rose-700' : 'text-zinc-500'
                            )}
                        >
                            {metrics.totalEgresos > 0
                                ? `-${formatPrice(metrics.totalEgresos)}`
                                : formatPrice(0)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        {metrics.cantidadEgresos}{' '}
                        {metrics.cantidadEgresos === 1 ? 'salida registrada' : 'salidas registradas'}
                    </p>
                </div>

                {/* Efectivo físico en caja (amber preserved) */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-amber-800 block">
                            Efectivo físico en caja
                        </span>
                        <p
                            className={cn(
                                'mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                cashDrawerValue === 0 ? 'text-zinc-500' : 'text-amber-700'
                            )}
                        >
                            {formatPrice(cashDrawerValue)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        Cobrado {formatPrice(metrics.efectivoIn)} en efectivo
                    </p>
                </div>

                {/* Recaudación Digital & Bancos */}
                <div className="bg-white p-5 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
                    <div>
                        <span className="text-xs font-medium text-sky-800 block">
                            Recaudación digital y bancos
                        </span>
                        <p
                            className={cn(
                                'mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                metrics.pagosDigitales === 0 ? 'text-zinc-500' : 'text-zinc-950'
                            )}
                        >
                            {formatPrice(metrics.pagosDigitales)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        Yape, Plin, POS y depósitos ({metrics.pctDigital}%)
                    </p>
                </div>
            </section>

            {/* 2. AUDIT EQUATION LEDGER BAR */}
            <section
                aria-label="Ecuación de cuadre contable"
                className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3.5 sm:px-5"
            >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-zinc-700">
                        <CalculatorIcon
                            aria-hidden="true"
                            className="size-4 text-zinc-500 shrink-0"
                        />
                        <span className="text-sm font-medium text-zinc-900">
                            Ecuación de cuadre contable:
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 tabular-nums text-xs">
                        {data.cajaDia && (
                            <>
                                <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1">
                                    <span className="text-zinc-600">Apertura</span>
                                    <span className="font-semibold text-zinc-950">
                                        {formatPrice(metrics.montoApertura)}
                                    </span>
                                </div>
                                <span aria-hidden="true" className="text-zinc-500 font-medium">
                                    +
                                </span>
                            </>
                        )}

                        <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1">
                            <span className="text-zinc-600">Ingresos</span>
                            <span
                                className={cn(
                                    'font-semibold',
                                    metrics.totalIngresos > 0
                                        ? 'text-emerald-700'
                                        : 'text-zinc-600'
                                )}
                            >
                                +{formatPrice(metrics.totalIngresos)}
                            </span>
                        </div>

                        <span aria-hidden="true" className="text-zinc-500 font-medium">
                            −
                        </span>

                        <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1">
                            <span className="text-zinc-600">Egresos</span>
                            <span
                                className={cn(
                                    'font-semibold',
                                    metrics.totalEgresos > 0 ? 'text-rose-700' : 'text-zinc-600'
                                )}
                            >
                                -{formatPrice(metrics.totalEgresos)}
                            </span>
                        </div>

                        <span aria-hidden="true" className="text-zinc-500 font-medium">
                            =
                        </span>

                        <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 py-1">
                            <span className="text-zinc-600">
                                {data.cajaDia ? 'Saldo final en libros' : 'Balance neto del día'}
                            </span>
                            <span className="font-semibold text-emerald-700">
                                {formatPrice(leadBalanceValue)}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. TWO-COLUMN ANALYTICAL BREAKDOWN (Original amber / emerald / zinc colors preserved) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
                {/* Column 1: Canales de Pago */}
                <section className="rounded-lg border border-zinc-200 bg-white p-5 flex flex-col">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between pb-3.5 border-b border-zinc-100 gap-2">
                        <div className="min-w-0">
                            <h2 className="text-base font-semibold text-zinc-950">
                                Canales de pago y recaudación
                            </h2>
                            <p className="text-xs text-zinc-600 mt-0.5">
                                Distribución de fondos entre efectivo físico y cobros bancarios
                            </p>
                        </div>
                        <span className="text-xs font-semibold text-zinc-900 bg-zinc-100 px-2.5 py-1 rounded-md tabular-nums self-start sm:self-auto shrink-0">
                            Total {formatPrice(metrics.totalIngresos)}
                        </span>
                    </div>

                    {/* Proportional Segmented Bar: Cash (amber) vs Digital & Depósitos (emerald) */}
                    <div className="py-3.5 border-b border-zinc-100 space-y-2">
                        <div className="flex flex-wrap items-center justify-between text-xs text-zinc-600 gap-2 tabular-nums">
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    aria-hidden="true"
                                    className="size-2 rounded-full bg-amber-500 shrink-0"
                                />
                                Efectivo:{' '}
                                <strong className="font-semibold text-zinc-950">
                                    {metrics.pctEfectivo}%
                                </strong>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    aria-hidden="true"
                                    className="size-2 rounded-full bg-emerald-600 shrink-0"
                                />
                                Digital y depósitos:{' '}
                                <strong className="font-semibold text-zinc-950">
                                    {metrics.pctDigital}%
                                </strong>
                            </span>
                        </div>
                        <div
                            className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden flex gap-0.5"
                            role="img"
                            aria-label={`Efectivo ${metrics.pctEfectivo}%, Digital y depósitos ${metrics.pctDigital}%`}
                        >
                            {metrics.pctEfectivo > 0 && (
                                <div
                                    style={{ width: `${metrics.pctEfectivo}%` }}
                                    className="h-full bg-amber-500 transition-[width] duration-300 ease-out"
                                    title={`Efectivo: ${metrics.pctEfectivo}%`}
                                />
                            )}
                            {metrics.pctDigital > 0 && (
                                <div
                                    style={{ width: `${metrics.pctDigital}%` }}
                                    className="h-full bg-emerald-600 transition-[width] duration-300 ease-out"
                                    title={`Digital: ${metrics.pctDigital}%`}
                                />
                            )}
                        </div>
                    </div>

                    {/* 5 Payment channels */}
                    <ul className="divide-y divide-zinc-100 mt-1">
                        {paymentChannels.map((channel) => (
                            <li key={channel.id} className="py-3 space-y-2">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex items-start gap-2.5 min-w-0">
                                        <span
                                            aria-hidden="true"
                                            className={cn(
                                                'size-2 rounded-full shrink-0 mt-1.5',
                                                channel.dotClass
                                            )}
                                        />
                                        <div className="min-w-0">
                                            <span className="text-sm font-medium text-zinc-950 block truncate">
                                                {channel.label}
                                            </span>
                                            <span className="text-xs text-zinc-600 block">
                                                {channel.detail}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0 tabular-nums">
                                        <span
                                            className={cn(
                                                'text-sm font-semibold block',
                                                channel.amount > 0
                                                    ? channel.amountClass
                                                    : 'text-zinc-500'
                                            )}
                                        >
                                            {formatPrice(channel.amount)}
                                        </span>
                                        <span className="text-xs text-zinc-600 block">
                                            {channel.pct}% del flujo
                                        </span>
                                    </div>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                                    {channel.amount > 0 && (
                                        <div
                                            style={{
                                                width: `${(channel.amount / metrics.totalIngresos) * 100}%`,
                                            }}
                                            className={cn(
                                                'h-full rounded-full transition-[width] duration-300 ease-out',
                                                channel.barClass
                                            )}
                                        />
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-2 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-600 tabular-nums">
                        <span>Total recaudación digital (bancos y billeteras):</span>
                        <span className="font-semibold text-zinc-950">
                            {formatPrice(metrics.pagosDigitales)}
                        </span>
                    </div>
                </section>

                {/* Column 2: Líneas de servicio hotelero (emerald preserved) */}
                <section className="rounded-lg border border-zinc-200 bg-white p-5 flex flex-col">
                    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between pb-3.5 border-b border-zinc-100 gap-2">
                        <div className="min-w-0">
                            <h2 className="text-base font-semibold text-zinc-950">
                                Líneas de servicio hotelero
                            </h2>
                            <p className="text-xs text-zinc-600 mt-0.5">
                                Desglose por concepto de estadía, tienda y servicios extraordinarios
                            </p>
                        </div>
                        <span className="text-xs font-semibold text-zinc-900 bg-zinc-100 px-2.5 py-1 rounded-md tabular-nums self-start sm:self-auto shrink-0">
                            {metrics.totalOperaciones}{' '}
                            {metrics.totalOperaciones === 1 ? 'operación' : 'operaciones'}
                        </span>
                    </div>

                    <ul className="divide-y divide-zinc-100 mt-1">
                        {serviceLines.map((line) => (
                            <li key={line.id} className="py-3.5 space-y-2">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <span className="text-sm font-medium text-zinc-950 block truncate">
                                            {line.label}
                                        </span>
                                        <span className="text-xs text-zinc-600 block tabular-nums">
                                            {line.detail}
                                        </span>
                                    </div>
                                    <div className="text-right shrink-0 tabular-nums">
                                        <span
                                            className={cn(
                                                'text-sm font-semibold block',
                                                line.amount > 0
                                                    ? 'text-emerald-700'
                                                    : 'text-zinc-500'
                                            )}
                                        >
                                            {formatPrice(line.amount)}
                                        </span>
                                        <span className="text-xs text-zinc-600 block">
                                            {line.pct}% del total
                                        </span>
                                    </div>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                                    {line.amount > 0 && (
                                        <div
                                            style={{
                                                width: `${(line.amount / metrics.totalIngresos) * 100}%`,
                                            }}
                                            className="h-full rounded-full bg-emerald-600 transition-[width] duration-300 ease-out"
                                        />
                                    )}
                                </div>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-2 pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-600 tabular-nums">
                        <span>Total egresos registrados en el día:</span>
                        <span
                            className={cn(
                                'font-semibold',
                                metrics.totalEgresos > 0 ? 'text-rose-700' : 'text-zinc-500'
                            )}
                        >
                            {metrics.totalEgresos > 0
                                ? `-${formatPrice(metrics.totalEgresos)}`
                                : formatPrice(0)}
                        </span>
                    </div>
                </section>
            </div>

            {/* 3.5 PENDING PAYMENTS SECTION (FALTA PAGAR — SEPARATE FROM DAILY CASH TOTALS) */}
            <section
                aria-label="Pendientes de cobro del día (Falta pagar)"
                className="rounded-lg border border-zinc-200 bg-white p-5 space-y-4"
            >
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3.5 border-b border-zinc-100">
                    <div>
                        <div className="flex flex-wrap items-center gap-2">
                            <ClockIcon className="size-4 text-amber-700 shrink-0" aria-hidden="true" />
                            <h2 className="text-base font-semibold text-zinc-950">
                                Pendiente de cobro (Falta pagar)
                            </h2>
                            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900 tabular-nums">
                                {metrics.cantFaltaPagar}{' '}
                                {metrics.cantFaltaPagar === 1 ? 'registro' : 'registros'}
                            </span>
                        </div>
                        <p className="text-xs text-zinc-600 mt-0.5">
                            Alquileres y ventas del día con método de pago &ldquo;Falta pagar&rdquo;. No se suman al balance ni al efectivo en caja.
                        </p>
                    </div>

                    <span
                        className={cn(
                            'text-sm font-semibold tabular-nums shrink-0',
                            metrics.faltaPagarTotal > 0 ? 'text-amber-800' : 'text-zinc-500'
                        )}
                    >
                        Total pendiente: {formatPrice(metrics.faltaPagarTotal)}
                    </span>
                </div>

                {/* Divided summary strip: Alquileres vs Ventas pendientes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-zinc-200 rounded-md overflow-hidden border border-zinc-200">
                    <div className="bg-zinc-50 px-4 py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <KeyIcon
                                className={cn(
                                    'size-4 shrink-0',
                                    metrics.alquileresFaltaPagarTotal > 0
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
                                    {metrics.cantAlquileresFaltaPagar}{' '}
                                    {metrics.cantAlquileresFaltaPagar === 1
                                        ? 'alquiler pendiente'
                                        : 'alquileres pendientes'}
                                </span>
                            </div>
                        </div>
                        <span
                            className={cn(
                                'text-sm font-semibold tabular-nums shrink-0',
                                metrics.alquileresFaltaPagarTotal > 0
                                    ? 'text-amber-800'
                                    : 'text-zinc-500'
                            )}
                        >
                            {formatPrice(metrics.alquileresFaltaPagarTotal)}
                        </span>
                    </div>

                    <div className="bg-zinc-50 px-4 py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <ShoppingBagIcon
                                className={cn(
                                    'size-4 shrink-0',
                                    metrics.ventasFaltaPagarTotal > 0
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
                                    {metrics.cantVentasFaltaPagar}{' '}
                                    {metrics.cantVentasFaltaPagar === 1
                                        ? 'venta pendiente'
                                        : 'ventas pendientes'}
                                </span>
                            </div>
                        </div>
                        <span
                            className={cn(
                                'text-sm font-semibold tabular-nums shrink-0',
                                metrics.ventasFaltaPagarTotal > 0
                                    ? 'text-amber-800'
                                    : 'text-zinc-500'
                            )}
                        >
                            {formatPrice(metrics.ventasFaltaPagarTotal)}
                        </span>
                    </div>
                </div>

                {metrics.cantFaltaPagar === 0 ? (
                    <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50/50 px-4 py-5 text-center text-sm text-zinc-600">
                        No hay alquileres ni ventas con método de pago &ldquo;Falta pagar&rdquo; en la fecha seleccionada.
                    </div>
                ) : (
                    <>
                        <div className="hidden sm:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                                        <th scope="col" className="py-2.5 pr-4 font-medium">
                                            Concepto
                                        </th>
                                        <th scope="col" className="py-2.5 px-4 font-medium">
                                            Detalle / Cliente
                                        </th>
                                        <th scope="col" className="py-2.5 px-4 font-medium">
                                            Hora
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
                                    {alquileresPendientesAll.map((alq) => {
                                        const monto = getAlquilerPendienteMonto(alq);
                                        const hora = alq.createdAt
                                            ? new Date(alq.createdAt).toLocaleTimeString('es-PE', {
                                                  hour: '2-digit',
                                                  minute: '2-digit',
                                                  hour12: true,
                                              })
                                            : '—';
                                        return (
                                            <tr key={`alq-fp-${alq.id}`}>
                                                <td className="py-3 pr-4 font-medium text-zinc-950">
                                                    <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">
                                                        Alquiler
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-zinc-600">
                                                    Liquidación de habitación (Falta pagar)
                                                </td>
                                                <td className="py-3 px-4 text-zinc-600 tabular-nums">
                                                    {hora}
                                                </td>
                                                <td className="py-3 pl-4 font-medium tabular-nums text-amber-800 text-right whitespace-nowrap">
                                                    {formatPrice(monto)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {ventasPendientesAll.map((ventaItem) => {
                                        const monto = getVentaMonto(ventaItem);
                                        const hora = ventaItem.createdAt
                                            ? new Date(ventaItem.createdAt).toLocaleTimeString('es-PE', {
                                                  hour: '2-digit',
                                                  minute: '2-digit',
                                                  hour12: true,
                                              })
                                            : '—';
                                        const productosResumen = ventaItem.productoVenta
                                            ?.map((pv) =>
                                                pv.producto?.nombre
                                                    ? `${pv.cantidad}x ${pv.producto.nombre}`
                                                    : null
                                            )
                                            .filter(Boolean)
                                            .join(', ');
                                        return (
                                            <tr key={`venta-fp-${ventaItem.id}`}>
                                                <td className="py-3 pr-4 font-medium text-zinc-950">
                                                    <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">
                                                        Venta
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-zinc-600">
                                                    {ventaItem.cliente || 'Cliente general'}
                                                    {productosResumen ? ` · ${productosResumen}` : ''}
                                                </td>
                                                <td className="py-3 px-4 text-zinc-600 tabular-nums">
                                                    {hora}
                                                </td>
                                                <td className="py-3 pl-4 font-medium tabular-nums text-amber-800 text-right whitespace-nowrap">
                                                    {formatPrice(monto)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <ul className="sm:hidden divide-y divide-zinc-100">
                            {alquileresPendientesAll.map((alq) => {
                                const monto = getAlquilerPendienteMonto(alq);
                                const hora = alq.createdAt
                                    ? new Date(alq.createdAt).toLocaleTimeString('es-PE', {
                                          hour: '2-digit',
                                          minute: '2-digit',
                                          hour12: true,
                                      })
                                    : '—';
                                return (
                                    <li key={`alq-fp-m-${alq.id}`} className="py-3 space-y-1">
                                        <div className="flex items-baseline justify-between gap-3">
                                            <span className="text-sm font-medium text-zinc-950 truncate">
                                                Alquiler · Liquidación de habitación
                                            </span>
                                            <span className="text-sm font-medium tabular-nums text-amber-800 shrink-0">
                                                {formatPrice(monto)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-600 tabular-nums">
                                            Falta pagar · {hora}
                                        </p>
                                    </li>
                                );
                            })}
                            {ventasPendientesAll.map((ventaItem) => {
                                const monto = getVentaMonto(ventaItem);
                                const hora = ventaItem.createdAt
                                    ? new Date(ventaItem.createdAt).toLocaleTimeString('es-PE', {
                                          hour: '2-digit',
                                          minute: '2-digit',
                                          hour12: true,
                                      })
                                    : '—';
                                return (
                                    <li key={`venta-fp-m-${ventaItem.id}`} className="py-3 space-y-1">
                                        <div className="flex items-baseline justify-between gap-3">
                                            <span className="text-sm font-medium text-zinc-950 truncate">
                                                Venta · {ventaItem.cliente || 'Cliente general'}
                                            </span>
                                            <span className="text-sm font-medium tabular-nums text-amber-800 shrink-0">
                                                {formatPrice(monto)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-600 tabular-nums">
                                            Falta pagar · {hora}
                                        </p>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}
            </section>

            {/* 4. INTERACTIVE FILTER & SEARCH TOOLBAR */}
            <section
                aria-label="Filtros del reporte diario"
                className="rounded-lg border border-zinc-200 bg-white p-4 space-y-3.5"
            >
                {/* Row 1: Date Picker & Presets */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-zinc-100">
                    <div className="flex flex-wrap items-center gap-2">
                        <label className="inline-flex h-9 items-center gap-2 rounded-md border border-zinc-300 bg-white px-3 text-xs hover:border-zinc-400 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900 transition-colors">
                            <CalendarIcon
                                aria-hidden="true"
                                className="size-4 text-zinc-500 shrink-0"
                            />
                            <span className="text-zinc-600 font-medium">Fecha:</span>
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
                                className="bg-transparent text-zinc-950 text-xs font-medium focus:outline-none cursor-pointer tabular-nums"
                            />
                        </label>

                        {/* Presets */}
                        <div className="inline-flex h-9 items-center gap-1 rounded-md bg-zinc-100 p-1">
                            {datePresets.map((preset) => {
                                const isSelected = fechaSeleccionada === preset.date;
                                return (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => onChangeFecha(preset.date)}
                                        className={cn(
                                            'h-7 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900',
                                            isSelected
                                                ? 'bg-white text-zinc-950 border border-zinc-200'
                                                : 'text-zinc-600 hover:text-zinc-950'
                                        )}
                                    >
                                        {preset.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-zinc-600">
                        {isLoading && (
                            <span className="inline-flex items-center gap-1.5 text-zinc-900 font-medium">
                                <ArrowPathIcon
                                    aria-hidden="true"
                                    className="size-3.5 animate-spin"
                                />
                                Cargando datos…
                            </span>
                        )}
                        <span className="tabular-nums">
                            {movimientos.length}{' '}
                            {movimientos.length === 1
                                ? 'operación registrada'
                                : 'operaciones registradas'}{' '}
                            el {fechaSeleccionada}
                        </span>
                    </div>
                </div>

                {/* Row 2: Type, Method & Search */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-medium text-zinc-600 mr-1">Tipo:</span>
                        <button
                            type="button"
                            aria-pressed={tipoFiltro === 'todos'}
                            onClick={() => setTipoFiltro('todos')}
                            className={cn(
                                'h-8 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-zinc-900',
                                tipoFiltro === 'todos'
                                    ? 'bg-zinc-900 text-white border-zinc-900'
                                    : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50 hover:border-zinc-400'
                            )}
                        >
                            Todos ({movimientos.length})
                        </button>
                        <button
                            type="button"
                            aria-pressed={tipoFiltro === 'ingreso'}
                            onClick={() => setTipoFiltro('ingreso')}
                            className={cn(
                                'h-8 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-zinc-900',
                                tipoFiltro === 'ingreso'
                                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                                    : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50 hover:border-zinc-400'
                            )}
                        >
                            Solo ingresos ({metrics.cantidadIngresos})
                        </button>
                        <button
                            type="button"
                            aria-pressed={tipoFiltro === 'egreso'}
                            onClick={() => setTipoFiltro('egreso')}
                            className={cn(
                                'h-8 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-zinc-900',
                                tipoFiltro === 'egreso'
                                    ? 'bg-rose-50 text-rose-900 border-rose-300'
                                    : 'bg-white text-zinc-700 border-zinc-300 hover:bg-zinc-50 hover:border-zinc-400'
                            )}
                        >
                            Solo egresos ({metrics.cantidadEgresos})
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={metodoFiltro}
                            onChange={(e) => setMetodoFiltro(e.target.value)}
                            aria-label="Filtrar por método de pago"
                            className="h-9 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none cursor-pointer transition-colors"
                        >
                            <option value="todos">Todos los métodos de pago</option>
                            <option value="efectivo">Efectivo físico</option>
                            <option value="yape">Yape</option>
                            <option value="plin">Plin</option>
                            <option value="tarjeta">Tarjeta / POS</option>
                            <option value="deposito">Depósito / Transferencia</option>
                        </select>

                        <div className="relative flex-1 sm:flex-none min-w-[220px]">
                            <MagnifyingGlassIcon
                                aria-hidden="true"
                                className="pointer-events-none size-4 text-zinc-500 absolute left-2.5 top-1/2 -translate-y-1/2"
                            />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                aria-label="Buscar por concepto o usuario"
                                placeholder="Buscar por concepto o usuario…"
                                className="w-full h-9 rounded-md border border-zinc-300 bg-white pl-8 pr-8 text-xs text-zinc-950 placeholder:text-zinc-500 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-colors"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    aria-label="Limpiar búsqueda"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                                >
                                    <XMarkIcon aria-hidden="true" className="size-3.5" />
                                </button>
                            )}
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="h-9 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer"
                            >
                                Limpiar
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* 5. LIBRO CRONOLÓGICO DE MOVIMIENTOS TABLE */}
            <section className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
                <div className="px-5 py-4 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <div>
                        <h2 className="text-base font-semibold text-zinc-950">
                            Libro cronológico de movimientos
                        </h2>
                        <p className="text-xs text-zinc-600 mt-0.5">
                            Historial detallado de todas las transacciones registradas
                        </p>
                    </div>
                    <span className="text-xs font-medium text-zinc-600 tabular-nums shrink-0">
                        {movimientosFiltrados.length} de {movimientos.length}{' '}
                        {movimientos.length === 1 ? 'operación' : 'operaciones'}
                    </span>
                </div>

                {movimientosFiltrados.length === 0 ? (
                    <div className="p-5">
                        <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50/50 py-8 px-4 text-center space-y-1.5">
                            <p className="text-sm font-medium text-zinc-900">
                                No se encontraron movimientos registrados para la fecha o los filtros aplicados
                            </p>
                            <p className="text-xs text-zinc-600 max-w-md mx-auto">
                                Verifica la fecha seleccionada o limpia los términos de búsqueda para visualizar operaciones.
                            </p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Desktop & tablet rule-based table */}
                        <div className="hidden md:block overflow-x-auto px-5 pb-2">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                                        <th scope="col" className="py-3 pr-3 font-medium">
                                            Hora
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Tipo
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Categoría
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Descripción / concepto
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Método de pago
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Registrado por
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-3 px-3 font-medium text-right"
                                        >
                                            Monto
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-3 pl-3 font-medium text-right"
                                        >
                                            Estado
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100 text-sm">
                                    {movimientosFiltrados.map((mov) => {
                                        const isIngreso = mov.tipo === 'ingreso';
                                        const isAnulado = mov.estado === 'anulado';

                                        return (
                                            <tr
                                                key={mov.id}
                                                className={cn(
                                                    isAnulado && 'opacity-50 line-through'
                                                )}
                                            >
                                                <td className="py-3 pr-3 text-xs text-zinc-600 tabular-nums whitespace-nowrap">
                                                    {mov.hora}
                                                </td>
                                                <td className="py-3 px-3 whitespace-nowrap">
                                                    {isIngreso ? (
                                                        <span className="inline-flex items-center rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-900">
                                                            Ingreso
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-900">
                                                            Egreso
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="py-3 px-3 font-medium text-zinc-950 whitespace-nowrap">
                                                    {mov.categoria}
                                                </td>
                                                <td className="py-3 px-3 max-w-xs truncate text-zinc-600">
                                                    {mov.descripcion || '—'}
                                                </td>
                                                <td className="py-3 px-3 whitespace-nowrap text-xs text-zinc-700">
                                                    {mov.metodoPago}
                                                </td>
                                                <td className="py-3 px-3 text-xs text-zinc-600 whitespace-nowrap">
                                                    {mov.responsable}
                                                </td>
                                                <td className="py-3 px-3 text-right whitespace-nowrap">
                                                    <span
                                                        className={cn(
                                                            'tabular-nums font-semibold',
                                                            isIngreso
                                                                ? 'text-emerald-700'
                                                                : 'text-rose-700'
                                                        )}
                                                    >
                                                        {isIngreso ? '+' : '-'}
                                                        {formatPrice(mov.monto)}
                                                    </span>
                                                </td>
                                                <td className="py-3 pl-3 text-right whitespace-nowrap">
                                                    {isAnulado ? (
                                                        <span className="inline-flex items-center rounded border border-zinc-300 bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">
                                                            Anulado
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center rounded bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">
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

                        {/* Phone & narrow tablet stacked two-line rows */}
                        <ul className="md:hidden divide-y divide-zinc-100 px-4">
                            {movimientosFiltrados.map((mov) => {
                                const isIngreso = mov.tipo === 'ingreso';
                                const isAnulado = mov.estado === 'anulado';

                                return (
                                    <li
                                        key={mov.id}
                                        className={cn(
                                            'py-3.5 space-y-1.5',
                                            isAnulado && 'opacity-50 line-through'
                                        )}
                                    >
                                        <div className="flex items-baseline justify-between gap-3">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center rounded border px-1.5 py-0.5 text-xs font-medium shrink-0',
                                                        isIngreso
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                                                            : 'border-rose-200 bg-rose-50 text-rose-900'
                                                    )}
                                                >
                                                    {isIngreso ? 'Ingreso' : 'Egreso'}
                                                </span>
                                                <span className="text-sm font-medium text-zinc-950 truncate">
                                                    {mov.categoria}
                                                </span>
                                            </div>
                                            <span
                                                className={cn(
                                                    'text-sm font-semibold tabular-nums shrink-0',
                                                    isIngreso
                                                        ? 'text-emerald-700'
                                                        : 'text-rose-700'
                                                )}
                                            >
                                                {isIngreso ? '+' : '-'}
                                                {formatPrice(mov.monto)}
                                            </span>
                                        </div>
                                        {mov.descripcion && (
                                            <p className="text-xs text-zinc-700">
                                                {mov.descripcion}
                                            </p>
                                        )}
                                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-600 tabular-nums">
                                            <span>{mov.hora}</span>
                                            <span aria-hidden="true" className="text-zinc-300">
                                                ·
                                            </span>
                                            <span>{mov.metodoPago}</span>
                                            <span aria-hidden="true" className="text-zinc-300">
                                                ·
                                            </span>
                                            <span>{mov.responsable}</span>
                                            {isAnulado && (
                                                <>
                                                    <span
                                                        aria-hidden="true"
                                                        className="text-zinc-300"
                                                    >
                                                        ·
                                                    </span>
                                                    <span className="font-medium text-zinc-700">
                                                        Anulado
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </>
                )}
            </section>
        </div>
    );
};

export default ResumenDiarioTab;

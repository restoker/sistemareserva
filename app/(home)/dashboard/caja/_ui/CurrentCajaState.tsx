'use client';

import { Alquileres, Caja, Egresos, Ingresos, Recojo, Venta } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import { cn } from '@heroui/react';
import {
    BanknotesIcon,
    CalculatorIcon,
    CalendarDaysIcon,
    ClockIcon,
    KeyIcon,
    LockClosedIcon,
    ShoppingBagIcon,
    TruckIcon,
    UserIcon,
} from '@heroicons/react/24/outline';
import React, { useEffect, useMemo, useState } from 'react';
import ModalCerrarCaja from './ModalCerrarCaja';

interface IProps {
    caja: Caja;
    egresos: Egresos[];
    otrosIngresos: Ingresos[];
    ingresosVenta: Ingresos[];
    alquileres: Alquileres[];
    ventas: Venta[];
    alquileresFaltaPagar?: Alquileres[];
    ventasFaltaPagar?: Venta[];
    recojos: Recojo[];
    ingresosAdelantosAlquiler: Ingresos[];
}

const isFaltaPagarNombre = (nombre?: string | null) =>
    nombre?.trim().toLowerCase() === 'falta pagar';

const getVentaMonto = (ventaItem: Venta) => {
    const montoComprobante = Number(ventaItem.comprobantePago?.monto ?? 0);
    if (montoComprobante > 0) return montoComprobante;
    return (
        ventaItem.productoVenta?.reduce(
            (sum, item) => sum + Number(item.precio || 0) * Number(item.cantidad || 0),
            0
        ) || 0
    );
};

const getAlquilerPendienteMonto = (alq: Alquileres) => {
    if (Number(alq.recivio || 0) > 0) return Number(alq.recivio);
    const neto = Math.max(0, Number(alq.total || 0) - Number(alq.descuento || 0));
    return neto > 0 ? neto : Number(alq.total || 0);
};

const CurrentCajaState = ({
    caja,
    egresos,
    otrosIngresos,
    ingresosVenta,
    alquileres,
    ventas,
    alquileresFaltaPagar = [],
    ventasFaltaPagar = [],
    recojos,
    ingresosAdelantosAlquiler,
}: IProps) => {
    const [closemodal, setClosemodal] = useState(false);

    // Pure memoized financial calculations incorporating room advances and paid sales
    const metrics = useMemo(() => {
        let plin = 0;
        let yape = 0;
        let tarjeta = 0;
        let deposito = 0;
        let efectivo = 0;

        const processPayment = (nombre?: string | null, monto: number = 0) => {
            if (!nombre || !monto || isFaltaPagarNombre(nombre)) return;
            const lower = nombre.toLowerCase();
            if (lower.includes('plin')) {
                plin += monto;
            } else if (lower.includes('yape')) {
                yape += monto;
            } else if (lower.includes('tarjeta') || lower.includes('card') || lower.includes('pos')) {
                tarjeta += monto;
            } else if (
                lower.includes('deposito') ||
                lower.includes('depósito') ||
                lower.includes('transferencia') ||
                lower.includes('bcp')
            ) {
                deposito += monto;
            } else if (lower.includes('efectivo') || lower.includes('cash')) {
                efectivo += monto;
            } else {
                efectivo += monto;
            }
        };

        let otrosIngresosTotal = 0;
        otrosIngresos.forEach((ing) => {
            if (isFaltaPagarNombre(ing.tipoPago?.nombre)) return;
            otrosIngresosTotal += ing.monto;
            processPayment(ing.tipoPago?.nombre, ing.monto);
        });

        // Ventas pagadas (excluye tipo de pago "Falta pagar")
        const ventasPagadasList = ventas.filter((v) => !isFaltaPagarNombre(v.tipoDePago?.nombre));
        const ventasPendientesExtra = ventas.filter((v) => isFaltaPagarNombre(v.tipoDePago?.nombre));
        const ventasPendientesAll = [...ventasFaltaPagar, ...ventasPendientesExtra];

        const ingresosVentaPagadosList = ingresosVenta.filter(
            (ing) => !isFaltaPagarNombre(ing.tipoPago?.nombre)
        );

        let ingresosVentaTotal = 0;
        ventasPagadasList.forEach((v) => {
            const monto = getVentaMonto(v);
            ingresosVentaTotal += monto;
            processPayment(v.tipoDePago?.nombre, monto);
        });
        ingresosVentaPagadosList.forEach((ing) => {
            ingresosVentaTotal += ing.monto;
            processPayment(ing.tipoPago?.nombre, ing.monto);
        });

        // Alquileres pagados (excluye tipo de pago "Falta pagar")
        const alquileresPagadosList = alquileres.filter(
            (alq) => !isFaltaPagarNombre(alq.tipoPago?.nombre)
        );
        const alquileresPendientesExtra = alquileres.filter((alq) =>
            isFaltaPagarNombre(alq.tipoPago?.nombre)
        );
        const alquileresPendientesAll = [...alquileresFaltaPagar, ...alquileresPendientesExtra];

        let alquileresTotal = 0;
        alquileresPagadosList.forEach((alq) => {
            alquileresTotal += alq.recivio;
            processPayment(alq.tipoPago?.nombre, alq.recivio);
        });

        // Totales separados para "Falta pagar" (NO se suman a caja ni a efectivo)
        let alquileresFaltaPagarTotal = 0;
        alquileresPendientesAll.forEach((alq) => {
            alquileresFaltaPagarTotal += getAlquilerPendienteMonto(alq);
        });

        let ventasFaltaPagarTotal = 0;
        ventasPendientesAll.forEach((v) => {
            ventasFaltaPagarTotal += getVentaMonto(v);
        });

        const faltaPagarTotal = alquileresFaltaPagarTotal + ventasFaltaPagarTotal;

        let adelantoAlquilerTotal = 0;
        ingresosAdelantosAlquiler.forEach((ing) => {
            if (isFaltaPagarNombre(ing.tipoPago?.nombre)) return;
            adelantoAlquilerTotal += ing.monto;
            processPayment(ing.tipoPago?.nombre, ing.monto);
        });

        let recojosTotal = 0;
        recojos.forEach((rec) => {
            if (isFaltaPagarNombre(rec.tipoPagoRecojo?.nombre)) return;
            recojosTotal += rec.precio;
            processPayment(rec.tipoPagoRecojo?.nombre, rec.precio);
        });

        let egresosTotal = 0;
        egresos.forEach((eg) => {
            egresosTotal += eg.monto;
        });

        const totalIngresos =
            otrosIngresosTotal +
            ingresosVentaTotal +
            alquileresTotal +
            recojosTotal +
            adelantoAlquilerTotal;
        const saldoFinal = caja.montoApertura + totalIngresos - egresosTotal;
        const efectivoEnCaja = caja.montoApertura + efectivo - egresosTotal;
        const pagosDigitales = yape + plin + tarjeta + deposito;
        const hospedajeGrupoTotal = alquileresTotal + adelantoAlquilerTotal;
        const comercialGrupoTotal = ingresosVentaTotal + recojosTotal + otrosIngresosTotal;

        const hasFlow = totalIngresos > 0;
        const pct = (amount: number) => (hasFlow ? Math.round((amount / totalIngresos) * 100) : 0);

        const pctEfectivo = pct(efectivo);
        const pctDigital = hasFlow ? Math.max(0, 100 - pctEfectivo) : 0;
        const pctYape = pct(yape);
        const pctPlin = pct(plin);
        const pctTarjeta = pct(tarjeta);
        const pctDeposito = pct(deposito);

        const pctHospedajeGrupo = pct(hospedajeGrupoTotal);
        const pctComercialGrupo = hasFlow ? Math.max(0, 100 - pctHospedajeGrupo) : 0;

        const pctAlquileres = pct(alquileresTotal);
        const pctAdelantos = pct(adelantoAlquilerTotal);
        const pctVentas = pct(ingresosVentaTotal);
        const pctRecojos = pct(recojosTotal);
        const pctOtrosIngresos = pct(otrosIngresosTotal);

        const cantVentasPagadas = ventasPagadasList.length + ingresosVentaPagadosList.length;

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
            hospedajeGrupoTotal,
            comercialGrupoTotal,
            alquileresFaltaPagarTotal,
            ventasFaltaPagarTotal,
            faltaPagarTotal,
            alquileresPendientesAll,
            ventasPendientesAll,
            cantAlquileresFaltaPagar: alquileresPendientesAll.length,
            cantVentasFaltaPagar: ventasPendientesAll.length,
            cantFaltaPagar: alquileresPendientesAll.length + ventasPendientesAll.length,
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
            pctHospedajeGrupo,
            pctComercialGrupo,
            pctAlquileres,
            pctAdelantos,
            pctVentas,
            pctRecojos,
            pctOtrosIngresos,
            cantAlquileres: alquileresPagadosList.length,
            cantAdelantos: ingresosAdelantosAlquiler.length,
            cantVentas: cantVentasPagadas,
            cantOtrosIngresos: otrosIngresos.length,
            cantEgresos: egresos.length,
            cantRecojos: recojos.length,
            totalOperaciones:
                alquileresPagadosList.length +
                ingresosAdelantosAlquiler.length +
                cantVentasPagadas +
                otrosIngresos.length +
                recojos.length,
        };
    }, [
        caja.montoApertura,
        otrosIngresos,
        ingresosVenta,
        alquileres,
        alquileresFaltaPagar,
        ingresosAdelantosAlquiler,
        recojos,
        egresos,
        ventas,
        ventasFaltaPagar,
    ]);

    const fechaFormateada = useMemo(() => {
        if (!caja.fechaApertura) return { fecha: '—', hora: '—' };
        const dateObj = new Date(caja.fechaApertura);
        return {
            fecha: dateObj.toLocaleDateString('es-PE', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }),
            hora: dateObj.toLocaleTimeString('es-PE', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
            }),
        };
    }, [caja.fechaApertura]);

    const [nowMs, setNowMs] = useState<number | null>(null);

    useEffect(() => {
        const update = () => setNowMs(Date.now());
        update();
        const intervalId = window.setInterval(update, 60_000);
        return () => window.clearInterval(intervalId);
    }, []);

    const tiempoTranscurrido = useMemo(() => {
        if (!caja.fechaApertura || nowMs === null) return null;
        const diffMs = nowMs - new Date(caja.fechaApertura).getTime();
        if (diffMs < 0) return null;
        const hours = Math.floor(diffMs / (1000 * 60 * 60));
        const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        if (hours === 0) return `${minutes} min`;
        return `${hours} h ${minutes} min`;
    }, [caja.fechaApertura, nowMs]);

    const cajeroNombre = useMemo(() => {
        if (!caja.usuario) return 'Operador no asignado';
        return `${caja.usuario.name ?? ''} ${caja.usuario.lastname ?? ''}`.trim() || 'Operador';
    }, [caja.usuario]);

    const paymentChannels = [
        {
            id: 'efectivo',
            label: 'Efectivo',
            detail: 'Gaveta física',
            amount: metrics.efectivo,
            pct: metrics.pctEfectivo,
            bar: 'bg-[#15803d]',
            dot: 'bg-[#15803d]',
            pill: 'bg-[#ecfdf3] border-[#bbf0d0] text-[#0b4f26]',
            amountInk: 'text-[#0f5e2e]',
        },
        {
            id: 'yape',
            label: 'Yape',
            detail: 'Billetera móvil',
            amount: metrics.yape,
            pct: metrics.pctYape,
            bar: 'bg-[#742284]',
            dot: 'bg-[#742284]',
            pill: 'bg-[#faf0fc] border-[#e7c8ee] text-[#5c1969]',
            amountInk: 'text-[#5c1969]',
        },
        {
            id: 'plin',
            label: 'Plin',
            detail: 'Billetera móvil',
            amount: metrics.plin,
            pct: metrics.pctPlin,
            bar: 'bg-[#0097a7]',
            dot: 'bg-[#0097a7]',
            pill: 'bg-[#ecfafb] border-[#b7e8ee] text-[#0b5660]',
            amountInk: 'text-[#0b5660]',
        },
        {
            id: 'tarjeta',
            label: 'Tarjeta / POS',
            detail: 'Terminal bancario',
            amount: metrics.tarjeta,
            pct: metrics.pctTarjeta,
            bar: 'bg-[#1d5fbf]',
            dot: 'bg-[#1d5fbf]',
            pill: 'bg-[#eff5ff] border-[#c8dcfb] text-[#144080]',
            amountInk: 'text-[#144080]',
        },
        {
            id: 'deposito',
            label: 'Depósito / Transferencia',
            detail: 'Abono en cuenta',
            amount: metrics.deposito,
            pct: metrics.pctDeposito,
            bar: 'bg-[#c26d0a]',
            dot: 'bg-[#c26d0a]',
            pill: 'bg-[#fff8ec] border-[#f6d9a8] text-[#7a4204]',
            amountInk: 'text-[#7a4204]',
        },
    ];

    const activePaymentChannels = paymentChannels.filter((channel) => channel.amount > 0);

    const revenueSources = [
        {
            id: 'hospedaje',
            label: 'Hospedaje y alquileres',
            detail: `${metrics.cantAlquileres} ${metrics.cantAlquileres === 1 ? 'liquidación' : 'liquidaciones'}`,
            amount: metrics.alquileresTotal,
            pct: metrics.pctAlquileres,
            primary: true,
            icon: KeyIcon,
        },
        {
            id: 'adelantos',
            label: 'Adelantos de reserva',
            detail: `${metrics.cantAdelantos} ${metrics.cantAdelantos === 1 ? 'anticipo cobrado' : 'anticipos cobrados'}`,
            amount: metrics.adelantoAlquilerTotal,
            pct: metrics.pctAdelantos,
            primary: false,
            icon: CalendarDaysIcon,
        },
        {
            id: 'ventas',
            label: 'Ventas market y cafetería',
            detail: `${metrics.cantVentas} ${metrics.cantVentas === 1 ? 'comprobante' : 'comprobantes'}`,
            amount: metrics.ingresosVentaTotal,
            pct: metrics.pctVentas,
            primary: false,
            icon: ShoppingBagIcon,
        },
        {
            id: 'recojos',
            label: 'Recojos y traslados',
            detail: `${metrics.cantRecojos} ${metrics.cantRecojos === 1 ? 'servicio' : 'servicios'}`,
            amount: metrics.recojosTotal,
            pct: metrics.pctRecojos,
            primary: false,
            icon: TruckIcon,
        },
        {
            id: 'otros',
            label: 'Otros ingresos',
            detail: `${metrics.cantOtrosIngresos} ${metrics.cantOtrosIngresos === 1 ? 'registro adicional' : 'registros adicionales'}`,
            amount: metrics.otrosIngresosTotal,
            pct: metrics.pctOtrosIngresos,
            primary: false,
            icon: BanknotesIcon,
        },
    ];

    return (
        <div className="light-form w-full max-w-7xl mx-auto space-y-6 pb-8 text-zinc-950">
            <ModalCerrarCaja
                open={closemodal}
                setOpen={setClosemodal}
                idCaja={caja.id}
                monto={metrics.saldoFinal}
                efectivoEnCaja={metrics.efectivoEnCaja}
            />

            {/* 1. PAGE TITLE & SHIFT CONTEXT */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Control de caja
                        </h1>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-900">
                            <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-emerald-600"
                            />
                            Turno activo
                        </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-600">
                        <span className="inline-flex items-center gap-1.5">
                            <UserIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                            <span>
                                Cajero:{' '}
                                <strong className="font-medium text-zinc-900">{cajeroNombre}</strong>
                            </span>
                        </span>
                        <span aria-hidden="true" className="text-zinc-300 hidden sm:inline">
                            ·
                        </span>
                        <span className="tabular-nums">
                            Apertura {fechaFormateada.fecha}, {fechaFormateada.hora}
                            {tiempoTranscurrido ? ` (${tiempoTranscurrido} en curso)` : ''}
                        </span>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setClosemodal(true)}
                    className="inline-flex h-9 w-full sm:w-auto items-center justify-center gap-2 rounded-md bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer shrink-0"
                >
                    <LockClosedIcon className="size-4 shrink-0" aria-hidden="true" />
                    <span>Cerrar caja</span>
                </button>
            </header>

            {/* 2. DIVIDED KPI STRIP — LEAD FIGURE FIRST (1px hairlines, flat white surfaces) */}
            <section
                aria-label="Resumen financiero del turno"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200"
            >
                {/* Lead answer figure: Balance total en libros */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-zinc-600 block">
                            Balance total en libros
                        </span>
                        <p className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums text-zinc-950">
                            {formatPrice(metrics.saldoFinal)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        <span className="font-medium text-zinc-900">{metrics.totalOperaciones}</span>{' '}
                        {metrics.totalOperaciones === 1 ? 'operación registrada' : 'operaciones registradas'}
                    </p>
                </div>

                {/* Efectivo físico esperado en gaveta */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-zinc-600 block">
                            Efectivo en gaveta
                        </span>
                        <p
                            className={cn(
                                'mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                metrics.efectivoEnCaja === 0 ? 'text-zinc-500' : 'text-zinc-950'
                            )}
                        >
                            {formatPrice(metrics.efectivoEnCaja)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        Cobrado en efectivo:{' '}
                        <span className="font-medium text-zinc-900">
                            {formatPrice(metrics.efectivo)}
                        </span>
                    </p>
                </div>

                {/* Recaudación digital */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-zinc-600 block">
                            Recaudación digital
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
                        <span className="font-medium text-zinc-900">{metrics.pctDigital}%</span> de los
                        ingresos del turno
                    </p>
                </div>

                {/* Egresos */}
                <div className="bg-white p-5 flex flex-col justify-between">
                    <div>
                        <span className="text-xs font-medium text-zinc-600 block">
                            Egresos del turno
                        </span>
                        <p
                            className={cn(
                                'mt-2 text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                metrics.egresosTotal > 0 ? 'text-rose-700' : 'text-zinc-500'
                            )}
                        >
                            {metrics.egresosTotal > 0
                                ? `-${formatPrice(metrics.egresosTotal)}`
                                : formatPrice(0)}
                        </p>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        {metrics.cantEgresos} {metrics.cantEgresos === 1 ? 'salida' : 'salidas'} ·
                        Apertura{' '}
                        <span className="font-medium text-zinc-900">
                            {formatPrice(metrics.montoApertura)}
                        </span>
                    </p>
                </div>
            </section>

            {/* 3. SHIFT RECONCILIATION LEDGER BAR */}
            <section
                aria-label="Cuadre contable del turno"
                className="rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3.5 sm:px-5"
            >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-zinc-700">
                        <CalculatorIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                        <span className="text-sm font-medium text-zinc-900">Cuadre del turno</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 text-xs tabular-nums">
                        <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1">
                            <span className="text-zinc-600">Apertura</span>
                            <span className="font-semibold text-zinc-950">
                                {formatPrice(metrics.montoApertura)}
                            </span>
                        </div>

                        <span className="text-zinc-500 font-medium" aria-hidden="true">
                            +
                        </span>

                        <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1">
                            <span className="text-zinc-600">Ingresos</span>
                            <span
                                className={cn(
                                    'font-semibold',
                                    metrics.totalIngresos > 0 ? 'text-emerald-700' : 'text-zinc-600'
                                )}
                            >
                                +{formatPrice(metrics.totalIngresos)}
                            </span>
                        </div>

                        <span className="text-zinc-500 font-medium" aria-hidden="true">
                            −
                        </span>

                        <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 py-1">
                            <span className="text-zinc-600">Egresos</span>
                            <span
                                className={cn(
                                    'font-semibold',
                                    metrics.egresosTotal > 0 ? 'text-rose-700' : 'text-zinc-600'
                                )}
                            >
                                -{formatPrice(metrics.egresosTotal)}
                            </span>
                        </div>

                        <span className="text-zinc-500 font-medium" aria-hidden="true">
                            =
                        </span>

                        <div className="inline-flex items-center gap-1.5 rounded-md border border-zinc-900 bg-white px-3 py-1">
                            <span className="text-zinc-600">Saldo</span>
                            <span className="font-semibold text-zinc-950">
                                {formatPrice(metrics.saldoFinal)}
                            </span>
                        </div>
                    </div>
                </div>
            </section>

            {/* 4. TWO-COLUMN ANALYTICAL BREAKDOWN (Balanced 5-row structure) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
                {/* COLUMN 1: CANALES DE PAGO */}
                <section className="rounded-lg border border-zinc-200 bg-white p-5 flex flex-col">
                    <div className="flex items-baseline justify-between gap-3 pb-3.5 border-b border-zinc-100">
                        <div className="min-w-0">
                            <h2 className="text-base font-semibold text-zinc-950">
                                Canales de pago
                            </h2>
                            <p className="text-xs text-zinc-600 mt-0.5">
                                Distribución de cobros recibidos en el turno
                            </p>
                        </div>
                        <span className="text-sm font-semibold tabular-nums text-zinc-950 shrink-0">
                            {formatPrice(metrics.totalIngresos)}
                        </span>
                    </div>

                    {/* Proportional 5-channel stacked bar with 2px seams (legend lists active channels only) */}
                    <div className="py-3.5 border-b border-zinc-100 space-y-2">
                        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs text-zinc-600 tabular-nums">
                            {activePaymentChannels.length === 0 ? (
                                <span>Sin cobros registrados en el turno</span>
                            ) : (
                                activePaymentChannels.map((channel) => (
                                    <span
                                        key={channel.id}
                                        className="inline-flex items-center gap-1.5"
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={cn('size-2 rounded-xs shrink-0', channel.dot)}
                                        />
                                        <span>{channel.label}</span>
                                        <span className="font-medium text-zinc-950">
                                            {channel.pct}%
                                        </span>
                                    </span>
                                ))
                            )}
                        </div>
                        <div
                            className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden flex gap-0.5"
                            role="img"
                            aria-label={
                                activePaymentChannels.length === 0
                                    ? 'Sin cobros registrados'
                                    : activePaymentChannels
                                          .map((c) => `${c.label} ${c.pct}%`)
                                          .join(', ')
                            }
                        >
                            {activePaymentChannels.map((channel) => (
                                <div
                                    key={channel.id}
                                    style={{
                                        width: `${(channel.amount / metrics.totalIngresos) * 100}%`,
                                    }}
                                    className={cn(
                                        'h-full transition-[width] duration-300 ease-out',
                                        channel.bar
                                    )}
                                    title={`${channel.label}: ${formatPrice(channel.amount)} (${channel.pct}%)`}
                                />
                            ))}
                        </div>
                    </div>

                    {/* 5 Payment channel rows with brand-coded pale pills, left indicator, and proportional bars */}
                    <ul className="divide-y divide-zinc-100 mt-1 flex-1">
                        {paymentChannels.map((channel) => (
                            <li key={channel.id} className="py-3 flex items-stretch gap-3">
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'w-1 rounded-full shrink-0 transition-opacity',
                                        channel.bar,
                                        channel.amount > 0 ? 'opacity-100' : 'opacity-25'
                                    )}
                                />
                                <div className="flex-1 min-w-0 space-y-2">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="min-w-0 space-y-1">
                                            <span
                                                className={cn(
                                                    'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-semibold max-w-full',
                                                    channel.pill
                                                )}
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'size-1.5 rounded-full shrink-0',
                                                        channel.dot
                                                    )}
                                                />
                                                <span className="truncate">{channel.label}</span>
                                            </span>
                                            <span className="text-xs text-zinc-600 block">
                                                {channel.detail}
                                            </span>
                                        </div>
                                        <div className="text-right shrink-0 tabular-nums">
                                            <span
                                                className={cn(
                                                    'text-sm font-semibold block',
                                                    channel.amount > 0
                                                        ? channel.amountInk
                                                        : 'text-zinc-500'
                                                )}
                                            >
                                                {formatPrice(channel.amount)}
                                            </span>
                                            <span className="text-xs text-zinc-600 block">
                                                {channel.pct}%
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
                                                    channel.bar
                                                )}
                                            />
                                        )}
                                    </div>
                                </div>
                            </li>
                        ))}
                    </ul>
                </section>

                {/* COLUMN 2: ORIGEN DE INGRESOS */}
                <section className="rounded-lg border border-zinc-200 bg-white p-5 flex flex-col">
                    <div className="flex items-baseline justify-between gap-3 pb-3.5 border-b border-zinc-100">
                        <div className="min-w-0">
                            <h2 className="text-base font-semibold text-zinc-950">
                                Origen de ingresos
                            </h2>
                            <p className="text-xs text-zinc-600 mt-0.5">
                                Desglose por concepto operativo del hotel
                            </p>
                        </div>
                        <span className="text-xs font-medium tabular-nums text-zinc-600 shrink-0">
                            {metrics.totalOperaciones}{' '}
                            {metrics.totalOperaciones === 1 ? 'operación' : 'operaciones'}
                        </span>
                    </div>

                    {/* Proportional stacked bar — Hospedaje & Adelantos vs Market & Otros */}
                    <div className="py-3.5 border-b border-zinc-100 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600 tabular-nums">
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    aria-hidden="true"
                                    className="size-2 rounded-xs bg-[#1d5fbf] shrink-0"
                                />
                                <span>Hospedaje y adelantos</span>
                                <span className="font-medium text-zinc-950">
                                    {metrics.pctHospedajeGrupo}%
                                </span>
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <span
                                    aria-hidden="true"
                                    className="size-2 rounded-xs bg-zinc-400 shrink-0"
                                />
                                <span>Market y otros</span>
                                <span className="font-medium text-zinc-950">
                                    {metrics.pctComercialGrupo}%
                                </span>
                            </span>
                        </div>
                        <div
                            className="w-full h-1.5 rounded-full bg-zinc-100 overflow-hidden flex gap-0.5"
                            role="img"
                            aria-label={`Hospedaje y adelantos ${metrics.pctHospedajeGrupo}%, Market y otros ${metrics.pctComercialGrupo}%`}
                        >
                            {metrics.pctHospedajeGrupo > 0 && (
                                <div
                                    style={{ width: `${metrics.pctHospedajeGrupo}%` }}
                                    className="h-full bg-[#1d5fbf] transition-[width] duration-300 ease-out"
                                    title={`Hospedaje y adelantos: ${metrics.pctHospedajeGrupo}%`}
                                />
                            )}
                            {metrics.pctComercialGrupo > 0 && (
                                <div
                                    style={{ width: `${metrics.pctComercialGrupo}%` }}
                                    className="h-full bg-zinc-400 transition-[width] duration-300 ease-out"
                                    title={`Market y otros: ${metrics.pctComercialGrupo}%`}
                                />
                            )}
                        </div>
                    </div>

                    {/* 5 Revenue source rows matching left card geometry */}
                    <ul className="divide-y divide-zinc-100 mt-1 flex-1">
                        {revenueSources.map((source) => {
                            const SourceIcon = source.icon;
                            return (
                                <li key={source.id} className="py-3 space-y-2">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-start gap-2.5 min-w-0">
                                            <SourceIcon
                                                aria-hidden="true"
                                                className={cn(
                                                    'size-4 shrink-0 mt-0.5',
                                                    source.amount > 0
                                                        ? 'text-zinc-700'
                                                        : 'text-zinc-400'
                                                )}
                                            />
                                            <div className="min-w-0">
                                                <span className="text-sm font-medium text-zinc-950 block truncate">
                                                    {source.label}
                                                </span>
                                                <span className="text-xs text-zinc-600 block tabular-nums">
                                                    {source.detail}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0 tabular-nums">
                                            <span
                                                className={cn(
                                                    'text-sm font-semibold block',
                                                    source.amount > 0
                                                        ? 'text-zinc-950'
                                                        : 'text-zinc-500'
                                                )}
                                            >
                                                {formatPrice(source.amount)}
                                            </span>
                                            <span className="text-xs text-zinc-600 block">
                                                {source.pct}%
                                            </span>
                                        </div>
                                    </div>
                                    <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
                                        {source.amount > 0 && (
                                            <div
                                                style={{
                                                    width: `${(source.amount / metrics.totalIngresos) * 100}%`,
                                                }}
                                                className={cn(
                                                    'h-full rounded-full transition-[width] duration-300 ease-out',
                                                    source.primary ? 'bg-[#1d5fbf]' : 'bg-zinc-400'
                                                )}
                                            />
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            </div>

            {/* 4.5 PENDING PAYMENTS SECTION (FALTA PAGAR — SEPARATE FROM CASH TOTALS) */}
            <section
                aria-label="Pendientes de cobro (Falta pagar)"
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
                            Alquileres y ventas con método de pago &ldquo;Falta pagar&rdquo;. No se suman al saldo ni al efectivo en caja.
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
                        No hay alquileres ni ventas con método de pago &ldquo;Falta pagar&rdquo; en este turno.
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
                                    {metrics.alquileresPendientesAll.map((alq) => {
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
                                    {metrics.ventasPendientesAll.map((ventaItem) => {
                                        const monto = getVentaMonto(ventaItem);
                                        const hora = ventaItem.createdAt
                                            ? new Date(ventaItem.createdAt).toLocaleTimeString('es-PE', {
                                                  hour: '2-digit',
                                                  minute: '2-digit',
                                                  hour12: true,
                                              })
                                            : '—';
                                        const compLabel = ventaItem.comprobantePago?.tipoComprobantePago
                                            ? `${ventaItem.comprobantePago.tipoComprobantePago.nombre} (${ventaItem.comprobantePago.tipoComprobantePago.serie})`
                                            : '';
                                        return (
                                            <tr key={`venta-fp-${ventaItem.id}`}>
                                                <td className="py-3 pr-4 font-medium text-zinc-950">
                                                    <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">
                                                        Venta
                                                    </span>
                                                </td>
                                                <td className="py-3 px-4 text-zinc-600">
                                                    {ventaItem.cliente || 'Cliente general'}
                                                    {compLabel ? ` · ${compLabel}` : ''}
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
                            {metrics.alquileresPendientesAll.map((alq) => {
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
                            {metrics.ventasPendientesAll.map((ventaItem) => {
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

            {/* 5. SHIFT EXPENSES AUDIT TABLE (EGRESOS DEL TURNO) */}
            <section className="rounded-lg border border-zinc-200 bg-white p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3.5 border-b border-zinc-100">
                    <div>
                        <div className="flex items-center gap-2">
                            <h2 className="text-base font-semibold text-zinc-950">
                                Egresos del turno
                            </h2>
                            <span className="text-xs font-medium text-zinc-600 tabular-nums">
                                {metrics.cantEgresos}{' '}
                                {metrics.cantEgresos === 1 ? 'salida' : 'salidas'}
                            </span>
                        </div>
                        <p className="text-xs text-zinc-600 mt-0.5">
                            Salidas de dinero registradas contra la caja activa
                        </p>
                    </div>

                    <span
                        className={cn(
                            'text-sm font-semibold tabular-nums',
                            metrics.egresosTotal > 0 ? 'text-rose-700' : 'text-zinc-500'
                        )}
                    >
                        Total:{' '}
                        {metrics.egresosTotal > 0
                            ? `-${formatPrice(metrics.egresosTotal)}`
                            : formatPrice(0)}
                    </span>
                </div>

                {egresos.length === 0 ? (
                    <div className="rounded-md border border-dashed border-zinc-300 bg-zinc-50/50 px-4 py-6 text-center text-sm text-zinc-600">
                        No se han registrado egresos durante el turno activo.
                    </div>
                ) : (
                    <>
                        {/* Desktop & tablet rule-based table (no header band, no zebra) */}
                        <div className="hidden sm:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                                        <th scope="col" className="py-2.5 pr-4 font-medium">
                                            Motivo
                                        </th>
                                        <th scope="col" className="py-2.5 px-4 font-medium">
                                            Descripción
                                        </th>
                                        <th scope="col" className="py-2.5 px-4 font-medium">
                                            Comprobante
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-2.5 pl-4 font-medium text-right"
                                        >
                                            Monto
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100 text-sm">
                                    {egresos.map((eg) => {
                                        const comprobante = eg.tipoDocumento
                                            ? `${eg.tipoDocumento} ${eg.serie ?? ''}-${eg.numero ?? ''}`.trim()
                                            : 'Recibo interno';
                                        return (
                                            <tr key={eg.id}>
                                                <td className="py-3 pr-4 font-medium text-zinc-950">
                                                    {eg.motivo || 'Egreso de caja'}
                                                </td>
                                                <td className="py-3 px-4 text-zinc-600">
                                                    {eg.descripcion || '—'}
                                                </td>
                                                <td className="py-3 px-4 text-zinc-600 tabular-nums">
                                                    {comprobante}
                                                </td>
                                                <td className="py-3 pl-4 font-medium tabular-nums text-rose-700 text-right whitespace-nowrap">
                                                    -{formatPrice(eg.monto)}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Phone two-line list view */}
                        <ul className="sm:hidden divide-y divide-zinc-100">
                            {egresos.map((eg) => {
                                const comprobante = eg.tipoDocumento
                                    ? `${eg.tipoDocumento} ${eg.serie ?? ''}-${eg.numero ?? ''}`.trim()
                                    : 'Recibo interno';
                                return (
                                    <li key={eg.id} className="py-3 space-y-1">
                                        <div className="flex items-baseline justify-between gap-3">
                                            <span className="text-sm font-medium text-zinc-950 truncate">
                                                {eg.motivo || 'Egreso de caja'}
                                            </span>
                                            <span className="text-sm font-medium tabular-nums text-rose-700 shrink-0">
                                                -{formatPrice(eg.monto)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-600 tabular-nums">
                                            {eg.descripcion ? `${eg.descripcion} · ` : ''}
                                            {comprobante}
                                        </p>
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

export default CurrentCajaState;

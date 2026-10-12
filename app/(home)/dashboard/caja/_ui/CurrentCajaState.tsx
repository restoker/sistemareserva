'use client';
import { Alquileres, Caja, Egresos, Ingresos, Recojo, Venta } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import React, { useMemo, useRef, useState } from 'react';
import ModalCerrarCaja from './ModalCerrarCaja';
import { Icon } from '@iconify/react';
// import { gsap } from 'gsap';
// import { useGSAP } from '@gsap/react';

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
    const containerRef = useRef<HTMLDivElement>(null);

    // Pure memoized financial calculations incorporating room advances
    const metrics = useMemo(() => {
        let plin = 0;
        let yape = 0;
        let tarjeta = 0;
        let efectivo = 0;

        const processPayment = (nombre?: string | null, monto: number = 0) => {
            if (!nombre || !monto) return;
            const lower = nombre.toLowerCase();
            if (lower.includes('plin')) {
                plin += monto;
            } else if (lower.includes('yape')) {
                yape += monto;
            } else if (lower.includes('tarjeta') || lower.includes('card')) {
                tarjeta += monto;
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
        const pagosDigitales = yape + plin + tarjeta;

        const totalFlujo = totalIngresos || 1;
        const pctEfectivo = Math.round((efectivo / totalFlujo) * 100);
        const pctDigital = Math.round((pagosDigitales / totalFlujo) * 100);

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
            pctEfectivo,
            pctDigital,
            cantAlquileres: alquileres.length,
            cantAdelantos: ingresosAdelantosAlquiler.length,
            cantVentas: ventas.length,
            cantOtrosIngresos: otrosIngresos.length,
            cantEgresos: egresos.length,
            cantRecojos: recojos.length,
        };
    }, [caja.montoApertura, otrosIngresos, ingresosVenta, alquileres, ingresosAdelantosAlquiler, recojos, egresos, ventas]);

    // GSAP entrance staggered motion effect
    // useGSAP(
    //     () => {
    //         if (!containerRef.current) return;
    //         const cards = containerRef.current.querySelectorAll('.bento-card');
    //         gsap.fromTo(
    //             cards,
    //             { opacity: 0, y: 24, scale: 0.97 },
    //             {
    //                 opacity: 1,
    //                 y: 0,
    //                 scale: 1,
    //                 duration: 0.55,
    //                 stagger: 0.06,
    //                 ease: 'power3.out',
    //             }
    //         );
    //     },
    //     { scope: containerRef }
    // );

    const fechaFormateada = useMemo(() => {
        if (!caja.fechaApertura) return { fecha: 'N/A', hora: 'N/A' };
        const dateObj = new Date(caja.fechaApertura);
        return {
            fecha: dateObj.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }),
            hora: dateObj.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit', hour12: true }),
        };
    }, [caja.fechaApertura]);

    return (
        <div ref={containerRef} className="w-full max-w-7xl mx-auto space-y-6 p-2 sm:p-4 md:p-6 text-zinc-100">
            <ModalCerrarCaja
                open={closemodal}
                setOpen={setClosemodal}
                idCaja={caja.id}
                monto={metrics.saldoFinal}
            />

            {/* EXECUTIVE HERO HEADER */}
            <div className="bento-card relative overflow-hidden rounded-3xl bg-linear-to-r from-zinc-950 via-zinc-900 to-zinc-950 border border-zinc-800/80 p-6 md:p-8 shadow-2xl backdrop-blur-xl">
                {/* Ambient Radial Background Overlay */}
                <div className="absolute -top-24 -right-24 h-96 w-96 rounded-full bg-lime-500/10 blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    {/* Left: Session metadata & Operator */}
                    <div className="space-y-3 max-w-2xl">
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold tracking-wide uppercase">
                                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                                Caja Abierta
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400 bg-zinc-800/60 px-3 py-1 rounded-full border border-zinc-700/50">
                                <Icon icon="solar:clock-circle-bold" className="text-zinc-300 w-3.5 h-3.5" />
                                Apertura: {fechaFormateada.fecha} • {fechaFormateada.hora}
                            </span>
                        </div>

                        <div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-sans">
                                Control de Caja & Balance
                            </h1>
                            <p className="text-sm sm:text-base text-zinc-400 mt-1 flex items-center gap-2">
                                <Icon icon="solar:user-circle-bold-duotone" className="w-5 h-5 text-lime-400" />
                                Operador asignado: <span className="font-semibold text-zinc-200">{caja.usuario.name} {caja.usuario.lastname}</span>
                            </p>
                        </div>
                    </div>

                    {/* Right: Closing CTA button */}
                    <div className="flex items-center">
                        <button
                            onClick={() => setClosemodal(true)}
                            className="w-full md:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-linear-to-r from-red-600 via-rose-600 to-red-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-sm tracking-wide shadow-lg shadow-red-950/50 border border-red-500/30 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer group"
                        >
                            <Icon icon="solar:lock-keyhole-bold-duotone" className="w-5 h-5 transition-transform group-hover:rotate-12" />
                            <span>Cerrar Caja</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* GAPLESS FINANCIAL BENTO MATRIX */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-5 grid-flow-dense">

                {/* CARD 1: SALDO TOTAL ESTIMADO (SPAN 2 COLS) */}
                <div className="bento-card lg:col-span-2 relative overflow-hidden rounded-3xl bg-linear-to-br from-zinc-900 via-zinc-900/90 to-emerald-950/40 border border-emerald-500/30 p-6 md:p-7 shadow-xl group hover:border-emerald-500/50 transition-all duration-300 flex flex-col justify-between min-h-[220px]">
                    <div className="absolute -bottom-16 -right-16 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all pointer-events-none" />

                    <div className="flex justify-between items-start">
                        <div>
                            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400/90 bg-emerald-950/60 border border-emerald-800/40 px-3 py-1 rounded-full">
                                Balance Total Estimado
                            </span>
                            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight mt-3 font-sans">
                                {formatPrice(metrics.saldoFinal)}
                            </h2>
                        </div>
                        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:vault-bold-duotone" className="w-8 h-8" />
                        </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-zinc-800/80 grid grid-cols-3 gap-2 text-center text-xs">
                        <div className="bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/50">
                            <span className="text-zinc-400 block text-[11px]">Apertura</span>
                            <span className="font-semibold text-zinc-200">{formatPrice(metrics.montoApertura)}</span>
                        </div>
                        <div className="bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/50">
                            <span className="text-zinc-400 block text-[11px]">Total Ingresos</span>
                            <span className="font-semibold text-emerald-400">+{formatPrice(metrics.totalIngresos)}</span>
                        </div>
                        <div className="bg-zinc-900/60 p-2.5 rounded-xl border border-zinc-800/50">
                            <span className="text-zinc-400 block text-[11px]">Egresos</span>
                            <span className="font-semibold text-rose-400">-{formatPrice(metrics.egresosTotal)}</span>
                        </div>
                    </div>
                </div>

                {/* CARD 2: EFECTIVO EN CAJA (SPAN 1 COL) */}
                <div className="bento-card relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 shadow-xl group hover:border-amber-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-amber-400/90">
                                Efectivo Físico
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-sans">
                                {formatPrice(metrics.efectivoEnCaja)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:wallet-money-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Ingresos Cash:</span>
                        <span className="font-semibold text-amber-300">+{formatPrice(metrics.efectivo)}</span>
                    </div>
                </div>

                {/* CARD 3: TOTAL EGRESOS (SPAN 1 COL) */}
                <div className="bento-card relative overflow-hidden rounded-3xl bg-linear-to-br from-zinc-900 to-rose-950/30 border border-rose-500/20 p-6 shadow-xl group hover:border-rose-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
                                Total Egresos
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-rose-400 tracking-tight mt-1 font-sans">
                                -{formatPrice(metrics.egresosTotal)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:card-send-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Salidas registradas:</span>
                        <span className="font-semibold text-rose-300">{metrics.cantEgresos} egresos</span>
                    </div>
                </div>

                {/* CARD 4: ALQUILERES & HOSPEDAJE */}
                <div className="bento-card relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 shadow-xl group hover:border-sky-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
                                Hospedaje & Alquiler
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-sans">
                                {formatPrice(metrics.alquileresTotal)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:bed-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Habitaciones alquiladas:</span>
                        <span className="font-semibold text-sky-300">{metrics.cantAlquileres} registros</span>
                    </div>
                </div>

                {/* CARD 5: ADELANTOS DE RESERVAS / HABITACIONES */}
                <div className="bento-card relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 shadow-xl group hover:border-teal-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                                Adelanto reserva/alquiler
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-sans">
                                {formatPrice(metrics.adelantoAlquilerTotal)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-teal-500/10 border border-teal-500/20 text-teal-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:card-recive-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Adelantos recibidos:</span>
                        <span className="font-semibold text-teal-300">{metrics.cantAdelantos} ingresos</span>
                    </div>
                </div>

                {/* CARD 6: VENTAS DE PRODUCTOS */}
                <div className="bento-card relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 shadow-xl group hover:border-lime-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-lime-400">
                                Ventas Productos
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-sans">
                                {formatPrice(metrics.ingresosVentaTotal)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-lime-500/10 border border-lime-500/20 text-lime-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:cart-large-minimalistic-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Ventas procesadas:</span>
                        <span className="font-semibold text-lime-300">{metrics.cantVentas} ventas</span>
                    </div>
                </div>

                {/* CARD 7: OTROS INGRESOS & RECOJOS */}
                <div className="bento-card relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800 p-6 shadow-xl group hover:border-purple-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div className="flex justify-between items-start">
                        <div className="space-y-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-purple-400">
                                Otros & Recojos
                            </span>
                            <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-1 font-sans">
                                {formatPrice(metrics.otrosIngresosTotal + metrics.recojosTotal)}
                            </p>
                        </div>
                        <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:hand-stars-bold-duotone" className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                        <span>Movimientos varios:</span>
                        <span className="font-semibold text-purple-300">{metrics.cantOtrosIngresos + metrics.cantRecojos} ítems</span>
                    </div>
                </div>

                {/* CARD 8: RECAUDACIÓN DIGITAL & VIRTUAL (SPAN 2 COLS ON MD/LG) */}
                <div className="bento-card lg:col-span-2 relative overflow-hidden rounded-3xl bg-linear-to-br from-zinc-900 via-zinc-900 to-purple-950/30 border border-purple-500/20 p-6 md:p-7 shadow-xl group hover:border-purple-500/40 transition-all duration-300 flex flex-col justify-between">
                    <div>
                        <div className="flex justify-between items-center mb-4">
                            <div className="flex items-center gap-2">
                                <Icon icon="solar:qr-code-bold-duotone" className="w-5 h-5 text-purple-400" />
                                <span className="text-xs font-bold uppercase tracking-wider text-purple-300">
                                    Canales Virtuales / Digitales
                                </span>
                            </div>
                            <span className="text-xs font-extrabold text-purple-400 bg-purple-950/60 border border-purple-800/40 px-3 py-1 rounded-full">
                                Total: {formatPrice(metrics.pagosDigitales)}
                            </span>
                        </div>

                        {/* DIGITAL CHANNELS BREAKDOWN */}
                        <div className="grid grid-cols-3 gap-3">
                            {/* YAPE */}
                            <div className="bg-purple-950/30 border border-purple-500/20 p-3.5 rounded-2xl text-center space-y-1">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300 block">Yape</span>
                                <span className="text-lg font-bold text-white block">{formatPrice(metrics.yape)}</span>
                            </div>

                            {/* PLIN */}
                            <div className="bg-cyan-950/30 border border-cyan-500/20 p-3.5 rounded-2xl text-center space-y-1">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 block">Plin</span>
                                <span className="text-lg font-bold text-white block">{formatPrice(metrics.plin)}</span>
                            </div>

                            {/* TARJETA */}
                            <div className="bg-blue-950/30 border border-blue-500/20 p-3.5 rounded-2xl text-center space-y-1">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300 block">Tarjeta</span>
                                <span className="text-lg font-bold text-white block">{formatPrice(metrics.tarjeta)}</span>
                            </div>
                        </div>
                    </div>

                    {/* RELATIVE DISTRIBUTION BAR */}
                    <div className="mt-5 pt-4 border-t border-zinc-800/80">
                        <div className="flex justify-between text-xs text-zinc-400 mb-1.5 font-medium">
                            <span>Distribución de Ingresos</span>
                            <span>{metrics.pctEfectivo}% Efectivo • {metrics.pctDigital}% Digital</span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-zinc-800 overflow-hidden flex">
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

            </div>
        </div>
    );
};

export default CurrentCajaState;
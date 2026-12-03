'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    ArrowLeftIcon,
    CheckCircleIcon,
    ClockIcon,
    ExclamationCircleIcon,
    PrinterIcon,
} from '@heroicons/react/24/outline';
import { cn } from '@heroui/react';
import formatPrice from '@/lib/format-price';
import Image from 'next/image';

interface ReservaComprobante {
    id: string;
    pago: number;
    precioAcordado: number;
    duracion: number | null;
    adelanto: number | null;
    precioRecojo: number | null;
    fechaEntrada: Date;
    fechaSalida: Date;
    estado: string | null;
    isReingreso?: boolean | null;
    habitacion: {
        nombre: string | null;
        numero: number;
    } | null;
    clienteReservante: {
        nombreCompleto: string;
        numeroDocumento: string;
        telefono: string;
        direccion: string | null;
    } | null;
    tipoPago: {
        nombre: string;
    } | null;
    userReservante: {
        username: string;
        name: string;
    } | null;
    recojo?: {
        id: string;
        precio: number;
        isPaid: boolean | null;
        esSoloTraslado: boolean | null;
        traslado: boolean | null;
        tipoPagoRecojo?: {
            nombre: string;
        } | null;
    } | null;
}

interface AlquilerComprobante {
    id: string;
    total: number;
    recivio: number;
    descuento: number;
    tipoPagoNombre: string | null;
    habitacion: {
        nombre: string | null;
        numero: number;
    } | null;
    estadias: Array<{
        id: string;
        pago: number;
        adelanto: number | null;
        precioAcordado: number;
        estadoPago: string;
        fechaEntrada: Date;
        fechaSalida: Date;
        habitacion: {
            nombre: string | null;
            numero: number;
        } | null;
        huespedPrincipal: {
            nombreCompleto: string;
            numeroDocumento: string;
            telefono: string | null;
            direccion: string | null;
        } | null;
    }>;
    adicionales: Array<{
        cantidad: number;
        precio: number;
        total: number | null;
        observacion: string;
        productoNombre: string | null;
    }>;
}

interface HospedajeComprobante {
    id: string;
    pago: number;
    adelanto: number | null;
    precioAcordado: number;
    estadoPago: string;
    checkOut: boolean | null;
    fechaEntrada: Date;
    fechaSalida: Date;
    habitacion: {
        nombre: string | null;
        numero: number;
    } | null;
    huespedPrincipal: {
        nombreCompleto: string;
        numeroDocumento: string;
        telefono: string | null;
        direccion: string | null;
    } | null;
    clienteReservante: {
        nombreCompleto: string;
        numeroDocumento: string;
        telefono: string | null;
        direccion: string | null;
    } | null;
    tipoPagoNombre: string | null;
    adelantoComprobante: {
        monto: number;
        descripcion: string;
    } | null;
    recojos: Array<{
        precio: number;
        isPaid: boolean | null;
        esSoloTraslado: boolean | null;
        traslado: boolean | null;
        comprobantePagoId: number | null;
    }>;
}

interface RecojoComprobante {
    id: string;
    precio: number;
    isPaid: boolean | null;
    esSoloTraslado: boolean | null;
    traslado: boolean | null;
    observacion: string;
    tipoPagoNombre: string | null;
    habitacion: {
        nombre: string | null;
        numero: number;
    } | null;
    cliente: {
        nombreCompleto: string;
        numeroDocumento: string;
        telefono: string | null;
        direccion: string | null;
    } | null;
}

interface ComprobanteDetalleProps {
    comprobante: {
        id: number;
        numero: string;
        monto: number;
        estado: boolean | null;
        direccion?: string | null;
        telefono?: string | null;
        numeroDocumento?: string | null;
        nombre?: string | null;
        createdAt: Date;
        tipoComprobantePago: {
            id: number;
            nombre: string;
            serie: string;
            correlative: number;
        };
    };
    empresa: {
        id?: string;
        nombre?: string | null;
        razonSocial?: string | null;
        ruc?: string | null;
        direccion?: string | null;
        telefono?: string | null;
        email?: string | null;
        logo?: string | null;
        igv?: number | null;
    } | null;
    emisorNombre?: string | null;
    reservas?: ReservaComprobante[];
    venta?: {
        id: number;
        cliente: string | null;
        numeroDocument: string | null;
        direccion: string | null;
        productoVenta: Array<{
            cantidad: number;
            precio: number;
            producto: {
                nombre: string;
            };
        }>;
        adicional: Array<{
            cantidad: number;
            precio: number;
            producto: {
                nombre: string;
            };
        }>;
        tipoDePago: {
            nombre: string;
        } | null;
        user: {
            username: string;
        } | null;
    } | null;
    alquiler?: AlquilerComprobante | null;
    hospedaje?: HospedajeComprobante | null;
    recojo?: RecojoComprobante | null;
}

const round2 = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

const isFaltaPagarNombre = (nombre?: string | null) =>
    (nombre ?? '').trim().toLowerCase() === 'falta pagar';

const getNightsCount = (entrada: Date | string, salida: Date | string, fallback?: number | null) => {
    if (fallback && fallback > 0) return fallback;
    const start = new Date(entrada);
    const end = new Date(salida);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 1;
    const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    const diff = Math.round((endDay.getTime() - startDay.getTime()) / (1000 * 60 * 60 * 24));
    return Math.max(1, diff);
};

const getMobilityLabel = (
    esSoloTraslado?: boolean | null,
    traslado?: boolean | null
) => {
    if (esSoloTraslado) return 'Servicio de traslado';
    if (traslado) return 'Servicio de recojo y traslado';
    return 'Servicio de recojo';
};

const formatDisplayDate = (value: Date | string) =>
    new Date(value).toLocaleDateString('es-PE', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

export const ComprobanteDetalle = ({
    comprobante,
    empresa,
    emisorNombre,
    reservas = [],
    venta,
    alquiler,
    hospedaje,
    recojo,
}: ComprobanteDetalleProps) => {
    const [currentUrl, setCurrentUrl] = useState('');

    useEffect(() => {
        setCurrentUrl(window.location.href);
    }, []);

    const handlePrint = () => {
        window.print();
    };

    let items: Array<{ descripcion: string; cantidad: number; precioUnitario: number; total: number }> = [];
    let totalServicio = round2(Number(comprobante.monto || 0));
    let montoAdelanto = round2(Number(comprobante.monto || 0));
    let descuentoAplicado = 0;
    let faltaPagar = 0;
    let abonoComprobanteActual: number | null = null;
    let clienteNombre = comprobante.nombre?.trim() || 'Cliente general';
    let clienteDoc = comprobante.numeroDocumento?.trim() || '—';
    let clienteDireccion = comprobante.direccion?.trim() || '—';
    let clienteTelefono = comprobante.telefono?.trim() || '—';
    let formaPago = 'Efectivo';
    let cajero = emisorNombre?.trim() || 'Sistema';
    let estadiaPeriodo: { entrada: Date | string; salida: Date | string } | null = null;

    if (reservas.length > 0) {
        const principal = reservas[0];
        clienteNombre = principal.clienteReservante?.nombreCompleto?.trim() || clienteNombre;
        clienteDoc = principal.clienteReservante?.numeroDocumento?.trim() || clienteDoc;
        clienteDireccion = principal.clienteReservante?.direccion?.trim() || clienteDireccion;
        clienteTelefono = principal.clienteReservante?.telefono?.trim() || clienteTelefono;
        formaPago = principal.tipoPago?.nombre || formaPago;
        cajero =
            principal.userReservante?.name ||
            principal.userReservante?.username ||
            cajero;
        estadiaPeriodo = {
            entrada: principal.fechaEntrada,
            salida: principal.fechaSalida,
        };

        let sumServicio = 0;
        let sumPagado = 0;
        let allFaltaPagar = true;

        for (const res of reservas) {
            const noches = getNightsCount(res.fechaEntrada, res.fechaSalida, res.duracion);
            const costoHabitacion = round2(
                Number(res.pago || Number(res.precioAcordado || 0) * noches || 0)
            );
            const habLabel =
                res.habitacion?.nombre ||
                `Habitación ${res.habitacion?.numero ?? ''}`.trim();
            const prefijo = res.isReingreso ? 'Reingreso: ' : '';

            items.push({
                descripcion: `${prefijo}Alquiler ${habLabel} (${noches} ${noches === 1 ? 'noche' : 'noches'})`,
                cantidad: noches,
                precioUnitario: round2(costoHabitacion / noches),
                total: costoHabitacion,
            });
            sumServicio += costoHabitacion;

            const reservaEsFaltaPagar = isFaltaPagarNombre(res.tipoPago?.nombre);
            if (!reservaEsFaltaPagar) {
                allFaltaPagar = false;
                sumPagado += Number(res.adelanto || 0);
            }

            // Usar el registro de recojo real como fuente de verdad (si fue pagado, también se descuenta del saldo pendiente)
            const costoRecojo = res.recojo
                ? round2(Number(res.recojo.precio || res.precioRecojo || 0))
                : 0;

            if (costoRecojo > 0) {
                const recojoPagado = Boolean(res.recojo?.isPaid);
                const movilidadBase = getMobilityLabel(
                    res.recojo?.esSoloTraslado,
                    res.recojo?.traslado
                );
                items.push({
                    descripcion: `${prefijo}${movilidadBase} (${recojoPagado ? 'pagado' : 'por cobrar'})`,
                    cantidad: 1,
                    precioUnitario: costoRecojo,
                    total: costoRecojo,
                });
                sumServicio += costoRecojo;
                if (recojoPagado) {
                    allFaltaPagar = false;
                    sumPagado += costoRecojo;
                }
            }
        }

        totalServicio = round2(sumServicio);
        if (sumPagado === 0 && !allFaltaPagar && Number(comprobante.monto || 0) > 0) {
            montoAdelanto = round2(Math.min(totalServicio, Number(comprobante.monto || 0)));
        } else {
            montoAdelanto = round2(Math.min(totalServicio, sumPagado));
        }
        faltaPagar = round2(Math.max(0, totalServicio - montoAdelanto));
    } else if (alquiler) {
        const estPrincipal = alquiler.estadias[0] ?? null;
        clienteNombre =
            comprobante.nombre?.trim() ||
            estPrincipal?.huespedPrincipal?.nombreCompleto?.trim() ||
            clienteNombre;
        clienteDoc =
            comprobante.numeroDocumento?.trim() ||
            estPrincipal?.huespedPrincipal?.numeroDocumento?.trim() ||
            clienteDoc;
        clienteDireccion =
            comprobante.direccion?.trim() ||
            estPrincipal?.huespedPrincipal?.direccion?.trim() ||
            clienteDireccion;
        clienteTelefono =
            comprobante.telefono?.trim() ||
            estPrincipal?.huespedPrincipal?.telefono?.trim() ||
            clienteTelefono;
        formaPago = alquiler.tipoPagoNombre || formaPago;
        if (estPrincipal) {
            estadiaPeriodo = {
                entrada: estPrincipal.fechaEntrada,
                salida: estPrincipal.fechaSalida,
            };
        }

        let adelantosPrevios = 0;
        for (const est of alquiler.estadias) {
            const noches = getNightsCount(est.fechaEntrada, est.fechaSalida);
            const costoHab = round2(Number(est.pago || 0));
            const habLabel =
                est.habitacion?.nombre ||
                `Habitación ${est.habitacion?.numero ?? alquiler.habitacion?.numero ?? ''}`.trim();
            if (costoHab > 0) {
                items.push({
                    descripcion: `Alquiler ${habLabel} (${noches} ${noches === 1 ? 'noche' : 'noches'})`,
                    cantidad: noches,
                    precioUnitario: round2(costoHab / noches),
                    total: costoHab,
                });
            }
            adelantosPrevios += Number(est.adelanto || 0);
        }

        for (const ad of alquiler.adicionales) {
            const cant = Math.max(1, Number(ad.cantidad || 1));
            const totalItem = round2(Number(ad.total ?? Number(ad.precio || 0) * cant));
            items.push({
                descripcion: ad.productoNombre || ad.observacion || 'Consumo adicional',
                cantidad: cant,
                precioUnitario: round2(totalItem / cant),
                total: totalItem,
            });
        }

        if (items.length === 0) {
            const habLabel =
                alquiler.habitacion?.nombre ||
                `Habitación ${alquiler.habitacion?.numero ?? ''}`.trim();
            const bruto = round2(Number(alquiler.total || comprobante.monto || 0));
            items.push({
                descripcion: `Liquidación de hospedaje y consumos (${habLabel})`,
                cantidad: 1,
                precioUnitario: bruto,
                total: bruto,
            });
        }

        const totalBruto = round2(
            items.reduce((acc, curr) => acc + curr.total, 0) ||
            Number(alquiler.total || comprobante.monto || 0)
        );
        descuentoAplicado = round2(Math.max(0, Number(alquiler.descuento || 0)));
        totalServicio = round2(Math.max(0, totalBruto - descuentoAplicado));

        const checkoutEsFaltaPagar = isFaltaPagarNombre(alquiler.tipoPagoNombre);
        if (checkoutEsFaltaPagar) {
            montoAdelanto = round2(Math.min(totalServicio, adelantosPrevios));
            faltaPagar = round2(Math.max(0, totalServicio - montoAdelanto));
        } else {
            montoAdelanto = totalServicio;
            faltaPagar = 0;
            const cobradoEnCheckout = round2(Math.max(0, Number(alquiler.recivio || 0)));
            if (cobradoEnCheckout > 0 && Math.abs(cobradoEnCheckout - totalServicio) >= 0.01) {
                abonoComprobanteActual = cobradoEnCheckout;
            }
        }
    } else if (hospedaje) {
        const persona = hospedaje.huespedPrincipal ?? hospedaje.clienteReservante;
        clienteNombre = persona?.nombreCompleto?.trim() || clienteNombre;
        clienteDoc = persona?.numeroDocumento?.trim() || clienteDoc;
        clienteDireccion = persona?.direccion?.trim() || clienteDireccion;
        clienteTelefono = persona?.telefono?.trim() || clienteTelefono;
        formaPago = hospedaje.tipoPagoNombre || formaPago;
        estadiaPeriodo = {
            entrada: hospedaje.fechaEntrada,
            salida: hospedaje.fechaSalida,
        };

        const noches = getNightsCount(hospedaje.fechaEntrada, hospedaje.fechaSalida);
        const costoHabitacion = round2(Number(hospedaje.pago || 0));
        const habLabel =
            hospedaje.habitacion?.nombre ||
            `Habitación ${hospedaje.habitacion?.numero ?? ''}`.trim();

        items.push({
            descripcion: `Alquiler ${habLabel} (${noches} ${noches === 1 ? 'noche' : 'noches'})`,
            cantidad: noches,
            precioUnitario: round2(costoHabitacion / noches),
            total: costoHabitacion,
        });

        let costoRecojosComprobante = 0;
        let recojosPagadosComprobante = 0;
        for (const rc of hospedaje.recojos) {
            if (rc.comprobantePagoId !== comprobante.id) continue;
            const precioRc = round2(Number(rc.precio || 0));
            if (precioRc <= 0) continue;
            const pagadoRc = Boolean(rc.isPaid);
            items.push({
                descripcion: `${getMobilityLabel(rc.esSoloTraslado, rc.traslado)} (${pagadoRc ? 'pagado' : 'por cobrar'})`,
                cantidad: 1,
                precioUnitario: precioRc,
                total: precioRc,
            });
            costoRecojosComprobante += precioRc;
            if (pagadoRc) {
                recojosPagadosComprobante += precioRc;
            }
        }

        totalServicio = round2(costoHabitacion + costoRecojosComprobante);

        const adelantoHabitacionTotal =
            hospedaje.estadoPago === 'pagado'
                ? costoHabitacion
                : Math.min(costoHabitacion, Number(hospedaje.adelanto || 0));

        montoAdelanto = round2(
            Math.min(totalServicio, adelantoHabitacionTotal + recojosPagadosComprobante)
        );
        faltaPagar = round2(Math.max(0, totalServicio - montoAdelanto));

        const montoEsteComprobante = round2(
            Number(hospedaje.adelantoComprobante?.monto ?? comprobante.monto ?? 0)
        );
        if (montoEsteComprobante > 0 && Math.abs(montoEsteComprobante - montoAdelanto) >= 0.01) {
            abonoComprobanteActual = montoEsteComprobante;
        }
    } else if (venta) {
        clienteNombre = venta.cliente?.trim() || clienteNombre;
        clienteDoc = venta.numeroDocument?.trim() || clienteDoc;
        clienteDireccion = venta.direccion?.trim() || clienteDireccion;
        formaPago = venta.tipoDePago?.nombre || formaPago;
        cajero = venta.user?.username || cajero;

        const prods = (venta.productoVenta.length > 0 ? venta.productoVenta : venta.adicional) || [];
        items = prods.map((p) => {
            const cant = Math.max(1, Number(p.cantidad || 1));
            const precio = Number(p.precio || 0);
            return {
                descripcion: p.producto?.nombre || 'Producto',
                cantidad: cant,
                precioUnitario: round2(precio),
                total: round2(cant * precio),
            };
        });
        totalServicio = round2(
            items.reduce((acc, curr) => acc + curr.total, 0) || Number(comprobante.monto || 0)
        );

        if (isFaltaPagarNombre(venta.tipoDePago?.nombre)) {
            montoAdelanto = 0;
            faltaPagar = totalServicio;
        } else {
            montoAdelanto = round2(Math.min(totalServicio, Number(comprobante.monto || totalServicio)));
            faltaPagar = round2(Math.max(0, totalServicio - montoAdelanto));
        }
    } else if (recojo) {
        clienteNombre = recojo.cliente?.nombreCompleto?.trim() || clienteNombre;
        clienteDoc = recojo.cliente?.numeroDocumento?.trim() || clienteDoc;
        clienteDireccion = recojo.cliente?.direccion?.trim() || clienteDireccion;
        clienteTelefono = recojo.cliente?.telefono?.trim() || clienteTelefono;
        formaPago = recojo.tipoPagoNombre || formaPago;

        const costoRecojo = round2(Number(recojo.precio || comprobante.monto || 0));
        const habSuffix = recojo.habitacion
            ? ` (${recojo.habitacion.nombre || `Habitación ${recojo.habitacion.numero}`})`
            : '';

        items.push({
            descripcion: `${getMobilityLabel(recojo.esSoloTraslado, recojo.traslado)}${habSuffix}`,
            cantidad: 1,
            precioUnitario: costoRecojo,
            total: costoRecojo,
        });

        totalServicio = costoRecojo;
        const pagado = Boolean(recojo.isPaid) && !isFaltaPagarNombre(recojo.tipoPagoNombre);
        montoAdelanto = pagado ? costoRecojo : 0;
        faltaPagar = pagado ? 0 : costoRecojo;
    } else {
        const montoFallback = round2(Number(comprobante.monto || 0));
        items.push({
            descripcion: 'Servicio de hospedaje / consumo',
            cantidad: 1,
            precioUnitario: montoFallback,
            total: montoFallback,
        });
        totalServicio = montoFallback;
        montoAdelanto = montoFallback;
        faltaPagar = 0;
    }

    const subtotal = round2(totalServicio / 1.18);
    const igv = round2(totalServicio - subtotal);
    const tipoNombre = comprobante.tipoComprobantePago?.nombre || 'Comprobante';
    const esElectronico =
        tipoNombre.toLowerCase().includes('boleta') || tipoNombre.toLowerCase().includes('factura');
    const tituloDocumento = esElectronico ? `${tipoNombre} electrónica` : tipoNombre;
    const serieNumero = `${comprobante.tipoComprobantePago?.serie || 'B001'}-${comprobante.numero}`;
    const fechaEmision = new Date(comprobante.createdAt).toLocaleString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });

    const isAnulado = comprobante.estado === false;
    const backHref = reservas.length > 0 ? '/dashboard/reservas' : '/dashboard/comprobantes';
    const backLabel = reservas.length > 0 ? 'Volver a reservas' : 'Volver a comprobantes';

    const empresaNombre = empresa?.nombre || empresa?.razonSocial || 'Hotel Sol Del Oriente';
    const empresaContacto = [empresa?.direccion, empresa?.telefono].filter(Boolean).join(' · ');

    return (
        <div
            data-ui="comprobante-detail-viewer"
            className="light-form min-h-screen bg-zinc-50 text-zinc-950 px-4 py-6 sm:px-6 sm:py-8 print:min-h-0 print:bg-white print:p-0"
        >
            <div className="max-w-4xl mx-auto space-y-5 print:max-w-none print:space-y-0">
                {/* Top Action Bar (hidden on print) */}
                <nav
                    aria-label="Acciones del comprobante"
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden"
                >
                    <Link
                        href={backHref}
                        className="inline-flex h-9 items-center justify-center sm:justify-start gap-2 rounded-md border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                    >
                        <ArrowLeftIcon className="size-4 text-zinc-600 shrink-0" aria-hidden="true" />
                        <span>{backLabel}</span>
                    </Link>

                    <button
                        type="button"
                        onClick={handlePrint}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 active:bg-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                    >
                        <PrinterIcon className="size-4 shrink-0" aria-hidden="true" />
                        <span>Imprimir / Guardar PDF</span>
                    </button>
                </nav>

                {/* Comprobante White Sheet */}
                <article className="rounded-lg border border-zinc-200 bg-white p-6 sm:p-8 space-y-6 print:border-none print:rounded-none print:p-0">
                    {/* 1. Document Header: Issuer + Document Identity */}
                    <header className="flex flex-col md:flex-row md:items-start justify-between gap-5 pb-6 border-b border-zinc-200">
                        <div className="flex items-start gap-3.5 min-w-0">
                            {empresa?.logo ? (
                                <Image
                                    width={0}
                                    height={0}
                                    sizes='100vw'
                                    src={empresa.logo}
                                    alt={empresaNombre}
                                    className="h-12 w-auto object-contain rounded border border-zinc-200 bg-white p-1 shrink-0"
                                />
                            ) : null}
                            <div className="min-w-0 space-y-1">
                                <p className="text-base font-semibold text-zinc-950 tracking-tight">
                                    {empresaNombre}
                                </p>
                                <p className="text-xs text-zinc-600 tabular-nums">
                                    RUC {empresa?.ruc || '—'}
                                </p>
                                {empresaContacto && (
                                    <p className="text-xs text-zinc-600 leading-relaxed">
                                        {empresaContacto}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="w-full md:w-auto md:min-w-60 rounded-md border border-zinc-200 bg-zinc-50 px-5 py-3.5 md:text-right space-y-1.5">
                            <div className="flex md:justify-end">
                                {isAnulado ? (
                                    <span className="inline-flex items-center rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-900">
                                        Anulado
                                    </span>
                                ) : faltaPagar > 0 ? (
                                    <span className="inline-flex items-center rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">
                                        Saldo pendiente
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-900">
                                        Pagado
                                    </span>
                                )}
                            </div>
                            <h1 className="text-lg sm:text-xl font-semibold text-zinc-950 tracking-tight leading-snug">
                                {tituloDocumento}
                            </h1>
                            <p className="text-sm font-semibold text-zinc-800 tabular-nums">
                                N.° {serieNumero}
                            </p>
                        </div>
                    </header>

                    {/* 2. Divided Key Figures Strip */}
                    <section
                        aria-label="Resumen de importes del comprobante"
                        className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-zinc-200 rounded-md overflow-hidden border border-zinc-200"
                    >
                        <div className="bg-zinc-50 px-4 py-3.5 flex flex-col justify-between gap-1">
                            <span className="text-xs font-medium text-zinc-600">
                                Total del servicio
                            </span>
                            <p className="text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                                {formatPrice(totalServicio)}
                            </p>
                            <span className="text-xs text-zinc-600 tabular-nums">
                                {items.length} {items.length === 1 ? 'concepto' : 'conceptos'}
                                {descuentoAplicado > 0 ? ` · Desc. ${formatPrice(descuentoAplicado)}` : ''}
                            </span>
                        </div>

                        <div className="bg-zinc-50 px-4 py-3.5 flex flex-col justify-between gap-1">
                            <span className="text-xs font-medium text-zinc-600">
                                Abonado / a cuenta
                            </span>
                            <p
                                className={cn(
                                    'text-xl font-semibold tracking-tight tabular-nums',
                                    montoAdelanto > 0 ? 'text-emerald-700' : 'text-zinc-500'
                                )}
                            >
                                {formatPrice(montoAdelanto)}
                            </p>
                            <span className="text-xs text-zinc-600 truncate tabular-nums">
                                {abonoComprobanteActual !== null
                                    ? `Este comprobante: ${formatPrice(abonoComprobanteActual)} · ${formaPago}`
                                    : `Forma de pago: ${formaPago}`}
                            </span>
                        </div>

                        <div className="bg-zinc-50 px-4 py-3.5 flex flex-col justify-between gap-1">
                            <span className="text-xs font-medium text-zinc-600">
                                Saldo pendiente
                            </span>
                            <p
                                className={cn(
                                    'text-xl font-semibold tracking-tight tabular-nums',
                                    !isAnulado && faltaPagar > 0 ? 'text-amber-800' : 'text-zinc-500'
                                )}
                            >
                                {formatPrice(faltaPagar)}
                            </p>
                            <span className="text-xs text-zinc-600">
                                {isAnulado
                                    ? 'Comprobante anulado'
                                    : faltaPagar > 0
                                        ? 'Por cobrar'
                                        : 'Sin saldo pendiente'}
                            </span>
                        </div>
                    </section>

                    {/* 3. Client & Emission Metadata */}
                    <section
                        aria-label="Datos del cliente y de emisión"
                        className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-zinc-200 text-sm"
                    >
                        <div className="space-y-2">
                            <h2 className="text-xs font-semibold text-zinc-600">
                                Datos del cliente
                            </h2>
                            <dl className="space-y-1.5 text-sm">
                                <div className="flex flex-col">
                                    <dt className="sr-only">Nombre</dt>
                                    <dd className="font-semibold text-zinc-950">{clienteNombre}</dd>
                                </div>
                                <div className="flex items-baseline gap-2 text-xs">
                                    <dt className="text-zinc-600 shrink-0">Documento / RUC:</dt>
                                    <dd className="font-medium text-zinc-900 tabular-nums">{clienteDoc}</dd>
                                </div>
                                <div className="flex items-baseline gap-2 text-xs">
                                    <dt className="text-zinc-600 shrink-0">Dirección:</dt>
                                    <dd className="text-zinc-800">{clienteDireccion}</dd>
                                </div>
                                <div className="flex items-baseline gap-2 text-xs">
                                    <dt className="text-zinc-600 shrink-0">Teléfono:</dt>
                                    <dd className="text-zinc-800 tabular-nums">{clienteTelefono}</dd>
                                </div>
                            </dl>
                        </div>

                        <div className="space-y-2 sm:text-right">
                            <h2 className="text-xs font-semibold text-zinc-600">
                                Información de emisión
                            </h2>
                            <dl className="space-y-1.5 text-xs">
                                <div className="flex sm:justify-end items-baseline gap-2">
                                    <dt className="text-zinc-600 shrink-0">Fecha de emisión:</dt>
                                    <dd className="font-medium text-zinc-900 tabular-nums">{fechaEmision}</dd>
                                </div>
                                <div className="flex sm:justify-end items-baseline gap-2">
                                    <dt className="text-zinc-600 shrink-0">Forma de pago:</dt>
                                    <dd className="font-medium text-zinc-900">{formaPago}</dd>
                                </div>
                                <div className="flex sm:justify-end items-baseline gap-2">
                                    <dt className="text-zinc-600 shrink-0">Moneda:</dt>
                                    <dd className="font-medium text-zinc-900">Soles (PEN)</dd>
                                </div>
                                <div className="flex sm:justify-end items-baseline gap-2">
                                    <dt className="text-zinc-600 shrink-0">Atendido por:</dt>
                                    <dd className="text-zinc-800">{cajero}</dd>
                                </div>
                                {estadiaPeriodo && (
                                    <div className="flex sm:justify-end items-baseline gap-2">
                                        <dt className="text-zinc-600 shrink-0">Estadía:</dt>
                                        <dd className="text-zinc-800 tabular-nums">
                                            {formatDisplayDate(estadiaPeriodo.entrada)} –{' '}
                                            {formatDisplayDate(estadiaPeriodo.salida)}
                                        </dd>
                                    </div>
                                )}
                            </dl>
                        </div>
                    </section>

                    {/* 4. Line Items Table (Desktop rule-based table + Mobile stacked rows) */}
                    <section aria-label="Detalle de conceptos" className="space-y-3">
                        <h2 className="text-sm font-semibold text-zinc-950">
                            Detalle de conceptos
                        </h2>

                        {/* Desktop & tablet table */}
                        <div className="hidden sm:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                                        <th scope="col" className="py-2.5 pr-4 font-medium w-16">
                                            Cant.
                                        </th>
                                        <th scope="col" className="py-2.5 px-4 font-medium">
                                            Descripción
                                        </th>
                                        <th scope="col" className="py-2.5 px-4 font-medium text-right">
                                            Precio unitario
                                        </th>
                                        <th scope="col" className="py-2.5 pl-4 font-medium text-right">
                                            Importe
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100 text-sm">
                                    {items.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="py-3 pr-4 text-zinc-700 tabular-nums">
                                                {item.cantidad}
                                            </td>
                                            <td className="py-3 px-4 font-medium text-zinc-950">
                                                {item.descripcion}
                                            </td>
                                            <td className="py-3 px-4 text-right text-zinc-700 tabular-nums whitespace-nowrap">
                                                {formatPrice(item.precioUnitario)}
                                            </td>
                                            <td className="py-3 pl-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                                {formatPrice(item.total)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Phone two-line list */}
                        <ul className="sm:hidden divide-y divide-zinc-100 border-t border-zinc-200">
                            {items.map((item, idx) => (
                                <li key={idx} className="py-3 space-y-1">
                                    <div className="flex items-baseline justify-between gap-3">
                                        <span className="text-sm font-medium text-zinc-950">
                                            {item.descripcion}
                                        </span>
                                        <span className="text-sm font-semibold text-zinc-950 tabular-nums shrink-0">
                                            {formatPrice(item.total)}
                                        </span>
                                    </div>
                                    <p className="text-xs text-zinc-600 tabular-nums">
                                        {item.cantidad} × {formatPrice(item.precioUnitario)}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* 5. Condition & Accounting Totals */}
                    <section
                        aria-label="Totales y condición del comprobante"
                        className="pt-5 border-t border-zinc-200 grid grid-cols-1 md:grid-cols-2 gap-6 items-start"
                    >
                        {/* Left: Document condition note */}
                        <div className="rounded-md border border-zinc-200 bg-zinc-50 p-4 space-y-2">
                            <p className="text-xs font-semibold text-zinc-900">
                                Condición del comprobante
                            </p>
                            {isAnulado ? (
                                <div className="flex items-start gap-2 text-xs text-rose-800">
                                    <ExclamationCircleIcon
                                        className="size-4 text-rose-700 shrink-0 mt-0.5"
                                        aria-hidden="true"
                                    />
                                    <span>Este comprobante figura como anulado en el sistema.</span>
                                </div>
                            ) : (
                                <div className="flex items-start gap-2 text-xs text-zinc-700">
                                    <CheckCircleIcon
                                        className="size-4 text-emerald-700 shrink-0 mt-0.5"
                                        aria-hidden="true"
                                    />
                                    <span>Comprobante emitido válidamente en el sistema.</span>
                                </div>
                            )}

                            {!isAnulado && faltaPagar > 0 && (
                                <div className="flex items-start gap-2 text-xs text-amber-900 pt-1">
                                    <ClockIcon
                                        className="size-4 text-amber-700 shrink-0 mt-0.5"
                                        aria-hidden="true"
                                    />
                                    <span className="tabular-nums">
                                        Saldo pendiente por regularizar:{' '}
                                        <strong className="font-semibold">{formatPrice(faltaPagar)}</strong>
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Right: Totals breakdown */}
                        <dl className="space-y-2 text-sm">
                            {descuentoAplicado > 0 && (
                                <div className="flex items-center justify-between py-1 border-b border-zinc-100 text-xs">
                                    <dt className="text-zinc-600">Descuento aplicado</dt>
                                    <dd className="font-medium text-zinc-900 tabular-nums">
                                        -{formatPrice(descuentoAplicado)}
                                    </dd>
                                </div>
                            )}
                            <div className="flex items-center justify-between py-1 border-b border-zinc-100 text-xs">
                                <dt className="text-zinc-600">Operación gravada (subtotal)</dt>
                                <dd className="font-medium text-zinc-900 tabular-nums">
                                    {formatPrice(subtotal)}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between py-1 border-b border-zinc-100 text-xs">
                                <dt className="text-zinc-600">IGV (18%)</dt>
                                <dd className="font-medium text-zinc-900 tabular-nums">
                                    {formatPrice(igv)}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between py-2 border-b border-zinc-200 text-sm font-semibold">
                                <dt className="text-zinc-950">Total del servicio</dt>
                                <dd className="text-zinc-950 tabular-nums">
                                    {formatPrice(totalServicio)}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between py-1 text-xs">
                                <dt className="text-zinc-600">Adelanto / a cuenta</dt>
                                <dd
                                    className={cn(
                                        'font-medium tabular-nums',
                                        montoAdelanto > 0 ? 'text-emerald-700' : 'text-zinc-600'
                                    )}
                                >
                                    {formatPrice(montoAdelanto)}
                                </dd>
                            </div>
                            <div
                                className={cn(
                                    'flex items-center justify-between rounded-md border px-3.5 py-2.5 text-sm font-semibold tabular-nums',
                                    !isAnulado && faltaPagar > 0
                                        ? 'border-amber-200 bg-amber-50 text-amber-900'
                                        : 'border-zinc-200 bg-zinc-50 text-zinc-800'
                                )}
                            >
                                <dt>Saldo pendiente (falta pagar)</dt>
                                <dd>{formatPrice(faltaPagar)}</dd>
                            </div>
                        </dl>
                    </section>

                    {/* 6. Document Footer */}
                    <footer className="pt-4 border-t border-zinc-200 text-center text-xs text-zinc-600 space-y-1">
                        <p>Representación impresa de {tituloDocumento.toLowerCase()}.</p>
                        {currentUrl && (
                            <p className="break-all text-zinc-600">
                                Consulta digital: {currentUrl}
                            </p>
                        )}
                    </footer>
                </article>
            </div>
        </div>
    );
};

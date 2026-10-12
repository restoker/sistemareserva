'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeftIcon, PrinterIcon, CheckCircleIcon, ClockIcon } from '@heroicons/react/24/outline';
import formatPrice from '@/lib/format-price';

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
    reserva?: {
        id: string;
        pago: number;
        precioAcordado: number;
        duracion: number | null;
        adelanto: number | null;
        precioRecojo: number | null;
        fechaEntrada: Date;
        fechaSalida: Date;
        estado: string | null;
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
    } | null;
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
}

export const ComprobanteDetalle = ({
    comprobante,
    empresa,
    reserva,
    venta,
}: ComprobanteDetalleProps) => {
    const handlePrint = () => {
        window.print();
    };

    // Calcular valores financieros según sea reserva o venta
    let items: Array<{ descripcion: string; cantidad: number; precioUnitario: number; total: number }> = [];
    let totalServicio = comprobante.monto;
    let montoAdelanto = comprobante.monto;
    let faltaPagar = 0;
    let clienteNombre = comprobante.nombre || 'Cliente';
    let clienteDoc = comprobante.numeroDocumento || 'S/N';
    let clienteDireccion = comprobante.direccion || 'N.A.';
    let clienteTelefono = comprobante.telefono || 'N.A.';
    let formaPago = 'Efectivo';
    let cajero = 'Sistema';

    if (reserva) {
        clienteNombre = reserva.clienteReservante?.nombreCompleto || clienteNombre;
        clienteDoc = reserva.clienteReservante?.numeroDocumento || clienteDoc;
        clienteDireccion = reserva.clienteReservante?.direccion || clienteDireccion;
        clienteTelefono = reserva.clienteReservante?.telefono || clienteTelefono;
        formaPago = reserva.tipoPago?.nombre || formaPago;
        cajero = reserva.userReservante?.name || reserva.userReservante?.username || cajero;

        const costoHabitacion = Number(reserva.pago || (reserva.precioAcordado * (reserva.duracion || 1)) || 0);
        const costoRecojo = (reserva.precioRecojo && reserva.precioRecojo > 0) ? Number(reserva.precioRecojo) : 0;
        totalServicio = costoHabitacion + costoRecojo;
        montoAdelanto = Number(reserva.adelanto || comprobante.monto || 0);
        faltaPagar = Math.max(0, totalServicio - montoAdelanto);

        items.push({
            descripcion: `Alquiler ${reserva.habitacion?.nombre || 'Habitación'} (${reserva.duracion || 1} noches)`,
            cantidad: reserva.duracion || 1,
            precioUnitario: reserva.precioAcordado,
            total: costoHabitacion,
        });

        if (costoRecojo > 0) {
            items.push({
                descripcion: 'Servicio de Recojo / Traslado',
                cantidad: 1,
                precioUnitario: costoRecojo,
                total: costoRecojo,
            });
        }
    } else if (venta) {
        clienteNombre = venta.cliente || clienteNombre;
        clienteDoc = venta.numeroDocument || clienteDoc;
        clienteDireccion = venta.direccion || clienteDireccion;
        formaPago = venta.tipoDePago?.nombre || formaPago;
        cajero = venta.user?.username || cajero;

        const prods = (venta.productoVenta.length > 0 ? venta.productoVenta : venta.adicional) || [];
        items = prods.map(p => ({
            descripcion: p.producto?.nombre || 'Producto',
            cantidad: p.cantidad,
            precioUnitario: p.precio,
            total: p.cantidad * p.precio,
        }));
        totalServicio = items.reduce((acc, curr) => acc + curr.total, 0) || comprobante.monto;
        montoAdelanto = comprobante.monto;
        faltaPagar = Math.max(0, totalServicio - montoAdelanto);
    } else {
        items.push({
            descripcion: 'Servicio de Hospedaje / Consumo',
            cantidad: 1,
            precioUnitario: comprobante.monto,
            total: comprobante.monto,
        });
    }

    const subtotal = parseFloat((totalServicio / 1.18).toFixed(2));
    const igv = parseFloat((totalServicio - subtotal).toFixed(2));
    const tipoNombre = comprobante.tipoComprobantePago?.nombre || 'Comprobante';
    const serieNumero = `${comprobante.tipoComprobantePago?.serie || 'B001'}-${comprobante.numero}`;
    const fechaEmision = new Date(comprobante.createdAt).toLocaleDateString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

    return (
        <div className="min-h-screen bg-zinc-950 text-zinc-100 p-4 sm:p-6 lg:p-8">
            <div className="max-w-4xl mx-auto">
                {/* Header Actions (hidden on print) */}
                <div className="flex items-center justify-between gap-4 mb-6 print:hidden">
                    <Link
                        href="/dashboard/reservas"
                        className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition"
                    >
                        <ArrowLeftIcon className="w-4 h-4" />
                        Volver a Reservas
                    </Link>
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={handlePrint}
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-zinc-950 bg-emerald-400 rounded-lg hover:bg-emerald-300 transition shadow-sm"
                        >
                            <PrinterIcon className="w-4 h-4" />
                            Imprimir / Guardar PDF
                        </button>
                    </div>
                </div>

                {/* Comprobante Paper Container */}
                <div className="bg-zinc-900 border border-zinc-800/80 rounded-2xl shadow-2xl p-6 sm:p-10 print:bg-white print:text-black print:border-none print:shadow-none print:p-0">
                    {/* Header: Company & Invoice Box */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-zinc-800 print:border-zinc-300">
                        <div className="space-y-1.5">
                            <div className="flex items-center gap-3">
                                {empresa?.logo ? (
                                    <img
                                        src={empresa.logo}
                                        alt={empresa.nombre || 'Logo'}
                                        className="h-12 w-auto object-contain rounded"
                                    />
                                ) : null}
                                <div>
                                    <h1 className="text-xl font-bold text-white print:text-black uppercase tracking-tight">
                                        {empresa?.nombre || empresa?.razonSocial || 'Hotel Sol Del Oriente'}
                                    </h1>
                                    <p className="text-xs text-zinc-400 print:text-zinc-600">
                                        RUC: {empresa?.ruc || '20000000001'}
                                    </p>
                                </div>
                            </div>
                            <p className="text-xs text-zinc-400 print:text-zinc-600">
                                {empresa?.direccion || 'Av. Principal 123'} • {empresa?.telefono || '999999999'}
                            </p>
                        </div>

                        {/* Document Badge Box */}
                        <div className="w-full md:w-auto text-center px-6 py-4 rounded-xl bg-zinc-950/80 border border-zinc-800 print:bg-zinc-100 print:border-zinc-400">
                            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider print:text-emerald-700">
                                RUC: {empresa?.ruc || '20000000001'}
                            </p>
                            <h2 className="text-base font-extrabold uppercase my-1 text-white print:text-black">
                                {tipoNombre} ELECTRÓNICA
                            </h2>
                            <p className="text-sm font-mono font-bold text-zinc-200 print:text-zinc-800">
                                N° {serieNumero}
                            </p>
                        </div>
                    </div>

                    {/* Client & Emission Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-zinc-800 print:border-zinc-300 text-xs">
                        <div className="space-y-1.5">
                            <p className="text-zinc-400 print:text-zinc-600 font-medium">DATOS DEL CLIENTE</p>
                            <p className="font-semibold text-zinc-100 print:text-black text-sm">{clienteNombre}</p>
                            <p><span className="text-zinc-400 print:text-zinc-600">Documento / RUC:</span> <span className="font-medium text-zinc-200 print:text-black">{clienteDoc}</span></p>
                            <p><span className="text-zinc-400 print:text-zinc-600">Dirección:</span> <span className="text-zinc-300 print:text-zinc-700">{clienteDireccion}</span></p>
                            <p><span className="text-zinc-400 print:text-zinc-600">Teléfono:</span> <span className="text-zinc-300 print:text-zinc-700">{clienteTelefono}</span></p>
                        </div>
                        <div className="space-y-1.5 sm:text-right">
                            <p className="text-zinc-400 print:text-zinc-600 font-medium">INFORMACIÓN DE EMISIÓN</p>
                            <p><span className="text-zinc-400 print:text-zinc-600">Fecha de Emisión:</span> <span className="font-medium text-zinc-200 print:text-black">{fechaEmision}</span></p>
                            <p><span className="text-zinc-400 print:text-zinc-600">Forma de Pago:</span> <span className="font-medium text-zinc-200 print:text-black">{formaPago}</span></p>
                            <p><span className="text-zinc-400 print:text-zinc-600">Moneda:</span> <span className="font-medium text-zinc-200 print:text-black">SOLES (S/.)</span></p>
                            <p><span className="text-zinc-400 print:text-zinc-600">Atendido por:</span> <span className="text-zinc-300 print:text-zinc-700">{cajero}</span></p>
                        </div>
                    </div>

                    {/* Items Table */}
                    <div className="py-6 overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="border-b border-zinc-800 print:border-zinc-400 text-zinc-400 print:text-zinc-600 font-semibold uppercase">
                                    <th className="pb-3">Cant.</th>
                                    <th className="pb-3">Descripción</th>
                                    <th className="pb-3 text-right">P. Unitario</th>
                                    <th className="pb-3 text-right">Importe</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-800/60 print:divide-zinc-200">
                                {items.map((item, idx) => (
                                    <tr key={idx} className="hover:bg-zinc-800/30 print:hover:bg-transparent">
                                        <td className="py-3 font-medium text-zinc-300 print:text-black">{item.cantidad}</td>
                                        <td className="py-3 font-medium text-zinc-100 print:text-black">{item.descripcion}</td>
                                        <td className="py-3 text-right text-zinc-300 print:text-black">{formatPrice(item.precioUnitario)}</td>
                                        <td className="py-3 text-right font-semibold text-zinc-100 print:text-black">{formatPrice(item.total)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    {/* Financial Summary & Breakdown (INCLUDING FALTA PAGAR) */}
                    <div className="pt-4 border-t border-zinc-800 print:border-zinc-400 grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                        <div className="space-y-2 text-xs text-zinc-400 print:text-zinc-600">
                            <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80 print:bg-zinc-50 print:border-zinc-300 space-y-1">
                                <p className="font-semibold text-zinc-200 print:text-zinc-800">Condición del Comprobante:</p>
                                <div className="flex items-center gap-1.5 text-xs text-emerald-400 print:text-emerald-700">
                                    <CheckCircleIcon className="w-4 h-4" />
                                    <span>Comprobante emitido válidamente en el sistema.</span>
                                </div>
                                {faltaPagar > 0 ? (
                                    <div className="flex items-center gap-1.5 text-xs text-amber-400 print:text-amber-700 mt-1">
                                        <ClockIcon className="w-4 h-4" />
                                        <span>Saldo pendiente de pago: {formatPrice(faltaPagar)}</span>
                                    </div>
                                ) : null}
                            </div>
                        </div>

                        {/* Totals Breakdown */}
                        <div className="space-y-2 text-xs">
                            <div className="flex justify-between py-1 border-b border-zinc-800/60 print:border-zinc-200">
                                <span className="text-zinc-400 print:text-zinc-600">Op. Gravada (Subtotal):</span>
                                <span className="font-medium text-zinc-200 print:text-black">{formatPrice(subtotal)}</span>
                            </div>
                            <div className="flex justify-between py-1 border-b border-zinc-800/60 print:border-zinc-200">
                                <span className="text-zinc-400 print:text-zinc-600">I.G.V. (18%):</span>
                                <span className="font-medium text-zinc-200 print:text-black">{formatPrice(igv)}</span>
                            </div>
                            <div className="flex justify-between py-1.5 border-b border-zinc-700 print:border-zinc-300 text-sm font-bold">
                                <span className="text-zinc-100 print:text-black">TOTAL SERVICIO:</span>
                                <span className="text-white print:text-black">{formatPrice(totalServicio)}</span>
                            </div>

                            {/* Adelanto Registrado */}
                            <div className="flex justify-between py-1 text-zinc-300 print:text-zinc-800 font-medium">
                                <span>Adelanto / A Cuenta:</span>
                                <span className="text-emerald-400 print:text-emerald-700">{formatPrice(montoAdelanto)}</span>
                            </div>

                            {/* Falta Pagar (Saldo Pendiente) */}
                            <div className="flex justify-between py-2 px-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 print:bg-zinc-100 print:border-zinc-400 print:text-black text-sm font-bold">
                                <span>FALTA PAGAR (SALDO):</span>
                                <span>{formatPrice(faltaPagar)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="mt-8 pt-4 border-t border-zinc-800 print:border-zinc-300 text-center text-[10px] text-zinc-500 print:text-zinc-600">
                        <p>Representación impresa de {tipoNombre} Electrónica.</p>
                        <p className="mt-0.5">Consulte su comprobante en: {typeof window !== 'undefined' ? window.location.href : ''}</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

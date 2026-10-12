'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Empresa, Recivo, Reserva } from '@/interfaces';
import { Dialog, DialogBackdrop, DialogPanel } from '@headlessui/react'
import { ReservaAux } from '../../_ui/FormReservation';
import ticket, { DataEmpresa } from './ticket';

interface IProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    empresa: Empresa;
    reserva: ReservaAux
}

const ModalRecivo = ({ open, setOpen, empresa, reserva }: IProps) => {
    const [base64, setBase64] = useState('');
    const [total, setTotal] = useState(0);
    const [productos, setProductos] = useState<Array<{
        precio_venta: number;
        cantidad: number;
        precio: number;
        total: number;
        codigo_barras: string;
        productos: {
            codigo_barras: string;
            nombre: string;
        }
    }>>([])
    // console.log(recivo);
    // console.log(reserva);
    // console.log(typeof reserva.precioRecojo);

    useEffect(() => {
        if (!reserva) return;

        const costoHabitacion = Number(reserva.pago || (reserva.precioAcordado * (reserva.duracion || 1)) || 0);
        const costoRecojo = (reserva.precioRecojo && reserva.precioRecojo > 0) ? Number(reserva.precioRecojo) : 0;
        const totalServicio = costoHabitacion + costoRecojo;

        const dataToSend = [
            {
                precio_venta: reserva.precioAcordado,
                cantidad: reserva.duracion as number || 1,
                precio: costoHabitacion,
                total: costoHabitacion,
                codigo_barras: '23456',
                productos: {
                    codigo_barras: `${1}`,
                    nombre: `Alquiler ${reserva.habitacion?.nombre as string || 'Habitación'}`,
                }
            }
        ];

        if (costoRecojo > 0) {
            dataToSend.push({
                precio_venta: costoRecojo,
                cantidad: 1,
                precio: costoRecojo,
                total: costoRecojo,
                codigo_barras: '23457',
                productos: {
                    codigo_barras: `${2}`,
                    nombre: 'Servicio de Recojo / Traslado',
                }
            });
        }

        setProductos(dataToSend);
        setTotal(totalServicio);
    }, [reserva]);

    const onGenerateTicket = async (output: string) => {
        if (!reserva) return;

        const costoHabitacion = Number(reserva.pago || (reserva.precioAcordado * (reserva.duracion || 1)) || 0);
        const costoRecojo = (reserva.precioRecojo && reserva.precioRecojo > 0) ? Number(reserva.precioRecojo) : 0;
        const totalServicio = costoHabitacion + costoRecojo;
        const montoAdelanto = Number(reserva.adelanto || (reserva.comprobantePago?.monto || 0));
        const faltaPagar = Math.max(0, totalServicio - montoAdelanto);

        const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
        const comprobanteId = reserva.comprobantePago?.id || reserva.id;
        const urlComprobante = `${baseUrl}/dashboard/comprobante/${comprobanteId}`;

        const nombreComprobante = reserva.comprobantePago?.tipoComprobantePago?.nombre || 'Boleta de Venta';
        const serie = reserva.comprobantePago?.tipoComprobantePago?.serie || 'B001';
        const numero = reserva.comprobantePago?.numero || '000000001';
        const nroComprobante = `${serie}-${numero}`;

        const dataEmpresa: DataEmpresa = {
            dataCliente: {
                nombres: reserva.clienteReservante?.nombreCompleto || 'Cliente',
                direccion: reserva.clienteReservante?.direccion || 'N.A.',
                telefono: reserva.clienteReservante?.telefono || 'N.A.',
                identificador_fiscal: reserva.clienteReservante?.numeroDocumento || 'Identificador fiscal',
            },
            nombrecajero: reserva.userReservante?.username || reserva.userReservante?.name || 'Cajero',
            nombreComprobante: nombreComprobante,
            metodosPago: [
                {
                    tipo: reserva.tipoPago?.nombre || 'Efectivo',
                    monto: montoAdelanto > 0 ? montoAdelanto : totalServicio,
                    metodo: reserva.tipoPago?.nombre || 'Efectivo',
                    vuelto: 0,
                }
            ],
            dataempresa: {
                logo: empresa?.logo || 'https://cdn.cosmos.so/9b3466cc-679c-44c5-a74e-281e3b5c1b5b?format=jpeg',
                simbolo_moneda: 'S/.',
                nombre_moneda: 'Soles',
                nombre: empresa?.nombre || 'Empresa',
                direccion_fiscal: empresa?.direccion || 'Dirección fiscal',
                id_fiscal: empresa?.ruc || 'Id fiscal',
                impuesto: empresa?.igv || 18,
                pie_pagina_ticket: 'Guarda tu comprobante. Es el sustento\npara validar tu reserva.\nNo se aceptan devoluciones de dinero.',
            },
            dataventas: {
                fecha: reserva.comprobantePago?.createdAt ? new Date(reserva.comprobantePago.createdAt).toISOString() : new Date().toISOString(),
                monto_total: totalServicio,
                nro_comprobante: nroComprobante,
                sub_total: parseFloat((totalServicio / 1.18).toFixed(2)),
                total_impuestos: parseFloat((totalServicio - (totalServicio / 1.18)).toFixed(2)),
                monto_adelanto: montoAdelanto,
                falta_pagar: faltaPagar,
                url_comprobante: urlComprobante,
            },
            productos: productos,
        };

        const response = await ticket(output, dataEmpresa);
        if (output === 'b64') {
            setBase64(response?.content || '');
        }
    };

    useEffect(() => {
        if (productos.length === 0) return;
        onGenerateTicket('b64');
    }, [productos]);

    return (
        <>
            <Dialog open={open} onClose={setOpen} className="relative z-10">

                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-zinc-950/5 transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in dark:bg-zinc-950/5 backdrop-blur-md"
                />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <DialogPanel
                            transition
                            className="relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in sm:my-8 sm:w-full sm:max-w-3xl sm:p-6 data-closed:sm:translate-y-0 data-closed:sm:scale-95 dark:bg-gray-800 dark:outline dark:-outline-offset-1 dark:outline-white/10"
                        >
                            <div>
                                {/* <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-500/10">
                                    <CheckIcon aria-hidden="true" className="size-6 text-green-600 dark:text-green-400" />
                                </div> */}
                                <div className="mt-3 text-center sm:mt-5">
                                    <div className='h-[80dvh]'>
                                        <iframe style={{ width: '100%', height: '100%' }} src={`data:application/pdf;base64,${base64}`} />
                                    </div>
                                </div>
                            </div>
                            {/* <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="inline-flex w-full justify-center rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 sm:col-start-2 dark:bg-indigo-500 dark:shadow-none dark:hover:bg-indigo-400 dark:focus-visible:outline-indigo-500"
                                >
                                    Desactivate
                                </button>
                                <button
                                    type="button"
                                    data-autofocus
                                    onClick={() => setOpen(false)}
                                    className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-xs inset-ring-1 inset-ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0 dark:bg-white/10 dark:text-white dark:shadow-none dark:inset-ring-white/5 dark:hover:bg-white/20"
                                >
                                    Cancel
                                </button>
                            </div> */}
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </>
    )
}

export default ModalRecivo
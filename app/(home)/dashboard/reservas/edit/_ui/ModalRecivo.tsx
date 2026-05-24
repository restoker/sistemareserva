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
        let total = 0;

        const dataToSend = [
            {
                precio_venta: reserva.precioAcordado,
                cantidad: reserva.duracion as number,
                precio: reserva.pago,
                total: reserva.pago,
                codigo_barras: '23456',
                productos: {
                    codigo_barras: `${1}`,// cantidad del item
                    nombre: `Alquiler ${reserva.habitacion.nombre as string}`,//unidad de los items
                }
            }
        ]
        total += reserva.pago;
        if (reserva.precioRecojo && reserva.precioRecojo > 0) {
            dataToSend.push({
                precio_venta: reserva.precioRecojo,
                cantidad: 1,
                precio: reserva.precioRecojo,
                total: reserva.recojoPagado ? -reserva.precioRecojo : reserva.precioRecojo,
                codigo_barras: '23457',
                productos: {
                    codigo_barras: `${2}`,// cantidad del item
                    nombre: 'Recojo aeropuerto',//unidad de los items
                }
            });
            // if (reserva.recojoPagado) {
            //     total += 0;
            // } else {
            total += reserva.precioRecojo;
            // }
        }

        if (reserva.adelanto && reserva.adelanto > 0) {
            dataToSend.push({
                precio_venta: reserva.adelanto,
                cantidad: 1,
                precio: reserva.adelanto,
                total: -reserva.adelanto,
                codigo_barras: '23458',
                productos: {
                    codigo_barras: `${3}`,// cantidad del item
                    nombre: 'Recibió de Adelanto',//unidad de los items
                }
            });
            // total -= reserva.adelanto;
        }
        setProductos(dataToSend);
        setTotal(total);
    }, [reserva]);

    // console.log(productos);
    const onGenerateTicket = async (output: string) => {
        // [
        //         {
        //             precio_venta: 10,
        //             cantidad: 3,
        //             precio: 5,
        //             total: 40,
        //             codigo_barras: '23456',
        //             productos: {
        //                 codigo_barras: '4',// cantidad del item
        //                 nombre: 'hola',//unidad de los items
        //             }
        //         }
        //     ]
        // console.log(empresa[0].logo);
        const dataEmpresa: DataEmpresa = {
            dataCliente: {
                nombres: reserva.clienteReservante.nombreCompleto,
                direccion: reserva.clienteReservante.direccion || 'N.A.',
                telefono: reserva.clienteReservante.telefono || 'Telefono',
                identificador_fiscal: reserva.clienteReservante.numeroDocumento || 'Identificador fiscal',
            },
            nombrecajero: reserva.userReservante?.username || '',
            // nombreComprobante: recivo.comprobantePago.tipoComprobantePago.nombre,
            nombreComprobante: reserva.comprobantePago?.tipoComprobantePago.nombre || '',
            metodosPago: [
                {
                    tipo: reserva.tipoPagoId,
                    monto: 100,
                    metodo: reserva.tipoPago.nombre,
                    vuelto: 0,
                }
            ],
            dataempresa: {
                logo: empresa.logo || 'https://cdn.cosmos.so/9b3466cc-679c-44c5-a74e-281e3b5c1b5b?format=jpeg',
                simbolo_moneda: '.S/',
                nombre_moneda: 'Soles',
                nombre: empresa.nombre || 'Empresa',
                direccion_fiscal: empresa.direccion || 'Direccion fiscal',
                id_fiscal: empresa.ruc || 'Id fiscal',
                impuesto: empresa.igv || 0,
                pie_pagina_ticket: 'Guarda tu voucher. Es el sustento\npara validar tu compra.\nNo se aceptan devoluciones de dinero.',
            },
            dataventas: {
                fecha: reserva.comprobantePago!.createdAt.toISOString(),
                monto_total: total,
                nro_comprobante: `${reserva.comprobantePago!.tipoComprobantePago.serie}-${reserva.comprobantePago!.numero}`,
                sub_total: parseFloat((total / 1.18).toFixed(2)),
                total_impuestos: parseFloat((total - (total / 1.18)).toFixed(2)),
            },
            // productos: produtosVenta,
            productos: productos,
        }
        // console.log(produtosVenta);
        // const response = await ticketPrueba2(output, dataEmpresa);
        const response = await ticket(output, dataEmpresa);
        // console.log({ response });
        if (output === 'b64') {
            // TODO: Generate ticket and set base64
            setBase64(response?.content || '')
        } else {
            // TODO: Generate ticket and set blob
        }
    }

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
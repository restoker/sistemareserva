'use client';

import { useState } from 'react'
// import { ticketPrueba } from '@/components/TicketPrueba';
import { Button } from '@heroui/react';
import dynamic from 'next/dynamic';
// import { ticketPrueba2 } from '@/components/TicketPrueba2';
import { Empresa } from '@/interfaces';
import TicketVenta, { DataEmpresa } from '@/components/TicketVenta';
// import { number } from 'zod';
// import { getSession } from 'next-auth/react';

const Prueba = ({ empresa, usuario }: { empresa: Empresa[], usuario: string }) => {
    const [base64, setBase64] = useState('');

    const onGenerateTicket = async (output: string) => {
        // console.log(empresa[0].logo);
        const dataEmpresa: DataEmpresa = {
            dataCliente: {
                nombres: 'Cliente',
                direccion: 'Direccion',
                telefono: 'Telefono',
                identificador_fiscal: 'Identificador fiscal',
            },
            nombrecajero: usuario,
            nombreComprobante: 'Ticket',
            metodosPago: [
                {
                    tipo: 'Efectivo',
                    monto: 100,
                    metodo: 'Efectivo',
                    vuelto: 0,
                }
            ],
            dataempresa: {
                logo: empresa[0].logo || 'https://cdn.cosmos.so/9b3466cc-679c-44c5-a74e-281e3b5c1b5b?format=jpeg',
                simbolo_moneda: '.S/',
                nombre_moneda: 'Soles',
                nombre: empresa[0].nombre || 'Empresa',
                direccion_fiscal: empresa[0].direccion || 'Direccion fiscal',
                id_fiscal: empresa[0].ruc || 'Id fiscal',
                impuesto: empresa[0].igv || 0,
                pie_pagina_ticket: 'Guarda tu voucher. Es el sustento\npara validar tu compra.\nNo se aceptan devoluciones de dinero.',
            },
            dataventas: {
                fecha: new Date().toISOString(),
                monto_total: 20,
                nro_comprobante: 'T001-0000001',
                sub_total: parseFloat((100 / 1.18).toFixed(2)),
                total_impuestos: parseFloat((100 - (100 / 1.18)).toFixed(2)),
            },
            productos: [
                {
                    precio_venta: 10,
                    cantidad: 3,
                    precio: 5,
                    total: 40,
                    codigo_barras: '23456',
                    productos: {
                        codigo_barras: '4',// cantidad del item
                        nombre: 'hola',//unidad de los items
                    }
                }
            ],
        }
        // const response = await ticketPrueba2(output, dataEmpresa);
        const response = await TicketVenta(output, dataEmpresa);
        // console.log({ response });
        if (output === 'b64') {
            // TODO: Generate ticket and set base64
            setBase64(response?.content || '')
        } else {
            // TODO: Generate ticket and set blob
        }
    }

    return (
        <div className='h-dvh w-full'>
            <h1 className="text-lime-400 text-2xl font-semibold py-5">Comprobantes</h1>
            <div className='h-[80dvh]'>
                <iframe style={{ width: '100%', height: '100%' }} src={`data:application/pdf;base64,${base64}`} />
            </div>
            <button className='bg-lime-400 py-3 px-2 rounded-md'>Imprimir ticket</button>
            <Button type="button" className="bg-red-400 h-10 w-10 cursor-pointer text-white rounded-2xl px-10" onPress={() => {
                onGenerateTicket('b64')
            }}>Crear ticket</Button>
        </div>
    )
}

// lazy export
// export default Prueba;
export const PruebaLazy = dynamic(
    () => Promise.resolve(Prueba),
    { ssr: false }
);
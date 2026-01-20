'use client';

import { useState } from 'react'
import { ticketPrueba } from '@/components/TicketPrueba';
import { Button } from '@heroui/react';
import dynamic from 'next/dynamic';

const Prueba = () => {
    const [base64, setBase64] = useState('');

    const onGenerateTicket = async (output: string) => {
        const dataEmpresa = {
            logo: 'https://cdn.cosmos.so/9b3466cc-679c-44c5-a74e-281e3b5c1b5b?format=jpeg',
        }
        const response = await ticketPrueba(output, dataEmpresa);
        // console.log({ response });
        if (output === 'b64') {
            // TODO: Generate ticket and set base64
            setBase64(response?.content || '')
        } else {
            // TODO: Generate ticket and set blob
        }
    }

    return (
        <>
            <h1 className="text-white">Comprobantes</h1>
            <iframe style={{ width: '100%', height: '100%' }} src={`data:application/pdf;base64,${base64}`} />
            <button>Imprimir ticket</button>
            <Button type="button" className="bg-red-400 h-10 w-10 cursor-pointer text-white rounded-2xl px-10" onPress={() => {
                onGenerateTicket('b64')
            }}>Crear ticket</Button>
        </>
    )
}

// lazy export
// export default Prueba;
export const PruebaLazy = dynamic(
    () => Promise.resolve(Prueba),
    { ssr: false }
);
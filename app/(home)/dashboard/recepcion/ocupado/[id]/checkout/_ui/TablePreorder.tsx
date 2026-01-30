'use client';

import formatPrice from "@/lib/format-price";
import TablaProducto from "./TablaProducto";
import TablaHabitacion from "./TablaHabitacion";
import { Habitacion } from "@/interfaces";


const projects = [
    {
        id: 1,
        name: 'Logo redesign',
        description: 'New logo and digital asset playbook.',
        hours: '20.0',
        rate: '$100.00',
        price: '$2,000.00',
    },
    {
        id: 2,
        name: 'Website redesign',
        description: 'Design and program new company website.',
        hours: '52.0',
        rate: '$100.00',
        price: '$5,200.00',
    },
    {
        id: 3,
        name: 'Business cards',
        description: 'Design and production of 3.5" x 2.0" business cards.',
        hours: '12.0',
        rate: '$100.00',
        price: '$1,200.00',
    },
    {
        id: 4,
        name: 'T-shirt design',
        description: 'Three t-shirt design concepts.',
        hours: '4.0',
        rate: '$100.00',
        price: '$400.00',
    },
]

const TablePreorder = ({ habitacion }: { habitacion: any }) => {

    // TODO: crear la interfaza o modificar la existente para permitir los extras de la habitacion ocupada

    // TODO: normalizar los datos de la habitacion: nombre, fecha, estado, precio/unidad, precio, cantidad, resumen


    return (
        <div>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <h2 className="mx-auto max-w-2xl text-base md:text-2xl font-semibold text-gray-900 lg:mx-0 lg:max-w-none dark:text-white pt-3">
                    Cuentas Habitación
                </h2>
            </div>
            <TablaHabitacion />
            <TablaProducto />
        </div>
    )
}

export default TablePreorder
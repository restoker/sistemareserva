'use client';

import formatPrice from "@/lib/format-price";
import TablaProducto from "./TablaProducto";
import TablaHabitacion from "./TablaHabitacion";
import { Adicional, Habitacion, Hospedaje } from "@/interfaces";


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

const TablePreorder = ({ habitacion, extrasHabitacion, estadia }: { habitacion: Habitacion, extrasHabitacion: Adicional[], estadia: Hospedaje }) => {
    console.log(estadia);
    // TODO: crear la interfaza o modificar la existente para permitir los extras de la habitacion ocupada

    // TODO: normalizar los datos de la habitacion: nombre, fecha, estado, precio/unidad, precio, cantidad, resumen
    function getDaysBetweenDates(date1: Date, date2: Date) {
        // The number of milliseconds in one day
        const ONE_DAY_MS = 1000 * 60 * 60 * 24; // 86,400,000 milliseconds

        // Reset time components to midnight to consistently calculate full days,
        // which helps to ignore the time of day and timezone shifts (like DST).
        const start = new Date(date1);
        start.setHours(0, 0, 0, 0);
        const end = new Date(date2);
        end.setHours(0, 0, 0, 0);

        // Calculate the difference in milliseconds (Math.abs ensures a positive result)
        const differenceMs = Math.abs(end.getTime() - start.getTime());

        // Convert back to days and round the result
        // Using Math.round() helps mitigate off-by-one errors during DST changes
        return Math.round(differenceMs / ONE_DAY_MS);
    }

    const habitacionNormalizada = {
        nombre: `${habitacion.nombre}`,
        fecha: `${new Date(estadia.fechaEntrada).toLocaleString()}`,
        estado: estadia.estadoPago,
        precioUnidad: habitacion.precio,
        precio: estadia.precioAcordado,
        cantidad: getDaysBetweenDates(new Date(estadia.fechaEntrada), new Date(estadia.fechaSalida)),
        resumen: estadia.pago,
    }

    console.log(habitacionNormalizada);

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
'use client';

import { Habitacion } from '@/interfaces'
// import formatPrice from '@/lib/format-price';
// import Image from 'next/image';
import CardElement from './CardElement';


const ChangeForm = ({ habitaciones, roomId, hospedajeId }: { habitaciones: Habitacion[], roomId: string, hospedajeId: string }) => {
    //console.log(habitaciones);
    return (
        <div className='text-white'>
            <ul role="list" className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:gap-x-8">
                {habitaciones.map((room) => (
                    <li key={room.id} className="relative border border-slate-100/50 rounded-xl focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime-400 dark:focus-within:outline-lime-500">
                        <CardElement room={room} estadiaId={hospedajeId} currentRoomId={roomId} />
                    </li>
                ))}
            </ul>
        </div>
    )
}

export default ChangeForm
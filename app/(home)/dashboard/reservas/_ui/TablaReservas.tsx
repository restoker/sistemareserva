'use client';

import { Habitacion, TipoDocumento, TipoPago } from '@/interfaces';
import { SvarGantt } from './ReservaGantt';
// import ModalReservation from './ModalReservation';
// import { reservationStore } from '@/store/reservationStore';

const TablaReservas = ({ rooms }: { rooms: Habitacion[] }) => {
    return (
        <div className='overflow-hidden'>
            <SvarGantt rooms={rooms} />
        </div>
    )
}

export default TablaReservas
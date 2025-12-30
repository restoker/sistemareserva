'use client';

import { Habitacion, TipoDocumento, TipoPago } from '@/interfaces';
import { SvarGantt } from './ReservaGantt';
import ModalReservation from './ModalReservation';
import { reservationStore } from '@/store/reservationStore';

const TablaReservas = ({ rooms, tiposDocumento, tiposPago }: { rooms: Habitacion[], tiposDocumento: TipoDocumento[], tiposPago: TipoPago[] }) => {
    const { openForm } = reservationStore();
    return (
        <div className='overflow-hidden'>
            {openForm ? <ModalReservation tiposDocumento={tiposDocumento} tiposPago={tiposPago} /> : null}

            <SvarGantt rooms={rooms} />
        </div>
    )
}

export default TablaReservas
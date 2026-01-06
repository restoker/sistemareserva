
import { Habitacion } from '@/interfaces';
import { SvarGantt } from './ReservaGantt';
import db from '@/server';
// import ModalReservation from './ModalReservation';
// import { reservationStore } from '@/store/reservationStore';

const TablaReservas = async ({ rooms }: { rooms: Habitacion[] }) => {
    const reservas = await db.query.reserva.findMany();
    console.log(reservas);
    return (
        <div className='overflow-hidden'>
            <SvarGantt rooms={rooms} />
        </div>
    )
}

export default TablaReservas
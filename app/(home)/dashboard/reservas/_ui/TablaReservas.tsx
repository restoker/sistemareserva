
import { Habitacion } from '@/interfaces';
import { SvarGantt } from './ReservaGantt';
import db from '@/server';
// import ModalReservation from './ModalReservation';
// import { reservationStore } from '@/store/reservationStore';

const TablaReservas = async ({ rooms }: { rooms: Habitacion[] }) => {
    const reservas = await db.query.reserva.findMany({
        where: (reserva, { ne, and }) => and(ne(reserva.estado, 'cancelado'), ne(reserva.estado, 'tomado')),
        with: {
            habitacion: {
                columns: {
                    numero: true,
                    nombre: true,
                }
            },
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                }
            },
            userReservante: {
                columns: {
                    name: true,
                }
            }
        }
    });

    // const estadias = await db.query.estadia.findMany({
    //     where: (estadia, { ne, and }) => ne(estadia.checkOut, true)
    // });
    // console.log(estadias);
    // console.log(reservas);

    return (
        <div className='overflow-hidden'>
            <SvarGantt
                rooms={rooms}
                reservas={reservas}
            // estadias={estadias}
            />
        </div>
    )
}

export default TablaReservas
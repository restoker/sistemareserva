import { Habitacion, Reserva } from '@/interfaces';
import { SvarGantt } from './ReservaGantt';
import db from '@/server';

const TablaReservas = async ({ rooms, reservas: initialReservas }: { rooms: Habitacion[]; reservas?: Reserva[] }) => {
    const reservas = initialReservas || await db.query.reserva.findMany({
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

    return (
        <div className="w-full max-w-full min-w-0 overflow-hidden">
            <SvarGantt
                rooms={rooms}
                reservas={reservas}
            />
        </div>
    );
};

export default TablaReservas;
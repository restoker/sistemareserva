import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormReservation from "../_ui/FormReservation";

export default async function EditReservationPage({ searchParams }: { searchParams: Promise<{ idReserva: string, room: string }> }) {
    const { idReserva, room } = await searchParams;

    const reservas = await db.query.reserva.findMany({
        where: (reserva, { eq, and, ne }) => and(ne(reserva.id, idReserva), eq(reserva.habitacionId, room)),
        with: {
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                }
            }
        }
    });

    const habitaciones = await db.query.habitacion.findMany({
        with: {
            tipoHabitacion: {
                columns: {
                    imagen: true,
                    nombre: true,
                }
            },
            amenitiesHabitacion: {
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                }
            }
        }
    });

    const tiposDocumento = await db.query.tipoDocumento.findMany();
    const tiposPago = await db.query.tipoPago.findMany();
    // console.log(idReserva);
    // console.log(room);
    return (
        <div className="p-4 max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold text-white">Editar Reserva</h1>
            <FormReservation
                reservas={reservas}
                tiposDocumento={tiposDocumento}
                tiposPago={tiposPago}
                habitaciones={habitaciones}
            //dataUnAvailable={dataUnAvailable}
            />
        </div>
    )
}
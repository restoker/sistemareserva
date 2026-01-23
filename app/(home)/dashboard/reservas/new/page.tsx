import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormReservation from "../_ui/FormReservation";

export default async function NewReservation({ searchParams }: { searchParams: Promise<{ room: string }> }) {
    const { room } = await searchParams;
    const reservas = await db.query.reserva.findMany({
        where: (reserva, { eq }) => eq(reserva.habitacionId, room),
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

    const ocupacion = await db.query.estadia.findMany({
        where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, room), eq(estadia.checkOut, false)),
    });
    // console.log(ocupacion);
    return (
        <Dashboard>
            <div className="p-4 max-w-5xl mx-auto">
                <h1 className="text-3xl font-bold text-white">Nueva Reserva</h1>
                <FormReservation
                    reservas={reservas}
                    tiposDocumento={tiposDocumento}
                    tiposPago={tiposPago}
                    habitaciones={habitaciones}
                    ocupacion={ocupacion}
                //dataUnAvailable={dataUnAvailable}
                />
            </div>
        </Dashboard>
    )
}
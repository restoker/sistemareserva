import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormReservation from "../_ui/FormReservation";
import Link from "next/link";

export default async function NewReservation({ searchParams }: { searchParams: Promise<{ room: string }> }) {
    const { room } = await searchParams;

    const caja = await db.query.caja.findFirst({
        where: (caja, { eq }) => eq(caja.estado, 'abierto')
    });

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
            },
            estadias: true,
        }
    });

    const tiposDocumento = await db.query.tipoDocumento.findMany();
    const tiposPago = await db.query.tipoPago.findMany();
    const ocupacion = await db.query.estadia.findMany({
        where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, room), eq(estadia.checkOut, false)),
    });

    if (!caja) {
        return (
            <Dashboard>
                <div className="h-screen w-screen flex flex-col mx-auto max-w-lg mt-32 text-center">
                    <p className="text-white text-xl">No hay caja abierta en este momento</p>
                    <p className="text-white text-md mt-3">Por favor, abre una caja para Iniciar</p>
                    <Link
                        href={'/dashboard/caja'}
                        className="text-zinc-950 bg-lime-400 py-2 px-4  mx-auto mt-5 rounded-lg cursor-pointer font-bold "
                    >
                        Abrir caja
                    </Link>
                </div>
            </Dashboard>
        )
    }

    // if (id) {
    //     const reserva = await db.query.reserva.findFirst({
    //         where: (reserva, { eq }) => eq(reserva.id, id),
    //     });
    //     console.log(reserva);
    // }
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
                    roomId={room}
                //dataUnAvailable={dataUnAvailable}
                />
            </div>
        </Dashboard>
    )
}
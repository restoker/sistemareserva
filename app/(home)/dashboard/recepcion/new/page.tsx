import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import { notFound } from "next/navigation";
import FormAlojamiento from "./_ui/FormAlojamiento";

export default async function Newlodging({ searchParams }: { searchParams: Promise<{ roomId: string }> }) {
    const { roomId } = await searchParams;
    const roomData = await db.query.habitacion.findFirst({
        where: (habitacion, { eq }) => eq(habitacion.id, roomId),
        with: {
            tipoHabitacion: true,
            amenitiesHabitacion: true,
        },
    });

    if (!roomData) {
        notFound();
    }
    // console.log(roomData);
    const tiposPago = await db.query.tipoPago.findMany();

    const reservas = await db.query.reserva.findMany({
        where: (reserva, { eq }) => eq(reserva.habitacionId, roomId),
        with: {
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                }
            }
        }
    });

    const tiposDocumento = await db.query.tipoDocumento.findMany();

    return (
        <div>
            <Dashboard>
                <FormAlojamiento
                    roomData={roomData}
                    tiposPago={tiposPago}
                    reservas={reservas}
                    tiposDocumento={tiposDocumento} />
            </Dashboard>
        </div>
    );
}
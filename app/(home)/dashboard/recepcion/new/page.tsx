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
            estadias: true,
        },
    });

    if (!roomData) {
        notFound();
    }
    // console.log(roomData);
    const tiposPago = await db.query.tipoPago.findMany();

    const reservas = await db.query.reserva.findMany({
        where: (reserva, { eq, and, ne }) => and(eq(reserva.habitacionId, roomId), ne(reserva.estado, "cancelado"), ne(reserva.estado, "tomado")),
        with: {
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                }
            }
        }
    });

    const tiposDocumento = await db.query.tipoDocumento.findMany();

    const paises = await db.query.pais.findMany();

    const tiposComprobantesPagos = await db.query.tipoComprobantePago.findMany();
    // console.log(tiposComprobantesPagos);
    // console.log(paises);
    return (
        <div>
            <Dashboard>
                <div className="py-10">
                    <FormAlojamiento
                        paises={paises}
                        roomData={roomData}
                        tiposPago={tiposPago}
                        reservas={reservas}
                        tiposDocumento={tiposDocumento}
                        tiposComprobantesPagos={tiposComprobantesPagos} />
                </div>
            </Dashboard>
        </div>
    );
}
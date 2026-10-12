import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormAlojamiento from "./_ui/FormAlojamiento";
import { notFound } from "next/navigation";
// import { notFound } from "next/navigation";

export default async function RecepcionReservadoPage({ searchParams }: { searchParams: Promise<{ roomId: string, reservaId: string }> }) {
    const params = await searchParams;

    const idRoom = params.roomId;
    const idReserva = params.reservaId;

    const roomData = await db.query.habitacion.findFirst({
        where: (habitacion, { eq }) => eq(habitacion.id, idRoom),
        with: {
            tipoHabitacion: true,
            amenitiesHabitacion: true,
            estadias: true,
        },
    });

    const reserva = await db.query.reserva.findFirst({
        where: (reserva, { eq }) => eq(reserva.id, idReserva),
        with: {
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                }
            },
            recojo: {
                columns: {
                    id: true,
                    isPaid: true,
                    reservaId: true,
                    estanciaId: true,
                }
            },
        }
    });
    if (!roomData) {
        notFound();
    }
    if (!reserva) {
        notFound();
    }
    const tiposPago = await db.query.tipoPago.findMany();
    const paises = await db.query.pais.findMany();
    const tiposDocumento = await db.query.tipoDocumento.findMany();
    // console.log(reserva);
    const reservas = await db.query.reserva.findMany({
        where: (reserva, { eq, ne, and }) => and(eq(reserva.habitacionId, idRoom), ne(reserva.estado, 'cancelado'), ne(reserva.estado, 'tomado')),
        with: {
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                }
            },
        }
    });

    const tiposComprobantesPagos = await db.query.tipoComprobantePago.findMany();
    return (
        <Dashboard>
            <FormAlojamiento
                paises={paises}
                tiposPago={tiposPago}
                reservas={reservas}
                roomData={roomData}
                reserva={reserva}
                tiposDocumento={tiposDocumento}
                tiposComprobantesPagos={tiposComprobantesPagos}
            />
        </Dashboard>
    )
}
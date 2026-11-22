import db from "@/server";
import Dashboard from "../../../_ui/Dashboard";
import Administration from "./_ui/Administration";
import { redirect } from "next/navigation";

export default async function HabitacionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const room = await db.query.habitacion.findFirst({
        where: (habitacion, { eq }) => eq(habitacion.id, id),
        with: {
            tipoHabitacion: {
                columns: {
                    imagen: true,
                    nombre: true,
                }
            },
            amenitiesHabitacion: {
                columns: {
                    id: true,
                    amenitiesId: true,
                    habitacionId: true,
                }
            },
            estadias: true,
        }
    });

    const tiposPago = await db.query.tipoPago.findMany();

    const tiposComprobante = await db.query.tipoComprobantePago.findMany();

    const hospedaje = await db.query.estadia.findFirst({
        where: (estadia, { eq, and }) => and(eq(estadia.habitacionId, id), eq(estadia.estadia, 'normal'), eq(estadia.checkOut, false)),
    })
    // console.log({ room });
    if (!hospedaje) {
        redirect('/dashboard/recepcion');
        // redirect('/dashboard/recepcion', RedirectType.replace);
    }

    if (!room) {
        // notFound();
        redirect('/dashboard/recepcion');
    }

    return (
        <Dashboard theme="light">
            <Administration
                room={room}
                hospedaje={hospedaje!}
                tiposPago={tiposPago}
                tipoComprobantes={tiposComprobante}
            />
        </Dashboard>
    )
}
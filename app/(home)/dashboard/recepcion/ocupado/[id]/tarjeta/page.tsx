import Dashboard from "@/app/(home)/dashboard/_ui/Dashboard";
import db from "@/server";
import TarjetaHuesped from "./_ui/TarjetaHuesped";

export default async function CardPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const hospedaje = await db.query.estadia.findFirst({
        where: (estadia, { eq, and }) =>
            and(eq(estadia.habitacionId, id), eq(estadia.estadia, "normal"), eq(estadia.checkOut, false)),
        with: {
            habitacion: {
                with: {
                    tipoHabitacion: true,
                },
            },
            huespedes: true,
        },
    });

    const empresa = await db.query.empresa.findFirst();

    // console.log(hospedaje);

    return (
        <Dashboard>
            <TarjetaHuesped
                hospedaje={hospedaje ?? null}
                empresa={empresa ?? null}
                roomNumber={hospedaje?.habitacion?.numero}
            />
        </Dashboard>
    );
}
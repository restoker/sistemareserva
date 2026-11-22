import Dashboard from "@/app/(home)/dashboard/_ui/Dashboard";
import db from "@/server";
import TarjetaHuesped from "./_ui/TarjetaHuesped";

export default async function CardPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const paises = await db.query.pais.findMany();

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
    // console.log(hospedaje);
    const tipoPagos = await db.query.tipoPago.findMany();
    // console.log(tipoPagos);

    const empresa = await db.query.empresa.findFirst();
    //console.log(paises);
    return (
        <Dashboard theme="light">
            <TarjetaHuesped
                hospedaje={hospedaje ?? null}
                empresa={empresa ?? null}
                roomId={id}
                roomNumber={hospedaje?.habitacion?.numero}
                paises={paises}
                tipoPagos={tipoPagos}
            />
        </Dashboard>
    );
}
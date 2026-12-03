import Dashboard from "@/app/(home)/dashboard/_ui/Dashboard";
import db from "@/server";
import TarjetaHuesped from "./_ui/TarjetaHuesped";

export default async function CardPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const [paises, hospedaje, tipoPagos, tiposDocumento, empresa] = await Promise.all([
        db.query.pais.findMany(),
        db.query.estadia.findFirst({
            where: (estadia, { eq, and }) =>
                and(eq(estadia.habitacionId, id), eq(estadia.estadia, "normal"), eq(estadia.checkOut, false)),
            with: {
                habitacion: {
                    with: {
                        tipoHabitacion: true,
                    },
                },
                huespedes: {
                    with: {
                        tipoDocumento: true,
                    },
                },
            },
        }),
        db.query.tipoPago.findMany(),
        db.query.tipoDocumento.findMany(),
        db.query.empresa.findFirst(),
    ]);

    return (
        <Dashboard theme="light">
            <TarjetaHuesped
                hospedaje={hospedaje ?? null}
                empresa={empresa ?? null}
                roomId={id}
                roomNumber={hospedaje?.habitacion?.numero}
                paises={paises}
                tipoPagos={tipoPagos}
                tiposDocumento={tiposDocumento}
            />
        </Dashboard>
    );
}
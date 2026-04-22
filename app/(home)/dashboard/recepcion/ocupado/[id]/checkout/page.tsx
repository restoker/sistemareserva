import Dashboard from "@/app/(home)/dashboard/_ui/Dashboard";
import TablePreorder from "./_ui/TablePreorder";
import db from "@/server";

export default async function CheckoutPage({ params }: { params: Promise<{ id: string }> }) {
    // TODO: obtener la habitacion ocupada por el id ademas de los extras o adicionales
    const { id } = await params;

    const habitacion = await db.query.habitacion.findFirst({
        where: (habitacion, { eq }) => eq(habitacion.id, id),
        with: {
            tipoHabitacion: true,
            amenitiesHabitacion: true,
            estadias: true,
        }
    });

    const extrasHabitacion = await db.query.adicional.findMany({
        where: (adicional, { eq, and }) => and(eq(adicional.habitacionId, id), eq(adicional.isActive, true)),
        with: {
            producto: {
                columns: {
                    nombre: true,
                    precioTurista: true,
                    imagen: true,
                }
            },
        }
    });
    const tiposDocumento = await db.query.tipoDocumento.findMany();

    const estadia = await db.query.estadia.findMany({
        where: (estadia, { eq }) => eq(estadia.habitacionId, id),
    });
    // console.log(habitacion);
    const tiposDePago = await db.query.tipoPago.findMany();

    const adelantosRoom = await db.query.adelantoHabitacion.findMany({
        where: (ingreso, { eq, and }) => eq(ingreso.activo, true),
        with: {
            habitacion: {
                columns: {
                    nombre: true,
                    id: true,
                }
            },
        }
    });
    const tipoComprobante = await db.query.tipoComprobantePago.findMany();
    return (
        <Dashboard>
            <h1 className="text-lime-400 text-4xl py-5 font-bold">Pre-cuenta</h1>
            <TablePreorder
                habitacion={habitacion!}
                extrasHabitacion={extrasHabitacion || []}
                estadia={estadia!}
                tiposDePago={tiposDePago}
                tiposDocumento={tiposDocumento}
                adelantos={adelantosRoom}
                tipoComprobante={tipoComprobante}
            />
        </Dashboard>
    )
}

// https://www.falabella.com.pe/falabella-pe/product/150647667/jaulas-portatiles-de-vallas-para-mascotas-pequenas-vallas-para-mascotas/150647668?kid=shopp71fc&gclsrc=aw.ds&gad_source=1&gad_campaignid=17924953815&gbraid=0AAAAADs9MO3NJpDRqm7yf2muRCs57mlOt&gclid=EAIaIQobChMIoIbMw47zkgMVs6FaBR1MMw7YEAQYASABEgKQFvD_BwE
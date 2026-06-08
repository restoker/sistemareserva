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

    const recojo = await db.query.recojo.findFirst({
        where: (recojo, { eq, and }) => and(eq(recojo.estanciaId, id))
    });

    console.log(recojo);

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
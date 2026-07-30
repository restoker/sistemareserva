import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaReservas from "./_ui/TablaReservas";

export default async function ReservasPage() {
    // obtener los dias de un mes usando js: https://stackoverflow.com/questions/13146418/find-all-the-days-in-a-month-with-date-object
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
            estadias: {
                where: (estadia, { eq }) => eq(estadia.checkOut, false)
            },
        }
    });
    // console.log(habitaciones.map(h => h.estadias));
    // const reservas = await db.query.reserva.findMany({
    //     where: (reserva, { eq, or }) => or(eq(reserva.estado, "no-confirmado"), eq(reserva.estado, "confirmado"), eq(reserva.estado, "confirmado-recojo"))
    // });
    // const tiposDocumento = await db.query.tipoDocumento.findMany();
    // const tiposPago = await db.query.tipoPago.findMany();
    // console.log(habitaciones);
    return (
        <div className="flex h-full w-full">
            <Dashboard>
                <TablaReservas rooms={habitaciones} />
            </Dashboard>
        </div>
    )
}
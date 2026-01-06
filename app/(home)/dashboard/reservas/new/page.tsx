import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormReservation from "../_ui/FormReservation";

export default async function NewReservation() {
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
            }
        }
    });

    const tiposDocumento = await db.query.tipoDocumento.findMany();
    const tiposPago = await db.query.tipoPago.findMany();

    return (
        <Dashboard>
            <div className="p-4 max-w-5xl mx-auto">
                <h1 className="text-3xl font-bold text-white">Nueva Reserva</h1>
                <FormReservation tiposDocumento={tiposDocumento} tiposPago={tiposPago} habitaciones={habitaciones} />
            </div>
        </Dashboard>
    )
}
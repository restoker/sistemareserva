import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaReservas from "./_ui/TablaReservas";

export default async function ReservasPage() {
    // obtener los dias de un mes usando js: https://stackoverflow.com/questions/13146418/find-all-the-days-in-a-month-with-date-object
    const obtenerDiasDelMes = (fecha: Date) => {
        const diasDelMes = [];
        const fechaFinal = new Date(fecha.getFullYear(), fecha.getMonth() + 1, 0);
        for (let i = 1; i <= fechaFinal.getDate(); i++) {
            diasDelMes.push(new Date(fecha.getFullYear(), fecha.getMonth(), i));
        }
        return diasDelMes;
    };
    const diasDelMes = obtenerDiasDelMes(new Date());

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
    console.log(diasDelMes);
    return (
        <div className="flex h-full w-full">
            <Dashboard>
                <TablaReservas rooms={habitaciones} />
            </Dashboard>
        </div>
    )
}
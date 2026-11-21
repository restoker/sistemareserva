import db from "@/server";
import FilterPage from "./_ui/FilterPage";
import Dashboard from "../../_ui/Dashboard";

export default async function FilterRoomPage() {
    const habitaciones = await db.query.habitacion.findMany({
        with: {
            tipoHabitacion: {
                columns: {
                    imagen: true,
                    nombre: true,
                }
            },
            amenitiesHabitacion: {
                with: {
                    amenities: {
                        columns: {
                            nombre: true,
                            imagen: true,
                        }
                    }
                },
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                }
            },
            estadias: {
                where: (estadia, { eq }) => eq(estadia.checkOut, false),
            }
        }
    });

    // sort by numero
    habitaciones.sort((a, b) => a.numero - b.numero);
    // console.log(habitaciones);
    return (
        <Dashboard theme="light">
            <FilterPage rooms={habitaciones} />
        </Dashboard>
    );
}
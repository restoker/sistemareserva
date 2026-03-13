import Dashboard from "@/app/(home)/dashboard/_ui/Dashboard";
import db from "@/server";
import ChangeForm from "./_ui/ChangeForm";

export default async function CambiarHabitacionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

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
        }
    });
    //console.log(habitaciones);
    return (
        <Dashboard>
            <h1 className="text-white">Cambiar Habitacion</h1>
            <ChangeForm habitaciones={habitaciones} />
        </Dashboard>
    )
}
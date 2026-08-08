import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormNewHabitacion from "../_ui/FormNewHabitacion";

export default async function NewHabitacionPage() {
    const nivelesHotel = await db.query.nivelHotel.findMany();
    const categorias = await db.query.tipoHabitacion.findMany();
    const amenities = await db.query.amenities.findMany();

    const habitaciones = await db.query.habitacion.findMany({
        with: {
            tipoHabitacion: true,
            amenitiesHabitacion: true,

        }
    });

    // ordenar habitaciones de menor a mayor numero
    habitaciones.sort((a, b) => a.numero - b.numero);


    return (
        <Dashboard>
            <div className="flex min-h-full flex-col justify-center px-4 py-8 lg:px-8 bg-zinc-800">
                <div className="sm:mx-auto sm:w-full sm:max-w-2xl">
                    <FormNewHabitacion
                        nivel={nivelesHotel[0]?.nivel ?? 1}
                        categorias={categorias}
                        amenities={amenities}
                        habitacionesCreadas={habitaciones}
                    />
                </div>
            </div>
        </Dashboard>
    )
}
import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormNewHabitacion from "../_ui/FormNewHabitacion";

export const dynamic = 'force-dynamic';

export default async function NewHabitacionPage() {
    const nivelesHotel = await db.query.nivelHotel.findMany({
        orderBy: (nivel, { asc }) => [asc(nivel.nivel)],
    });

    const categorias = await db.query.tipoHabitacion.findMany({
        orderBy: (cat, { asc }) => [asc(cat.nombre)],
    });

    const amenities = await db.query.amenities.findMany({
        orderBy: (amenity, { asc }) => [asc(amenity.nombre)],
    });

    const habitaciones = await db.query.habitacion.findMany({
        with: {
            tipoHabitacion: true,
            amenitiesHabitacion: {
                with: {
                    amenities: true,
                },
            },
        },
        orderBy: (hab, { asc }) => [asc(hab.numero)],
    });

    return (
        <Dashboard>
            <div className="w-full min-w-0 max-w-7xl mx-auto space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                <FormNewHabitacion
                    nivel={nivelesHotel[0]?.nivel ?? 1}
                    categorias={categorias}
                    amenities={amenities}
                    habitacionesCreadas={habitaciones}
                />
            </div>
        </Dashboard>
    );
}

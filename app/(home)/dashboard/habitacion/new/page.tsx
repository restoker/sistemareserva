import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormNewHabitacion from "../_ui/FormNewHabitacion";

export default async function NewHabitacionPage() {
    const nivelesHotel = await db.query.nivelHotel.findMany();
    const categorias = await db.query.tipoHabitacion.findMany();
    const amenities = await db.query.amenities.findMany();
    return (
        <Dashboard>
            <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8 bg-zinc-900">
                <div className="sm:mx-auto sm:w-full sm:max-w-sm">

                    <h2 className="mt-10 text-center text-lg/6 font-bold tracking-tight text-white">Empieza creando una habitación</h2>
                </div>

                <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-lg">
                    <FormNewHabitacion
                        nivel={nivelesHotel[0].nivel}
                        categorias={categorias}
                        amenities={amenities}
                    />
                </div>
            </div>
        </Dashboard>
    )
}
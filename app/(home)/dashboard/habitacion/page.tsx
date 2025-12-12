import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import Tabla from "./_ui/Tabla";
import NivelHotel from "./_ui/NivelHotel";

export default async function HabitacionPage() {
    // TODO: Obtener todas las habitaciones
    const nivelesHotel = await db.query.nivelHotel.findMany();
    const categorias = await db.query.tipoHabitacion.findMany();
    // TODO: Si no hay habitaciones mostrarle al usuario un formulario para q agregue los niveles del hotel
    // TODO: Si hay habitaciones mostrarle al usuario la tabla de habitaciones
    return (
        <Dashboard>
            <div className="h-full w-full">
                <nav className="py-6">
                    <h2 className="text-lg font-bold text-white">Administrar Habitaciones</h2>
                </nav>
                <div className="flex gap-x-6">
                    {
                        nivelesHotel.length === 0
                            ?
                            <NivelHotel />
                            :
                            <Tabla />
                    }
                </div>
            </div>
        </Dashboard>
    )
}
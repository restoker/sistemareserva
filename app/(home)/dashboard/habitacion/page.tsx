import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import Tabla from "./_ui/Tabla";
import NivelHotel from "./_ui/NivelHotel";
import FormNewHabitacion from "./_ui/FormNewHabitacion";

export default async function HabitacionPage() {
    // TODO: Obtener todas las habitaciones
    const nivelesHotel = await db.query.nivelHotel.findMany();
    const categorias = await db.query.tipoHabitacion.findMany();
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
            estadias: true,
        }
    });
    const amenities = await db.query.amenities.findMany();
    // console.log(amenities);
    // console.log(habitaciones);
    // TODO: Si no hay habitaciones mostrarle al usuario un formulario para q agregue los niveles del hotel
    // TODO: Si hay habitaciones mostrarle al usuario la tabla de habitaciones
    return (
        <Dashboard>
            <div className="h-full w-full">
                <nav className="py-6">
                    <h2 className="text-lg font-bold text-white">Administrar Habitaciones</h2>
                </nav>
                <div className="gap-x-6">
                    {
                        nivelesHotel.length === 0
                            ?
                            <NivelHotel />
                            :
                            habitaciones.length === 0
                                ?
                                <div className="flex min-h-full flex-col justify-center px-6 py-12 lg:px-8 bg-zinc-900">
                                    <div className="sm:mx-auto sm:w-full sm:max-w-sm">

                                        <h2 className="mt-10 text-center text-lg/6 font-bold tracking-tight text-white">Empieza creando una habitación</h2>
                                    </div>

                                    <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-lg">
                                        <FormNewHabitacion
                                            nivel={nivelesHotel[0]?.nivel ?? 1}
                                            categorias={categorias}
                                            amenities={amenities}
                                            habitacionesCreadas={habitaciones}
                                        />
                                        {/* <p className="mt-10 text-center text-sm/6 text-gray-400">
                                            Not a member?{' '}
                                            <a href="#" className="font-semibold text-indigo-400 hover:text-indigo-300">
                                                Start a 14 day free trial
                                            </a>
                                        </p> */}
                                    </div>
                                </div>
                                :
                                <Tabla habitaciones={habitaciones} />
                    }
                </div>
            </div>
        </Dashboard>
    )
}
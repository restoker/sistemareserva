import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import Tabla from "./_ui/Tabla";
import NivelHotel from "./_ui/NivelHotel";

export const dynamic = 'force-dynamic';

export default async function HabitacionPage() {
    const nivelesHotel = await db.query.nivelHotel.findMany({
        orderBy: (nivel, { asc }) => [asc(nivel.nivel)],
    });

    const categorias = await db.query.tipoHabitacion.findMany({
        orderBy: (cat, { asc }) => [asc(cat.nombre)],
    });

    const habitaciones = await db.query.habitacion.findMany({
        with: {
            tipoHabitacion: {
                columns: {
                    id: true,
                    imagen: true,
                    nombre: true,
                },
            },
            amenitiesHabitacion: {
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                },
                with: {
                    amenities: {
                        columns: {
                            id: true,
                            nombre: true,
                        },
                    },
                },
            },
            estadias: {
                where: (estadia, { eq }) => eq(estadia.checkOut, false),
                columns: {
                    id: true,
                    fechaEntrada: true,
                    fechaSalida: true,
                    estadoPago: true,
                },
            },
        },
        orderBy: (hab, { asc }) => [asc(hab.numero)],
    });

    return (
        <Dashboard>
            <div className="w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                {nivelesHotel.length === 0 ? (
                    <NivelHotel />
                ) : (
                    <Tabla
                        habitaciones={habitaciones}
                        nivelesHotel={nivelesHotel}
                        categorias={categorias}
                    />
                )}
            </div>
        </Dashboard>
    );
}

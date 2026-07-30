import Dashboard from "@/app/(home)/dashboard/_ui/Dashboard";
import db from "@/server";
import ChangeForm from "./_ui/ChangeForm";

export default async function CambiarHabitacionPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ hospedajeId: string }> }) {
    const { id } = await params;
    const { hospedajeId } = await searchParams;

    const habitaciones = await db.query.habitacion.findMany({
        where: (habitacion, { eq }) =>
            eq(habitacion.estado, 'libre'),
        // eq(habitacion.estado, 'limpieza'),
        // eq(habitacion.estado, 'mantenimiento'),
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
            estadias: {
                where: (estadia, { eq }) => eq(estadia.checkOut, false),
            }
        }
    });
    //console.log(habitaciones);
    return (
        <Dashboard>
            <h1 className="text-lime-400 text-2xl py-10 font-bold">Habitaciones Disponibles</h1>
            <ChangeForm habitaciones={habitaciones} hospedajeId={hospedajeId} roomId={id} />
        </Dashboard>
    )
}
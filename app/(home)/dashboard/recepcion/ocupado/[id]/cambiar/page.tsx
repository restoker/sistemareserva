import Dashboard from "@/app/(home)/dashboard/_ui/Dashboard";
import db from "@/server";
import ChangeForm from "./_ui/ChangeForm";

export default async function CambiarHabitacionPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ hospedajeId: string }>;
}) {
    const { id } = await params;
    const { hospedajeId } = await searchParams;

    const [currentRoom, habitaciones] = await Promise.all([
        db.query.habitacion.findFirst({
            where: (habitacion, { eq }) => eq(habitacion.id, id),
            with: {
                tipoHabitacion: {
                    columns: {
                        nombre: true,
                    },
                },
            },
        }),
        db.query.habitacion.findMany({
            where: (habitacion, { eq }) => eq(habitacion.estado, 'libre'),
            with: {
                tipoHabitacion: {
                    columns: {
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
                },
                estadias: {
                    where: (estadia, { eq }) => eq(estadia.checkOut, false),
                },
            },
        }),
    ]);

    habitaciones.sort((a, b) => a.numero - b.numero);

    return (
        <Dashboard theme="light">
            <ChangeForm
                habitaciones={habitaciones}
                hospedajeId={hospedajeId}
                roomId={id}
                currentRoom={
                    currentRoom
                        ? {
                            numero: currentRoom.numero,
                            nivel: currentRoom.nivel,
                            precio: currentRoom.precio,
                            tipoNombre: currentRoom.tipoHabitacion?.nombre || currentRoom.nombre || null,
                        }
                        : undefined
                }
            />
        </Dashboard>
    );
}
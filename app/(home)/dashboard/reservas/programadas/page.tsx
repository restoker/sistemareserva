import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableReservasProgramadas from "./_ui/TableReservasProgramadas";

export default async function ReservasProgramadasPage() {
    // 1. Obtener todas las habitaciones
    const habitaciones = await db.query.habitacion.findMany({
        columns: {
            id: true,
            numero: true,
            nombre: true,
            precio: true,
        },
    });

    // 2. Obtener todas las reservas activas (no canceladas ni tomadas)
    const reservas = await db.query.reserva.findMany({
        where: (reserva, { ne, and }) =>
            and(ne(reserva.estado, "cancelado"), ne(reserva.estado, "tomado")),
        with: {
            habitacion: {
                columns: {
                    id: true,
                    numero: true,
                    nombre: true,
                    precio: true,
                },
                with: {
                    tipoHabitacion: {
                        columns: {
                            nombre: true,
                            imagen: true,
                        },
                    },
                },
            },
            clienteReservante: {
                columns: {
                    id: true,
                    nombreCompleto: true,
                    numeroDocumento: true,
                    telefono: true,
                    email: true,
                    agenciaViaje: true,
                    direccion: true,
                },
            },
            userReservante: {
                columns: {
                    id: true,
                    name: true,
                    email: true,
                },
            },
            tipoPago: {
                columns: {
                    id: true,
                    nombre: true,
                },
            },
            recojo: true,
        },
        orderBy: (reserva, { asc }) => [asc(reserva.fechaEntrada)],
    });

    return (
        <div className="flex h-full w-full min-w-0 max-w-full overflow-x-hidden">
            <Dashboard>
                <div className="relative min-h-dvh w-full min-w-0 max-w-full space-y-8 px-2 py-4 md:px-6 md:py-8 select-none overflow-x-hidden">
                    {/* Ambient Luxury Linear Orbs */}
                    <div className="pointer-events-none absolute -top-32 -left-24 h-[500px] w-[500px] rounded-full bg-lime-500/4 blur-[120px]" />
                    <div className="pointer-events-none absolute top-48 right-0 h-[450px] w-[450px] rounded-full bg-emerald-500/3 blur-[140px]" />

                    <TableReservasProgramadas
                        reservas={reservas as any}
                        totalHabitaciones={habitaciones.length}
                    />
                </div>
            </Dashboard>
        </div>
    );
}
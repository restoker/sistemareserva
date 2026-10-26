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
                <div className="w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                    <TableReservasProgramadas
                        reservas={reservas as any}
                        totalHabitaciones={habitaciones.length}
                    />
                </div>
            </Dashboard>
        </div>
    );
}
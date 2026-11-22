import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaEstadias from "./_ui/TablaEstadias";

export const dynamic = 'force-dynamic';

export default async function PorCobrarPage() {
    const alquileresPorCobrar = await db.query.estadia.findMany({
        where: (estadia, { eq, and }) =>
            and(eq(estadia.checkOut, true), eq(estadia.estadoPago, 'pendiente')),
        with: {
            huespedes: {
                columns: {
                    nombreCompleto: true,
                    numeroDocumento: true,
                    email: true,
                    telefono: true,
                },
            },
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
                        },
                    },
                },
            },
            adicionales: {
                where: (adicional, { eq, and }) =>
                    and(eq(adicional.isPaid, false), eq(adicional.isActive, false)),
                columns: {
                    id: true,
                    observacion: true,
                    cantidad: true,
                    precio: true,
                    total: true,
                    isPaid: true,
                    createdAt: true,
                },
                with: {
                    producto: {
                        columns: {
                            nombre: true,
                        },
                    },
                },
            },
        },
        orderBy: (estadia, { desc }) => [desc(estadia.fechaSalida)],
    });

    return (
        <Dashboard theme="light">
            <div className="w-full min-w-0 max-w-full space-y-6 px-1 sm:px-2 pb-6 overflow-x-hidden">
                <TablaEstadias alquileresPorCobrar={alquileresPorCobrar} />
            </div>
        </Dashboard>
    );
}
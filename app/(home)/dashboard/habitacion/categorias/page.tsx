import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TablaListTipoHabitacion from "./_ui/TablaListTipoHabitacion";

export const dynamic = 'force-dynamic';

export default async function HabitacionCategoriasPage() {
    const categorias = await db.query.tipoHabitacion.findMany({
        with: {
            habitaciones: {
                columns: {
                    id: true,
                    numero: true,
                    nombre: true,
                    precio: true,
                    capacidad: true,
                    estado: true,
                    is_active: true,
                },
                orderBy: (hab, { asc }) => [asc(hab.numero)],
            },
        },
        orderBy: (tipo, { asc }) => [asc(tipo.nombre)],
    });

    return (
        <Dashboard>
            <div className="w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                <TablaListTipoHabitacion tipoHabitacion={categorias} />
            </div>
        </Dashboard>
    );
}

import db from "@/server";
import Dashboard from "../../../_ui/Dashboard";
import FormNewCategoria from "./_ui/FormNewCategoria";

export const dynamic = 'force-dynamic';

export default async function NewCategoriaPage() {
    const categorias = await db.query.tipoHabitacion.findMany({
        orderBy: (tipo, { asc }) => [asc(tipo.nombre)],
    });

    return (
        <Dashboard>
            <div className="w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                <FormNewCategoria categorias={categorias} />
            </div>
        </Dashboard>
    );
}

import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TablaListTipoHabitacion from "./_ui/TablaListTipoHabitacion";
import FormNewCategoria from "./_ui/FormNewCategoria";

export default async function HabitacionCategoriasPage() {
    const categorias = await db.query.tipoHabitacion.findMany();
    return (
        <Dashboard>
            <main className="overflow-x-hidden w-full max-w-full min-h-screen p-4 sm:p-6 lg:p-8 space-y-6">
                {categorias.length === 0 ? (
                    <div className="w-full max-w-4xl mx-auto py-6">
                        <FormNewCategoria />
                    </div>
                ) : (
                    <TablaListTipoHabitacion tipoHabitacion={categorias} />
                )}
            </main>
        </Dashboard>
    );
}
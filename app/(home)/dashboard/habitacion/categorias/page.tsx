import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TablaListTipoHabitacion from "./_ui/TablaListTipoHabitacion";
import FormNewCategoria from "./_ui/FormNewCategoria";

export default async function HabitacionCategoriasPage() {
    const categorias = await db.query.tipoHabitacion.findMany();
    // console.log(categorias);
    return (
        <Dashboard>
            <div className="h-full w-full">
                <nav className="py-6">
                    <h2 className="text-lg font-bold text-white text-center">Administrar categorias</h2>
                </nav>
                <div className="flex gap-x-6">
                    {
                        categorias.length === 0
                            ?
                            <FormNewCategoria />
                            :
                            <TablaListTipoHabitacion />
                    }
                </div>
            </div>
        </Dashboard>
    )
}
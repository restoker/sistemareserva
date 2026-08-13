import db from "@/server";
import Dashboard from "../../../_ui/Dashboard";
import FormNewCategoria from "./_ui/FormNewCategoria";

export default async function NewCategoriaPage() {
    const categorias = await db.query.tipoHabitacion.findMany();
    return (
        <Dashboard>
            <div className="h-full w-full min-h-screen">
                <FormNewCategoria categorias={categorias} />
            </div>
        </Dashboard>
    );
}
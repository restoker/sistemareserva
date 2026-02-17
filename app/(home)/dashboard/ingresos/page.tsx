import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaIngresos from "./_ui/TablaIngresos";

export default async function IngresosPage() {
    const ingresos = await db.query.ingreso.findMany();
    return (
        <Dashboard>
            <h1 className="text-white">Ingresos page</h1>
            <TablaIngresos />
        </Dashboard>
    )
}
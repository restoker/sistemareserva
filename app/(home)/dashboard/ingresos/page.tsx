import Dashboard from "../_ui/Dashboard";
import TablaIngresos from "./_ui/TablaIngresos";

export default function IngresosPage() {
    return (
        <Dashboard>
            <h1 className="text-white">Ingresos page</h1>
            <TablaIngresos />
        </Dashboard>
    )
}
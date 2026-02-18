import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaIngresos from "./_ui/TablaIngresos";

export default async function IngresosPage() {
    const ingresos = await db.query.ingreso.findMany({
        with: {
            tipoPago: {
                columns: {
                    id: true,
                    nombre: true,
                }
            }
        }
    });

    console.log(ingresos);
    return (
        <Dashboard>
            <h1 className="text-lime-400 text-2xl py-5 font-bold">Ingresos</h1>
            <TablaIngresos ingresos={ingresos} />
        </Dashboard>
    )
}
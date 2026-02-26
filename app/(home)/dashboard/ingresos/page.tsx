import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaIngresos from "./_ui/TablaIngresos";

export default async function IngresosPage() {
    const ingresos = await db.query.ingreso.findMany({
        where: (ingreso, { eq }) => eq(ingreso.otros, true),
        with: {
            tipoPago: {
                columns: {
                    id: true,
                    nombre: true,
                }
            }
        }
    });

    return (
        <Dashboard>
            <h1 className="text-lime-400 text-2xl py-5 font-bold">Ingresos</h1>
            <TablaIngresos ingresos={ingresos} />
        </Dashboard>
    )
}
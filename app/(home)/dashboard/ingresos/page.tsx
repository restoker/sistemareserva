import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaIngresos from "./_ui/TablaIngresos";

export const dynamic = 'force-dynamic';

export default async function IngresosPage() {
    const ingresos = await db.query.ingreso.findMany({
        where: (ingreso, { eq, and }) => and(eq(ingreso.otros, true), eq(ingreso.isfromAdelanto, false)),
        with: {
            tipoPago: {
                columns: {
                    id: true,
                    nombre: true,
                }
            }
        },
        orderBy: (ingreso, { desc }) => [desc(ingreso.createdAt)],
    });

    return (
        <Dashboard theme="light">
            <div className="w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                <TablaIngresos ingresos={ingresos as any} />
            </div>
        </Dashboard>
    );
}

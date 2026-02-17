import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaEgresos from "./_ui/TablaEgresos";

export default async function EgresosPage() {
    const egresos = await db.query.egreso.findMany();
    return (
        <Dashboard>
            <h1 className="text-white">Egresos</h1>
            <TablaEgresos />
        </Dashboard>
    )
}
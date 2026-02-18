import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaEgresos from "./_ui/TablaEgresos";

export default async function EgresosPage() {
    const egresos = await db.query.egreso.findMany();
    // console.log(egresos);
    return (
        <Dashboard>
            <h1 className="text-lime-400 text-2xl font-bold py-4">Egresos</h1>
            <TablaEgresos egresos={egresos} />
        </Dashboard>
    )
}
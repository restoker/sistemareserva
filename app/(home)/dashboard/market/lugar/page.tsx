import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableLugar from "./_ui/TableLugar";

export default async function LugarPage() {
    const lugares = await db.query.lugarVenta.findMany();
    return (
        <Dashboard>
            <main className="overflow-x-hidden w-full max-w-full min-h-screen p-4 sm:p-6 lg:p-8 space-y-6">
                <TableLugar lugares={lugares} />
            </main>
        </Dashboard>
    );
}
import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaEgresos from "./_ui/TablaEgresos";

export const dynamic = 'force-dynamic';

export default async function EgresosPage() {
    const egresos = await db.query.egreso.findMany({
        orderBy: (egreso, { desc }) => [desc(egreso.createdAt)],
    });

    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                <TablaEgresos egresos={egresos as any} />
            </div>
        </Dashboard>
    );
}

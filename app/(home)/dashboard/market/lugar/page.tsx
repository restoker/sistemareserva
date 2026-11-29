import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableLugar from "./_ui/TableLugar";

export const dynamic = 'force-dynamic';

export default async function LugarPage() {
    const lugares = await db.query.lugarVenta.findMany({
        with: {
            productos: {
                columns: {
                    id: true,
                    activo: true,
                },
            },
        },
        orderBy: (lugar, { asc }) => [asc(lugar.nombre)],
    });

    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-7xl mx-auto space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                <TableLugar lugares={lugares} />
            </div>
        </Dashboard>
    );
}

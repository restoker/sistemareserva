import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableLugar from "./_ui/TableLugar";

export default async function LugarPage() {

    const lugares = await db.query.lugarVenta.findMany();
    return (
        <Dashboard>
            <h1 className="text-white text-2xl font-bold py-10">Lugares de venta</h1>
            <TableLugar lugares={lugares} />
        </Dashboard>
    )
}
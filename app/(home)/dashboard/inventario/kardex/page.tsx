import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TablaResumen from "./_ui/TablaResumen";

export default async function KardexPage() {
    const productos = await db.query.producto.findMany({
        with: {
            productoVenta: true
        }
    });
    return (
        <Dashboard>
            <div className="py-10">
                <TablaResumen productos={productos} />
            </div>
        </Dashboard>
    )
}
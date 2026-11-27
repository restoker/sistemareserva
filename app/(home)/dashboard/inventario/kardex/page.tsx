import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TablaResumen from "./_ui/TablaResumen";

export const dynamic = 'force-dynamic';

export default async function KardexPage() {
    const productos = await db.query.producto.findMany({
        with: {
            productoVenta: true,
            kardex: true,
            categoria: true,
            lugarVenta: true,
        },
        orderBy: (producto, { asc }) => [asc(producto.nombre)],
    });

    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-7xl mx-auto space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                <TablaResumen productos={productos as any} />
            </div>
        </Dashboard>
    );
}

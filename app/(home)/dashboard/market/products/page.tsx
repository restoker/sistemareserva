import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableProducts from "./_ui/TableProducts";

export const dynamic = 'force-dynamic';

export default async function ListaProductosPage() {
    const products = await db.query.producto.findMany({
        with: {
            lugarVenta: {
                columns: {
                    id: true,
                    nombre: true,
                }
            },
            categoria: {
                columns: {
                    id: true,
                    nombre: true,
                }
            },
            productoVenta: true,
            kardex: true,
        },
        orderBy: (producto, { asc }) => [asc(producto.nombre)],
    });

    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-7xl mx-auto space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                <TableProducts products={products} />
            </div>
        </Dashboard>
    );
}

import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableProducts from "./_ui/TableProducts";

export default async function ListaProductosPage() {
    const products = await db.query.producto.findMany({
        with: {
            lugarVenta: {
                columns: {
                    nombre: true,
                }
            },
            productoVenta: true,
            kardex: true,
        },
        where: (producto, { eq }) => eq(producto.activo, true)
    });

    return (
        <Dashboard>
            <div className="w-full max-w-7xl mx-auto py-2 px-1">
                <TableProducts products={products} />
            </div>
        </Dashboard>
    );
}
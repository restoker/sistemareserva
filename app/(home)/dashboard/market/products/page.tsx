import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableProducts from "./_ui/TableProducts";

export default async function ListaProductosPage() {
    const products = await db.query.producto.findMany();
    console.log(products);
    return (
        <Dashboard>
            <h1 className="text-white">Lista de productos</h1>
            {/* <TableMarket /> */}
            <TableProducts products={products} />
        </Dashboard>
    )
}
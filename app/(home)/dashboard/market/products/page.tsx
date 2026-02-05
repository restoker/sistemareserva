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
            }
        },
        where: (producto, { eq }) => eq(producto.activo, true)
    });
    //const proveedores = await db.query.proveedores.findMany({
    //    where: (proveedores, { eq }) => eq(proveedores.activo, true),
    //});
    //const categorias = await db.query.categoriaProducto.findMany({
    //    where: (categoriaProducto, { eq }) => eq(categoriaProducto.activo, true),
    //});
    // console.log(proveedores);
    // console.log(products);
    // console.log(categorias);
    return (
        <Dashboard>
            <h1 className="text-white">Lista de productos</h1>
            {/* <TableMarket /> */}
            <TableProducts
                products={products}
            //proveedores={proveedores}
            //categorias={categorias}
            />
        </Dashboard>
    )
}
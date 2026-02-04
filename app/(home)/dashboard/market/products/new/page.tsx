import db from "@/server";
import Dashboard from "../../../_ui/Dashboard";
import FormNewProduct from "./_ui/FormNewProduct";

export default async function NewProductPage() {

    const proveedores = await db.query.proveedores.findMany({
        where: (proveedores, { eq }) => eq(proveedores.activo, true),
    });
    const categorias = await db.query.categoriaProducto.findMany({
        where: (categoriaProducto, { eq }) => eq(categoriaProducto.activo, true),
    });
    console.log(proveedores);
    console.log(categorias);

    return (
        <Dashboard>
            <FormNewProduct
                proveedores={proveedores}
                categorias={categorias}
            />
        </Dashboard>
    )
}
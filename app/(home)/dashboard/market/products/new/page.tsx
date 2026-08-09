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
    const lugares = await db.query.lugarVenta.findMany({
        where: (lugarVenta, { eq }) => eq(lugarVenta.activo, true),
    });

    return (
        <Dashboard>
            <div className="w-full max-w-7xl mx-auto py-2 px-1">
                <FormNewProduct
                    proveedores={proveedores}
                    categorias={categorias}
                    lugares={lugares}
                />
            </div>
        </Dashboard>
    );
}
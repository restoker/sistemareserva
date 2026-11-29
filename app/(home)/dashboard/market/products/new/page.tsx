import db from "@/server";
import Dashboard from "../../../_ui/Dashboard";
import FormNewProduct from "./_ui/FormNewProduct";

export const dynamic = 'force-dynamic';

export default async function NewProductPage() {
    const proveedores = await db.query.proveedores.findMany({
        where: (proveedores, { eq }) => eq(proveedores.activo, true),
        orderBy: (p, { asc }) => [asc(p.nombre)],
    });
    const categorias = await db.query.categoriaProducto.findMany({
        where: (categoriaProducto, { eq }) => eq(categoriaProducto.activo, true),
        orderBy: (c, { asc }) => [asc(c.nombre)],
    });
    const lugares = await db.query.lugarVenta.findMany({
        where: (lugarVenta, { eq }) => eq(lugarVenta.activo, true),
        orderBy: (l, { asc }) => [asc(l.nombre)],
    });

    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-6xl mx-auto space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                <FormNewProduct
                    proveedores={proveedores}
                    categorias={categorias}
                    lugares={lugares}
                />
            </div>
        </Dashboard>
    );
}

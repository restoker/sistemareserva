import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableCategories from "./_ui/TableCategories";
import { notFound } from "next/navigation";
import { CategoriaProducto } from "@/interfaces";

export const dynamic = 'force-dynamic';

export default async function ListCategoriesPage() {
    const categorias = await db.query.categoriaProducto.findMany({
        with: {
            productos: {
                columns: {
                    id: true,
                    nombre: true,
                    stock: true,
                    activo: true,
                    precioVenta: true,
                },
            },
        },
        orderBy: (categoriaProducto, { asc }) => [asc(categoriaProducto.nombre)],
    });

    if (!categorias) {
        notFound();
    }

    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-7xl mx-auto space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                <TableCategories categorias={categorias as CategoriaProducto[]} />
            </div>
        </Dashboard>
    );
}

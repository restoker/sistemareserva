import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableCategories from "./_ui/TableCategories";
import { notFound } from "next/navigation";
import { CategoriaProducto } from "@/interfaces";

export default async function ListCategoriesPage() {
    const categorias = await db.query.categoriaProducto.findMany({
        where: (categoriaProducto, { eq }) => eq(categoriaProducto.activo, true),
    });

    if (!categorias) {
        notFound();
    }
    return (
        <Dashboard>
            <main className="overflow-x-hidden w-full max-w-full min-h-screen p-4 sm:p-6 lg:p-8 space-y-6">
                <TableCategories categorias={categorias as CategoriaProducto[]} />
            </main>
        </Dashboard>
    );
}
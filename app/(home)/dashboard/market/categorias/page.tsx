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
            <h1 className="text-white text-2xl py-10">Lista de categorias</h1>
            <TableCategories categorias={categorias as CategoriaProducto[]} />
        </Dashboard>
    )
}
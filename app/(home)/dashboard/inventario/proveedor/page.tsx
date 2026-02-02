import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableProveedores from "./_ui/TablaProveedores";

export default async function ProveedorPage() {
    const tipoDocumentos = await db.query.tipoDocumento.findMany();

    const proveedores = await db.query.proveedores.findMany();
    return (
        <Dashboard>
            <h1 className="text-white text-2xl py-10">Lista de proveedores</h1>
            <TableProveedores proveedores={proveedores} tipoDocumentos={tipoDocumentos} />
        </Dashboard>
    )
}
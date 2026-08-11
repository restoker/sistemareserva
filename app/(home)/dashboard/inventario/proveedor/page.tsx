import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableProveedores from "./_ui/TablaProveedores";

export default async function ProveedorPage() {
    const tipoDocumentos = await db.query.tipoDocumento.findMany();

    const proveedores = await db.query.proveedores.findMany();
    return (
        <Dashboard>
            <main className="overflow-x-hidden w-full max-w-full min-h-screen p-4 sm:p-6 lg:p-8 space-y-6">
                <TableProveedores proveedores={proveedores} tipoDocumentos={tipoDocumentos} />
            </main>
        </Dashboard>
    );
}
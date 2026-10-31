import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableProveedores from "./_ui/TablaProveedores";

export const dynamic = 'force-dynamic';

export default async function ProveedorPage() {
    const tipoDocumentos = await db.query.tipoDocumento.findMany();

    const proveedores = await db.query.proveedores.findMany({
        orderBy: (prov, { asc }) => [asc(prov.nombre)],
    });

    return (
        <Dashboard>
            <div className="w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                <TableProveedores proveedores={proveedores} tipoDocumentos={tipoDocumentos} />
            </div>
        </Dashboard>
    );
}

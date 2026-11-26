import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TableProveedores from "./_ui/TablaProveedores";

export const dynamic = "force-dynamic";

export default async function ProveedorPage() {
    const tipoDocumentos = await db.query.tipoDocumento.findMany();

    const proveedores = await db.query.proveedores.findMany({
        orderBy: (prov, { asc }) => [asc(prov.nombre)],
    });

    return (
        <Dashboard theme="light">
            <div className="w-full max-w-6xl mx-auto pb-10">
                <TableProveedores proveedores={proveedores} tipoDocumentos={tipoDocumentos} />
            </div>
        </Dashboard>
    );
}

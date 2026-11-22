import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FiltroClientes from "./_ui/FiltroClientes";

export default async function FiltroPage() {
    const empresa = await db.query.empresa.findFirst();
    const paises = await db.query.pais.findMany();

    return (
        <Dashboard theme="light">
            <FiltroClientes empresa={empresa ?? null} paises={paises ?? []} />
        </Dashboard>
    );
}
import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import FormNewEmpresa from "./_ui/FormNewEmpresa";

export default async function EmpresaPage() {

    // const empresa = await db.query.empresa.findMany();

    return (
        <Dashboard>
            {/* <h1 className="text-white">Empresa</h1> */}
            <FormNewEmpresa />
        </Dashboard>
    );
}
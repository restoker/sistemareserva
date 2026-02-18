import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import NewIngresoForm from "./_ui/NewIngresoForm";

export default async function NewIngresoPage() {
    const tiposPago = await db.query.tipoPago.findMany();
    return (
        <Dashboard>
            <h1 className="text-2xl font-bold text-lime-400 mt-5">Nuevo Ingreso</h1>
            <NewIngresoForm tiposPago={tiposPago} />
        </Dashboard>
    )
}
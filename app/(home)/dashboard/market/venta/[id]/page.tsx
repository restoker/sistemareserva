import Dashboard from "../../../_ui/Dashboard";

export default async function LugarVentaPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    return (
        <Dashboard>
            <h1 className="text-white">Lugar de Venta - {id}</h1>
        </Dashboard>
    )
}
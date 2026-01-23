import Dashboard from "../../../_ui/Dashboard";

export default async function HabitacionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    // console.log(id);
    return (
        <Dashboard>
            <h1 className="text-white">{id}</h1>
        </Dashboard>
    )
}
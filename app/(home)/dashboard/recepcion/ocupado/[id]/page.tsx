import db from "@/server";
import Dashboard from "../../../_ui/Dashboard";
import Administration from "./_ui/Administration";


export default async function HabitacionPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const room = await db.query.habitacion.findFirst({
        where: (habitacion, { eq }) => eq(habitacion.id, id),
    });
    // console.log(id);
    return (
        <Dashboard>
            <h1 className="text-white text-4xl font-bold mt-5">Administrar habitación "{room?.numero}"</h1>
            {/* <h1 className="text-white">{id}</h1> */}
            <Administration />
        </Dashboard>
    )
}
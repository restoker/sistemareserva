
import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import { PruebaLazy } from "./_ui/Prueba";
import { auth } from "@/server/auth";
import { notFound } from "next/navigation";

export default async function ComprobantesPage() {
    const empresa = await db.query.empresa.findMany();
    // console.log(empresa);
    const session = await auth();
    const nombre = session?.user.name;

    if (!session) {
        notFound();
    }

    return (
        <Dashboard>
            <PruebaLazy empresa={empresa} usuario={nombre || ''} />
        </Dashboard>
    )
}
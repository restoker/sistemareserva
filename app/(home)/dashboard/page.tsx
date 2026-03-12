import db from "@/server";
import { auth } from "@/server/auth";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
    const session = await auth();
    if (!session) redirect('/login');
    redirect('/dashboard/reservas');
}
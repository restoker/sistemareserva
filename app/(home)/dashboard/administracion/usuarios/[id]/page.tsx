import db from "@/server";
import Dashboard from "../../../_ui/Dashboard";
import InfoUser from "./_ui/InfoUser";
import { notFound } from "next/navigation";

export default async function UserDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const user = await db.query.users.findFirst({
        where: (user, { eq }) => eq(user.id, id),
    });

    if (!user) {
        notFound();
    }
    return (
        <Dashboard>
            <div className="max-w-6xl mx-auto space-y-6">
                <InfoUser user={user} />
            </div>
        </Dashboard>
    );
}
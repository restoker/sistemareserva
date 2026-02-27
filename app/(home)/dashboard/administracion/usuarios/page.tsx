import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TablaUsuarios from "./_ui/TablaUsuarios";

export default async function UsuariosPage() {

    const users = await db.query.users.findMany({});

    // console.log(usuarios);
    return (
        <Dashboard>
            <h1 className="text-lime-400 text-2xl py-5 font-bold">Usuarios</h1>
            <TablaUsuarios users={users} />
        </Dashboard>
    )
}
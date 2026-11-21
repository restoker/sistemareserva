import db from "@/server";
import Link from "next/link";
import Dashboard from "../../_ui/Dashboard";
import TablaUsuarios from "./_ui/TablaUsuarios";
import { PlusIcon } from "@heroicons/react/24/outline";

export default async function UsuariosPage() {
    const users = await db.query.users.findMany({});

    return (
        <Dashboard theme="light">
            <div className="w-full max-w-6xl mx-auto space-y-6 pb-8">
                {/* Header Row */}
                <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
                    <div className="min-w-0">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Usuarios del Sistema
                        </h1>
                        <p className="mt-1 text-sm text-zinc-600">
                            Administra cuentas de acceso, roles y estado del personal habilitado.
                        </p>
                    </div>

                    <div className="shrink-0 self-start sm:self-end">
                        <Link
                            href="/dashboard/administracion/usuarios/new"
                            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 px-3.5 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                        >
                            <PlusIcon className="size-4 text-white" aria-hidden="true" />
                            <span>Nuevo usuario</span>
                        </Link>
                    </div>
                </header>

                <TablaUsuarios users={users} />
            </div>
        </Dashboard>
    );
}
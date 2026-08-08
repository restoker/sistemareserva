import Dashboard from "../../../_ui/Dashboard";
import FormNewUser from "./_ui/FormNewUser";
import { UserPlusIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import Link from "next/link";

export default function NewUserPage() {
    return (
        <Dashboard>
            <div className="space-y-6 max-w-4xl mx-auto">
                {/* Header Banner */}
                <header className="rounded-3xl bg-zinc-900/80 border border-zinc-800/80 p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-3 mb-3">
                            <Link
                                href="/dashboard/administracion/usuarios"
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-semibold transition-colors"
                            >
                                <ArrowLeftIcon className="w-3.5 h-3.5" />
                                <span>Volver a Usuarios</span>
                            </Link>
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-400 text-xs font-semibold">
                                <UserPlusIcon className="w-3.5 h-3.5" />
                                <span>Alta de Personal</span>
                            </span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-linear-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                            Registrar Nuevo Usuario
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                            Complete las credenciales y asigne los permisos requeridos para la nueva cuenta.
                        </p>
                    </div>
                </header>

                <FormNewUser />
            </div>
        </Dashboard>
    );
}
import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import ListEmpresas from "./_ui/ListEmpresas";
import Link from "next/link";
import { BuildingOffice2Icon, PlusIcon, ShieldCheckIcon, DocumentCheckIcon } from "@heroicons/react/24/outline";

export const dynamic = 'force-dynamic';

export default async function EmpresaPage() {
    const empresas = await db.query.empresa.findMany({
        where: (empresa, { eq }) => eq(empresa.isActive, true),
        orderBy: (empresa, { desc }) => [desc(empresa.createdAt)],
    });

    return (
        <Dashboard>
            <div className="w-full max-w-6xl mx-auto space-y-6">
                {/* 1. Header Row: Title, Scope, Primary Action */}
                <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-zinc-800">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-100">
                            Datos de la Empresa
                        </h1>
                        <p className="mt-1 text-sm text-zinc-400">
                            Información fiscal, comercial y credenciales de facturación electrónica SUNAT.
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-center">
                        {empresas.length === 0 ? (
                            <Link
                                href="/dashboard/empresa/new"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-2 text-sm font-medium text-zinc-900 hover:bg-white transition-colors cursor-pointer"
                            >
                                <PlusIcon className="size-4 text-zinc-900" />
                                Registrar empresa
                            </Link>
                        ) : (
                            <Link
                                href="/dashboard/empresa/new"
                                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800/80 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
                            >
                                <PlusIcon className="size-4 text-zinc-400" />
                                Nueva sede / empresa
                            </Link>
                        )}
                    </div>
                </header>

                {/* 2. Main Content: Active Profile or Refined Zero State */}
                {empresas.length > 0 ? (
                    <ListEmpresas empresas={empresas} />
                ) : (
                    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-8 sm:p-12 text-center">
                        <div className="size-12 rounded-lg border border-zinc-800 bg-zinc-900 flex items-center justify-center mx-auto text-zinc-400">
                            <BuildingOffice2Icon className="size-6" />
                        </div>

                        <h2 className="mt-4 text-base sm:text-lg font-semibold text-zinc-100">
                            No tiene ninguna empresa registrada
                        </h2>

                        <p className="mt-2 text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
                            Para habilitar la asignación de habitaciones, emisión de boletas y facturas y el control de caja, debe registrar los datos fiscales del hotel.
                        </p>

                        <div className="mt-6 flex justify-center">
                            <Link
                                href="/dashboard/empresa/new"
                                className="inline-flex items-center gap-2 rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-semibold text-zinc-900 hover:bg-white transition-colors cursor-pointer"
                            >
                                <PlusIcon className="size-4 text-zinc-900" />
                                Configurar primera empresa
                            </Link>
                        </div>

                        {/* Informative Requirements Strip */}
                        <div className="mt-10 pt-8 border-t border-zinc-800/80 max-w-xl mx-auto">
                            <p className="text-xs font-medium text-zinc-400 mb-3">
                                Requisitos para la configuración fiscal y tributaria:
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left text-xs text-zinc-400">
                                <div className="flex items-center gap-2 rounded-md bg-zinc-900/50 border border-zinc-800/60 px-3 py-2">
                                    <DocumentCheckIcon className="size-4 text-zinc-400 shrink-0" />
                                    <span>RUC de 11 dígitos y Razón Social activa</span>
                                </div>
                                <div className="flex items-center gap-2 rounded-md bg-zinc-900/50 border border-zinc-800/60 px-3 py-2">
                                    <ShieldCheckIcon className="size-4 text-zinc-400 shrink-0" />
                                    <span>Usuario y Clave SOL secundaria para facturación</span>
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </Dashboard>
    );
}

import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import ListEmpresas from "./_ui/ListEmpresas";
import Link from "next/link";
import { PlusIcon, ShieldCheckIcon, DocumentCheckIcon } from "@heroicons/react/24/outline";

export const dynamic = 'force-dynamic';

export default async function EmpresaPage() {
    const empresas = await db.query.empresa.findMany({
        where: (empresa, { eq }) => eq(empresa.isActive, true),
        orderBy: (empresa, { desc }) => [desc(empresa.createdAt)],
    });

    const totalEmpresas = empresas.length;
    const enProduccion = empresas.filter((e) => Boolean(e.produccion)).length;

    return (
        <Dashboard theme="light">
            <div className="w-full max-w-6xl mx-auto space-y-6">
                {/* 1. Header Row: Title, Factual Scope, Primary Action */}
                <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 pb-5 border-b border-zinc-200">
                    <div className="min-w-0">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Datos de la Empresa
                        </h1>
                        <p className="mt-1 text-sm text-zinc-600">
                            {totalEmpresas === 0 ? (
                                'Configuración fiscal, comercial y credenciales de facturación electrónica SUNAT.'
                            ) : (
                                <span className="tabular-nums">
                                    {totalEmpresas} {totalEmpresas === 1 ? 'empresa registrada' : 'empresas registradas'}
                                    <span className="mx-2 text-zinc-300" aria-hidden="true">·</span>
                                    {enProduccion} en producción SUNAT
                                </span>
                            )}
                        </p>
                    </div>

                    {totalEmpresas === 0 && (
                        <div className="flex items-center gap-2.5 self-start sm:self-end shrink-0">
                            <Link
                                href="/dashboard/empresa/new"
                                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-900 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                            >
                                <PlusIcon className="size-4 text-zinc-600" aria-hidden="true" />
                                Nueva sede / empresa
                            </Link>
                        </div>
                    )}
                </header>

                {/* 2. Main Content: Active Profiles or First-Run Setup Frame */}
                {totalEmpresas > 0 ? (
                    <ListEmpresas empresas={empresas} />
                ) : (
                    <section className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
                        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                            <div className="max-w-xl">
                                <h2 className="text-base font-semibold text-zinc-950">
                                    No hay ninguna empresa registrada
                                </h2>
                                <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                                    Registra los datos fiscales del hotel para habilitar la emisión de boletas y facturas electrónicas SUNAT, la asignación de habitaciones y el control de caja.
                                </p>
                            </div>

                            <div className="shrink-0">
                                <Link
                                    href="/dashboard/empresa/new"
                                    className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                >
                                    <PlusIcon className="size-4 text-white" aria-hidden="true" />
                                    Configurar primera empresa
                                </Link>
                            </div>
                        </div>

                        {/* Requirements Strip */}
                        <div className="border-t border-zinc-200 bg-zinc-50/70 px-6 py-4 sm:px-8">
                            <p className="text-xs font-medium text-zinc-600 mb-3">
                                Requisitos necesarios para el alta tributaria
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-zinc-700">
                                <div className="flex items-start gap-2.5">
                                    <DocumentCheckIcon className="size-4 text-zinc-500 shrink-0 mt-0.5" aria-hidden="true" />
                                    <span>RUC de 11 dígitos, Razón Social activa y dirección fiscal</span>
                                </div>
                                <div className="flex items-start gap-2.5">
                                    <ShieldCheckIcon className="size-4 text-zinc-500 shrink-0 mt-0.5" aria-hidden="true" />
                                    <span>Usuario y Clave SOL secundaria con certificado digital XML</span>
                                </div>
                            </div>
                        </div>
                    </section>
                )}
            </div>
        </Dashboard>
    );
}

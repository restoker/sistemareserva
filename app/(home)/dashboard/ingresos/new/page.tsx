import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import NewIngresoForm from "./_ui/NewIngresoForm";
import Link from "next/link";
import { ArrowLeftIcon, SparklesIcon } from "@heroicons/react/24/outline";

export default async function NewIngresoPage() {
    const tiposPago = await db.query.tipoPago.findMany();
    return (
        <Dashboard>
            <div className="w-full space-y-6 max-w-[1400px] mx-auto pb-12">
                {/* Header Navigation & Banner */}
                <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-zinc-950 via-zinc-900 to-emerald-950/30 border border-zinc-800/80 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10 space-y-4">
                        <Link
                            href="/dashboard/ingresos"
                            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-lime-400 transition-colors group"
                        >
                            <ArrowLeftIcon className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            <span>Volver a la lista de ingresos</span>
                        </Link>

                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div className="space-y-1 max-w-3xl">
                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-lime-500/10 text-lime-400 border border-lime-500/30 backdrop-blur-md">
                                    <SparklesIcon className="w-3.5 h-3.5" />
                                    <span>Nuevo Registro Contable</span>
                                </div>
                                <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight">
                                    Registrar Nuevo <span className="text-transparent bg-clip-text bg-linear-to-r from-lime-400 via-emerald-400 to-teal-300">Ingreso</span>
                                </h1>
                                <p className="text-xs md:text-sm text-zinc-400 max-w-2xl leading-relaxed">
                                    Ingresa los detalles del pago recibido para actualizar el estado financiero de la caja en tiempo real.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <NewIngresoForm tiposPago={tiposPago} />
            </div>
        </Dashboard>
    );
}
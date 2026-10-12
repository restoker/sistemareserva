import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TableClientes from "./_ui/TableClientes";
import { IdentificationIcon } from "@heroicons/react/24/outline";

export default async function ClientesPage() {
    const huespedes = await db.query.huesped.findMany({
        with: {
            tipoDocumento: {
                columns: {
                    nombre: true,
                    id: true,
                }
            },
            habitacion: {
                with: {
                    tipoHabitacion: true,
                }
            },
            estadias: true,
        },
        orderBy: (huesped, { desc }) => [desc(huesped.id)],
    });

    const empresa = await db.query.empresa.findFirst();
    const paises = await db.query.pais.findMany();

    return (
        <Dashboard>
            <div className="space-y-6">
                {/* Header Banner */}
                <header className="rounded-3xl bg-zinc-900/80 border border-zinc-800/80 p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-400 text-xs font-semibold mb-3">
                            <IdentificationIcon className="w-3.5 h-3.5" />
                            <span>Directorio de Clientes & Huéspedes</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight bg-linear-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-transparent">
                            Gestión de Clientes Registrados
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                            Consulte y gestione el historial de huéspedes, documentos de identidad y contactos.
                        </p>
                    </div>
                </header>

                <TableClientes
                    huespedes={huespedes as any}
                    empresa={empresa ?? null}
                    paises={paises ?? []}
                />
            </div>
        </Dashboard>
    );
}
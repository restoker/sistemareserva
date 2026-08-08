import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import PlacesDashboard from "./_ui/PlacesDashboard";
import Link from "next/link";

export default async function MarketPlacePage() {
    const lugares = await db.query.lugarVenta.findMany({
        where: (lugarVenta, { eq }) => eq(lugarVenta.activo, true),
    });
    //console.log(lugares);
    const caja = await db.query.caja.findFirst({
        where: (caja, { eq }) => eq(caja.estado, 'abierto')
    });
    // console.log(caja);
    if (!caja) {
        return (
            <Dashboard>
                <div className="min-h-[70vh] w-full flex flex-col items-center justify-center max-w-xl mx-auto text-center px-4">
                    <div className="relative bg-zinc-900/90 border border-zinc-800 p-8 md:p-10 rounded-3xl shadow-2xl backdrop-blur-xl flex flex-col items-center gap-4 w-full overflow-hidden">
                        <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
                        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                            <span className="text-3xl">🔒</span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-extrabold text-white">Caja Cerrada</h2>
                        <p className="text-sm text-zinc-400 max-w-md">
                            No hay ninguna caja abierta en este momento. Por favor, abre una caja para registrar ventas en los puntos de atención.
                        </p>
                        <Link
                            href="/dashboard/caja"
                            className="mt-2 bg-lime-500 hover:bg-lime-400 text-zinc-950 px-6 py-3 rounded-2xl font-black text-sm shadow-lg shadow-lime-500/20 transition-all hover:scale-105"
                        >
                            Abrir Caja de Turno
                        </Link>
                    </div>
                </div>
            </Dashboard>
        );
    }

    return (
        <Dashboard>
            <PlacesDashboard lugares={lugares} />
        </Dashboard>
    );
}
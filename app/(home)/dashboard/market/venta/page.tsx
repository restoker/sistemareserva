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
                <div className="h-screen w-screen flex flex-col mx-auto max-w-lg mt-32 text-center">
                    <p className="text-white text-xl">No hay caja abierta en este momento</p>
                    <p className="text-white text-md mt-3">Por favor, abre una caja para Iniciar</p>
                    <Link
                        href={'/dashboard/caja'}
                        className="text-zinc-950 bg-lime-400 py-2 px-4  mx-auto mt-5 rounded-lg cursor-pointer font-bold "
                    >
                        Abrir caja
                    </Link>
                </div>
            </Dashboard>
        )
    }
    return (
        <Dashboard>
            <PlacesDashboard lugares={lugares} />
        </Dashboard>
    )
}
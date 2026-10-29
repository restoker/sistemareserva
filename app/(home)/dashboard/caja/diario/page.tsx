import Dashboard from "../../_ui/Dashboard";
import CajaDiarioView from "./_ui/CajaDiarioView";
import { getCajaDiarioAction } from "@/server/actions/caja/get-caja-diario-action";

export const metadata = {
    title: "Reporte Diario de Caja | Sol del Oriente",
    description: "Resumen detallado de ingresos y egresos del día y gestión de ingresos activos.",
};

export default async function CajaDiarioPage() {
    // Current date formatted YYYY-MM-DD cleanly using standard ISO date
    const now = new Date();
    const todayStr = now.toLocaleDateString('en-CA');

    // Fetch initial data on the server
    const response = await getCajaDiarioAction({ fecha: todayStr });

    const initialData = response.data || {
        fecha: todayStr,
        ingresos: [],
        egresos: [],
        alquileres: [],
        ventas: [],
        recojos: [],
        cajaDia: null,
        ingresosActivos: [],
    };

    return (
        <Dashboard>
            <div className="w-full max-w-[1536px] mx-auto px-2 sm:px-4 py-4 sm:py-6">
                <CajaDiarioView initialData={initialData} />
            </div>
        </Dashboard>
    );
}
import Dashboard from "../../_ui/Dashboard";
import CajaDiarioView from "./_ui/CajaDiarioView";
import { getCajaDiarioAction } from "@/server/actions/caja/get-caja-diario-action";

export const metadata = {
    title: "Reporte Diario de Caja | Sol del Oriente",
    description: "Resumen detallado de ingresos y egresos del día y gestión de ingresos activos.",
};

export default async function CajaDiarioPage() {
    // Current date formatted YYYY-MM-DD
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;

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
            <div className="w-full max-w-[1600px] mx-auto py-4">
                <CajaDiarioView initialData={initialData} />
            </div>
        </Dashboard>
    );
}
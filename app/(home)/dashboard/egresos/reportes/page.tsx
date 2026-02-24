import Dashboard from "../../_ui/Dashboard";
import FilterForDate from "./_ui/FilterForDate";

export default function ReportesEgresos() {
    return (
        <Dashboard>
            <div className="flex flex-col gap-2">
                <h1 className="text-2xl font-bold text-amber-400 text-center py-5">Reporte de Egresos</h1>
                <p className="text-center text-gray-400 pb-5">Seleccione un rango de fechas para obtener los egresos</p>
                <FilterForDate />
            </div>
        </Dashboard>
    );
}
import Dashboard from "../../_ui/Dashboard";
import FilterForDate from "./_ui/FilterForDate";

export default function ReporteCompra() {
    return (
        <Dashboard>
            <div className="w-full min-h-full py-4 px-2 sm:px-4 md:px-6">
                <FilterForDate />
            </div>
        </Dashboard>
    );
}
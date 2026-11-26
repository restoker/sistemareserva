import Dashboard from "../../_ui/Dashboard";
import FilterForDate from "./_ui/FilterForDate";

export default function ReporteCompra() {
    return (
        <Dashboard theme="light">
            <div className="light-form w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden font-sans">
                <FilterForDate />
            </div>
        </Dashboard>
    );
}

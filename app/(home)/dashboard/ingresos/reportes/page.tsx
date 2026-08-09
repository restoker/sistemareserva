import Dashboard from "../../_ui/Dashboard";
import FilterForDate from "./_ui/FilterForDate";

export default function ReportePorFecha() {
    return (
        <Dashboard>
            <div className="w-full space-y-6 max-w-[1600px] mx-auto pb-12">
                <FilterForDate />
            </div>
        </Dashboard>
    );
}
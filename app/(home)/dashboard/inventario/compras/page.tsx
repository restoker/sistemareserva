import Dashboard from "../../_ui/Dashboard";
import TablaComprasCredito from "./_ui/TablaComprasCredito";

export default function ComprasPage() {
    return (
        <Dashboard>
            <div className="py-10">
                <TablaComprasCredito />
            </div>
        </Dashboard>
    )
}
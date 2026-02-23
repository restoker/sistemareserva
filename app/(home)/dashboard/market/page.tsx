import Dashboard from "../_ui/Dashboard";
import TablaListaDeVentas from "./_ui/TablaListaDeVentas";

export default function MarketPage() {
    return (
        <Dashboard>
            <h1 className="text-white">Market</h1>
            <TablaListaDeVentas />

        </Dashboard>
    )
}
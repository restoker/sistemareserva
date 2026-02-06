import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import PlacesDashboard from "./_ui/PlacesDashboard";

export default async function MarketPlacePage() {
    const lugares = await db.query.lugarVenta.findMany({
        where: (lugarVenta, { eq }) => eq(lugarVenta.activo, true),
    });
    //console.log(lugares);
    return (
        <Dashboard>
            <PlacesDashboard lugares={lugares} />
        </Dashboard>
    )
}
import { useParams } from "next/navigation";
import Dashboard from "../../../_ui/Dashboard";

export default function MarketId() {
    const { id } = useParams();
    return (
        <Dashboard>
            <h1 className="text-white">Market</h1>
            {/* <TableMarket /> */}

        </Dashboard>
    )
}
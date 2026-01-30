import Dashboard from "@/app/(home)/dashboard/_ui/Dashboard";
import TablePreorder from "./_ui/TablePreorder";

export default function CheckoutPage() {
    return (
        <Dashboard>
            {/* <h1 className="text-white">Pre-cuenta</h1> */}
            <TablePreorder />
        </Dashboard>
    )
}
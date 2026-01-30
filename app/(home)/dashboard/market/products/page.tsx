import Dashboard from "../../_ui/Dashboard";
import TableProducts from "./_ui/TableProducts";

export default function ListaProductosPage() {
    return (
        <Dashboard>
            <h1 className="text-white">Lista de productos</h1>
            {/* <TableMarket /> */}
            <TableProducts />
        </Dashboard>
    )
}
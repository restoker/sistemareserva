import db from "@/server";
import Dashboard from "../_ui/Dashboard";
// import Tabla from "../habitacion/_ui/Tabla";
import TableClientes from "./_ui/TableClientes";

export default async function ClientesPage() {

    const huespedes = await db.query.huesped.findMany({
        with: {
            tipoDocumento: {
                columns: {
                    nombre: true,
                    id: true,
                }
            }
        }
    });
    // const clientesReservantes = await db.query.clienteReservante.findMany();
    // console.log(huespedes);
    return (
        <Dashboard>
            <h1 className="text-lime-400 text-2xl font-bold py-5">Clientes</h1>
            <TableClientes
                huespedes={huespedes}
            />
        </Dashboard>
    )
}
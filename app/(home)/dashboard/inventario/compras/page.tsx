import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TablaComprasCredito from "./_ui/TablaComprasCredito";

export default async function ComprasPage() {
    const compras = await db.query.compras.findMany({
        where: (compras, { eq }) => eq(compras.isACredito, true),
        with: {
            proveedor: {
                columns: {
                    nombre: true,
                }
            },
            usuario: {
                columns: {
                    name: true,
                    lastname: true,
                    username: true,
                }
            },
            caja: {
                columns: {
                    userId: true,
                }
            },
        },
    });

    const tiposDePago = await db.query.tipoPago.findMany();
    // console.log(compras);
    return (
        <Dashboard>
            <div className="py-10">
                <TablaComprasCredito compras={compras} tiposDePago={tiposDePago} />
            </div>
        </Dashboard>
    )
}
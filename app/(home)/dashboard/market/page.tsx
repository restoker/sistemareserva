import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaListaDeVentas from "./_ui/TablaListaDeVentas";

export default async function MarketPage() {

    const ventas = await db.query.venta.findMany({
        with: {
            productoVenta: {
                columns: {
                    cantidad: true,
                    precio: true,
                }
            },
            comprobantePago: {
                columns: {
                    monto: true,
                },
                with: {
                    tipoComprobantePago: {
                        columns: {
                            serie: true,
                            nombre: true,
                        }
                    }
                }
            },
            tipoDePago: {
                columns: {
                    nombre: true,
                }
            },
            user: {
                columns: {
                    name: true,
                }
            }
        }
    });
    // console.log(ventas);
    return (
        <Dashboard>
            <h1 className="text-white">Market</h1>
            <TablaListaDeVentas ventas={ventas} />
        </Dashboard>
    )
}
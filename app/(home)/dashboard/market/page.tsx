import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaListaDeVentas from "./_ui/TablaListaDeVentas";

export default async function MarketPage() {
    const ventas = await db.query.venta.findMany({
        orderBy: (venta, { desc }) => [desc(venta.createdAt)],
        with: {
            lugarVenta: {
                columns: {
                    nombre: true,
                },
            },
            productoVenta: {
                columns: {
                    cantidad: true,
                    precio: true,
                },
                with: {
                    producto: {
                        columns: {
                            nombre: true,
                        },
                    },
                },
            },
            adicional: {
                columns: {
                    cantidad: true,
                    precio: true,
                },
                with: {
                    producto: {
                        columns: {
                            nombre: true,
                        },
                    },
                },
            },
            comprobantePago: {
                columns: {
                    monto: true,
                    numero: true,
                },
                with: {
                    tipoComprobantePago: {
                        columns: {
                            serie: true,
                            nombre: true,
                        },
                    },
                },
            },
            tipoDePago: {
                columns: {
                    nombre: true,
                    id: true,
                },
            },
            user: {
                columns: {
                    name: true,
                },
            },
        },
    });

    return (
        <Dashboard theme="light">
            <main className="light-form overflow-x-hidden w-full max-w-full min-h-screen p-4 sm:p-6 lg:p-8 space-y-6">
                <TablaListaDeVentas ventas={ventas} />
            </main>
        </Dashboard>
    );
}

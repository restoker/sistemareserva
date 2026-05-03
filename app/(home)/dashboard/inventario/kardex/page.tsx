import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import TablaResumen from "./_ui/TablaResumen";

export default async function KardexPage() {
    const productos = await db.query.producto.findMany({
        with: {
            productoVenta: true,
            kardex: true,
        }
    });
    // const ventas = await db.query.venta.findMany({
    //     with: {
    //         adicional: true,
    //         tipoDePago: {
    //             columns: {
    //                 nombre: true,
    //                 id: true,
    //             }
    //         },
    //         comprobantePago: {
    //             columns: {
    //                 monto: true,
    //             },
    //             with: {
    //                 tipoComprobantePago: {
    //                     columns: {
    //                         nombre: true,
    //                         serie: true,
    //                     }
    //                 }
    //             }
    //         },
    //         productoVenta: {
    //             columns: {
    //                 precio: true,
    //                 cantidad: true,
    //                 productoId: true,
    //             }
    //         },
    //         user: {
    //             columns: {
    //                 name: true,
    //             }
    //         },
    //     }
    // });

    // const compras = await db.query.compras.findMany({
    //     with: {
    //         caja: {
    //             columns: {
    //                 userId: true,
    //             }
    //         },
    //         usuario: {
    //             columns: {
    //                 name: true,
    //                 username: true,
    //                 lastname: true,
    //             }
    //         },
    //         proveedor: true,
    //     }
    // });

    return (
        <Dashboard>
            <div className="py-10">
                <TablaResumen
                    productos={productos}
                // ventas={ventas}
                // compras={compras}
                />
            </div>
        </Dashboard>
    )
}
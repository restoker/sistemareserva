import db from "@/server";
import { notFound } from "next/navigation";
import TablaRessumenVenta from "./_ui/TablaRessumenVenta";
import Dashboard from "../../_ui/Dashboard";

export default async function RecivoPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    if (isNaN(Number(id))) {
        notFound();
    }

    const recivo = await db.query.venta.findFirst({
        where: (venta, { eq }) => eq(venta.id, Number(id)),
        with: {
            comprobantePago: {
                columns: {
                    numero: true,
                    monto: true,
                    tipoComprobantePagoId: true,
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
            lugarVenta: {
                columns: {
                    nombre: true,
                }
            },
            adicional: {
                columns: {
                    cantidad: true,
                    precio: true,
                    productoId: true,
                },
                with: {
                    producto: {
                        columns: {
                            nombre: true,
                        }
                    }
                }
            },
            productoVenta: {
                columns: {
                    cantidad: true,
                    precio: true,
                    productoId: true,
                },
                with: {
                    producto: {
                        columns: {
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
                    username: true,
                }
            }
        }
    });

    const empresa = await db.query.empresa.findFirst();

    if (!recivo || !empresa) {
        notFound();
    }
    // console.log(recivo);
    // console.log(empresa);
    return (
        <Dashboard>
            {/* <h1>Recivo</h1> */}
            <TablaRessumenVenta recivo={recivo} empresa={empresa} />
        </Dashboard>
    )
}
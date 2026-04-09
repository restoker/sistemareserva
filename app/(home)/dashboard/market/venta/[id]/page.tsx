import { getProductosPorPage } from "@/server/actions/productos/get-productos-por-page";
import Dashboard from "../../../_ui/Dashboard";
import Store from "./_ui/Store";
import { redirect } from "next/navigation";
import db from "@/server";
// import db from "@/server";

export default async function LugarVentaPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string }> }) {
    const { id } = await params;
    const { page } = await searchParams;
    const ITEMS_PER_PAGE = 12;
    const pageValue = page ? parseInt(page) : 1;
    // const currentPage = Number(page) || 1;
    // const productos = await db.query.producto.findMany({
    //     where: (producto, { eq }) => eq(producto.lugarVentaId, id)
    // });
    // Example usage to get the second page with 10 items per page
    const { productos, totalProductos, currentPage, pagination } = await getProductosPorPage(pageValue, ITEMS_PER_PAGE, id);
    if (productos.length === 0 && Number(page) > 1) {
        redirect(`/dashboard/market/products`);
    }

    const tiposDePago = await db.query.tipoPago.findMany();

    const habitacionesOcupadas = await db.query.habitacion.findMany({
        where: (habitacion, { eq }) => eq(habitacion.estado, 'ocupado'),
        with: {
            amenitiesHabitacion: true,
            tipoHabitacion: true,
            estadias: {
                columns: {
                    fechaEntrada: true,
                    fechaSalida: true,
                }
            }
        }
    });

    const tiposComprobantes = await db.query.tipoComprobantePago.findMany();

    const tiposDocumentos = await db.query.tipoDocumento.findMany();

    return (
        <Dashboard>
            {/* <main>
                <ProductosTable />
            </main> */}
            <Store
                tiposDePago={tiposDePago}
                productos={productos}
                totalPages={totalProductos}
                pagination={pagination}
                habitacionesOcuapdas={habitacionesOcupadas}
                lugarId={id}
                tiposComprobantes={tiposComprobantes}
                tiposDocumentos={tiposDocumentos}
            />
        </Dashboard>
    )
}
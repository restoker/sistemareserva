import { getProductosPorPage } from "@/server/actions/productos/get-productos-por-page";
import Dashboard from "../../../_ui/Dashboard";
import Store from "./_ui/Store";
import { redirect } from "next/navigation";
import db from "@/server";

export default async function LugarVentaPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ page?: string }>;
}) {
    const { id } = await params;
    const { page } = await searchParams;
    const ITEMS_PER_PAGE = 12;
    const pageValue = page ? parseInt(page, 10) : 1;

    const [
        { productos, totalProductos, currentPage, pagination },
        lugarActual,
        tiposDePago,
        habitacionesOcupadas,
        tiposComprobantes,
        tiposDocumentos,
    ] = await Promise.all([
        getProductosPorPage(pageValue, ITEMS_PER_PAGE, id),
        db.query.lugarVenta.findFirst({
            where: (lugar, { eq }) => eq(lugar.id, id),
        }),
        db.query.tipoPago.findMany(),
        db.query.habitacion.findMany({
            where: (habitacion, { eq }) => eq(habitacion.estado, "ocupado"),
            with: {
                amenitiesHabitacion: true,
                tipoHabitacion: true,
                estadias: {
                    columns: {
                        fechaEntrada: true,
                        fechaSalida: true,
                    },
                },
            },
        }),
        db.query.tipoComprobantePago.findMany(),
        db.query.tipoDocumento.findMany(),
    ]);

    if (productos.length === 0 && Number(page) > 1) {
        redirect(`/dashboard/market/venta/${id}`);
    }

    habitacionesOcupadas.sort((a, b) => a.numero - b.numero);

    return (
        <Dashboard theme="light">
            <Store
                tiposDePago={tiposDePago}
                productos={productos}
                totalPages={totalProductos}
                pagination={pagination}
                currentPage={currentPage}
                habitacionesOcuapdas={habitacionesOcupadas}
                lugarId={id}
                lugarNombre={lugarActual?.nombre ?? "Terminal de Venta"}
                tiposComprobantes={tiposComprobantes}
                tiposDocumentos={tiposDocumentos}
            />
        </Dashboard>
    );
}

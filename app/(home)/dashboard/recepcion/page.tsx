import { BreadcrumbItem, Breadcrumbs } from "@heroui/breadcrumbs";
import Dashboard from "../_ui/Dashboard";
import ResepcionLayout from "./_ui/ResepcionLayout";
import Rooms from "./_ui/Rooms";
import db from "@/server";

export default async function RecepcionPage() {
    const habitaciones = await db.query.habitacion.findMany({
        with: {
            tipoHabitacion: {
                columns: {
                    imagen: true,
                    nombre: true,
                }
            },
            amenitiesHabitacion: {
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                }
            },
        }
    });

    // sort by numero
    habitaciones.sort((a, b) => a.numero - b.numero);
    // get reservas with day of entrada is now
    const reservas = await db.query.reserva.findMany({
        with: {
            habitacion: true,
        },
        // where: (reserva, { eq }) => eq(reserva.fechaEntrada, new Date()),
        // where: (reserva, { eq }) => eq(reserva.fechaEntrada, new Date().toISOString().split('T')[0]),
    });
    const reservasDelDia = reservas.filter((reserva) => reserva.fechaEntrada.toDateString() === new Date().toDateString());
    const numeroHabitacionesReservadasHoy = reservasDelDia.map((reserva) => reserva.habitacion.numero);//el numero de las habitaciones q se reservaron hoy
    const reservasId = reservasDelDia.map((reserva) => reserva.id);//el numero de las habitaciones q se reservaron hoy
    // console.log(habitacionesOcupadas);
    const reservasIdWithRoom = reservasDelDia.map((reserva) => ({
        room: reserva.habitacion.numero,
        id: reserva.id
    }));//el numero de las habitaciones q se reservaron hoy

    const productos = await db.query.producto.findMany({
        where: (producto, { eq }) => eq(producto.activo, true),
    });

    const tiposDePago = await db.query.tipoPago.findMany();
    const comprobantesPago = await db.query.tipoComprobantePago.findMany();
    return (
        <Dashboard>
            <div className="h-full w-full">
                <nav className="">
                    <Breadcrumbs>
                        <BreadcrumbItem>Home</BreadcrumbItem>
                        <BreadcrumbItem>rooms Category</BreadcrumbItem>
                        <BreadcrumbItem>Training Shoes</BreadcrumbItem>
                    </Breadcrumbs>
                </nav>
                <div className="flex gap-x-6">
                    <ResepcionLayout>
                        {/* <ProductsGrid className="grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" /> */}
                        <Rooms
                            productos={productos}
                            rooms={habitaciones}
                            reservadasHoy={numeroHabitacionesReservadasHoy}
                            reservasIdWithRoom={reservasIdWithRoom}
                            tiposDePago={tiposDePago}
                            comprobantesPago={comprobantesPago}
                        />
                    </ResepcionLayout>
                </div>
            </div>
        </Dashboard>
    )
}
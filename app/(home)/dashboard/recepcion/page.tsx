import { BreadcrumbItem, Breadcrumbs } from "@heroui/breadcrumbs";
import Dashboard from "../_ui/Dashboard";
import ResepcionLayout from "./_ui/ResepcionLayout";
import Rooms from "./_ui/Rooms";
import db from "@/server";
import Link from "next/link";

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
                with: {
                    amenities: {
                        columns: {
                            nombre: true,
                            imagen: true,
                        }
                    }
                },
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                }
            },
            estadias: {
                where: (estadia, { eq }) => eq(estadia.checkOut, false),
            }
        }
    });

    // sort by numero
    habitaciones.sort((a, b) => a.numero - b.numero);
    // get reservas with day of entrada is now
    const reservas = await db.query.reserva.findMany({
        where: (reserva, { eq, or }) => or(eq(reserva.estado, 'confirmado'), eq(reserva.estado, 'confirmado-recojo'), eq(reserva.estado, 'no-confirmado')),
        with: {
            habitacion: true,
        },
        // where: (reserva, { eq }) => eq(reserva.fechaEntrada, new Date()),
        // where: (reserva, { eq }) => eq(reserva.fechaEntrada, new Date().toISOString().split('T')[0]),
    });
    const reservasDelDia = reservas.filter((reserva) => reserva.fechaEntrada.toDateString() === new Date().toDateString());
    const numeroHabitacionesReservadasHoy = reservasDelDia.map((reserva) => reserva.habitacion.numero);//el numero de las habitaciones q se reservaron hoy
    // const reservasId = reservasDelDia.map((reserva) => reserva.id);//el numero de las habitaciones q se reservaron hoy
    // console.log(habitacionesOcupadas);
    const reservasIdWithRoom = reservasDelDia.map((reserva) => ({
        room: reserva.habitacion.numero,
        id: reserva.id
    }));//el numero de las habitaciones q se reservaron hoy

    const productos = await db.query.producto.findMany({
        where: (producto, { eq }) => eq(producto.activo, true),
        with: {
            productoVenta: true,
            kardex: true,
        }
    });

    const tiposDePago = await db.query.tipoPago.findMany();
    const comprobantesPago = await db.query.tipoComprobantePago.findMany();
    const caja = await db.query.caja.findFirst({
        where: (caja, { eq }) => eq(caja.estado, 'abierto')
    });
    // console.log(caja);
    if (!caja) {
        return (
            <Dashboard>
                <div className="h-screen w-screen flex flex-col mx-auto max-w-lg mt-32 text-center">
                    <p className="text-white text-3xl">No hay ninguna caja abierta en este momento 🥲</p>
                    <p className="text-white text-lg mt-3">Por favor, abre una caja para Iniciar</p>
                    <Link
                        href={'/dashboard/caja'}
                        className="text-zinc-950 bg-lime-400 py-2 px-4  mx-auto mt-5 rounded-lg cursor-pointer font-bold "
                    >
                        Abrir caja
                    </Link>
                </div>
            </Dashboard>
        )
    }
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
                    <ResepcionLayout rooms={habitaciones}>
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
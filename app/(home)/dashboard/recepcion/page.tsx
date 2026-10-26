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
                where: (estadia, { eq, and }) => eq(estadia.checkOut, false),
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
                <div className="min-h-[70vh] w-full flex flex-col items-center justify-center max-w-xl mx-auto text-center px-4">
                    <div className="relative bg-zinc-900/90 border border-zinc-800 p-8 md:p-10 rounded-3xl shadow-2xl backdrop-blur-xl flex flex-col items-center gap-4 w-full overflow-hidden">
                        <div className="absolute -top-16 -right-16 w-48 h-48 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
                        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                            <span className="text-3xl">🔒</span>
                        </div>
                        <h2 className="text-2xl md:text-3xl font-extrabold text-white">Caja de Turno Cerrada</h2>
                        <p className="text-sm text-zinc-400 max-w-md">
                            No hay ninguna caja abierta en este momento. Por favor, abre una caja para habilitar el control de recepción y hospedaje.
                        </p>
                        <Link
                            href="/dashboard/caja"
                            className="mt-2 bg-lime-500 hover:bg-lime-400 text-zinc-950 px-6 py-3 rounded-2xl font-black text-sm shadow-lg shadow-lime-500/20 transition-all hover:scale-105"
                        >
                            Abrir Caja de Turno
                        </Link>
                    </div>
                </div>
            </Dashboard>
        );
    }

    return (
        <Dashboard>
            <div className="h-full w-full max-w-7xl mx-auto pb-12">
                <ResepcionLayout rooms={habitaciones}>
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
        </Dashboard>
    );
}
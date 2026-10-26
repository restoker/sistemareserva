import Dashboard from "../_ui/Dashboard";
import ResepcionLayout from "./_ui/ResepcionLayout";
import Rooms from "./_ui/Rooms";
import db from "@/server";
import Link from "next/link";
import { LockClosedIcon } from "@heroicons/react/24/outline";

export default async function RecepcionPage() {
    const habitaciones = await db.query.habitacion.findMany({
        with: {
            tipoHabitacion: {
                columns: {
                    imagen: true,
                    nombre: true,
                },
            },
            amenitiesHabitacion: {
                with: {
                    amenities: {
                        columns: {
                            nombre: true,
                            imagen: true,
                        },
                    },
                },
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                },
            },
            estadias: {
                where: (estadia, { eq }) => eq(estadia.checkOut, false),
                with: {
                    huespedes: {
                        columns: {
                            nombreCompleto: true,
                        },
                    },
                },
            },
        },
    });

    // Ordenar habitaciones por número ascendente
    habitaciones.sort((a, b) => a.numero - b.numero);

    // Obtener reservas activas
    const reservas = await db.query.reserva.findMany({
        where: (reserva, { eq, or }) =>
            or(
                eq(reserva.estado, 'confirmado'),
                eq(reserva.estado, 'confirmado-recojo'),
                eq(reserva.estado, 'no-confirmado')
            ),
        with: {
            habitacion: true,
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                },
            },
        },
    });

    // Filtrar reservas que ingresan hoy
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const reservasDelDia = reservas.filter((reserva) => {
        const fecha = new Date(reserva.fechaEntrada);
        return fecha >= startOfToday && fecha <= endOfToday;
    });

    const numeroHabitacionesReservadasHoy = reservasDelDia
        .filter((r) => Boolean(r.habitacion?.numero))
        .map((reserva) => reserva.habitacion.numero);

    const reservasIdWithRoom = reservasDelDia
        .filter((r) => Boolean(r.habitacion?.numero))
        .map((reserva) => ({
            room: reserva.habitacion.numero,
            id: reserva.id,
        }));

    const reservasMapByRoomId: Record<string, (typeof reservasDelDia)[0]> = {};
    for (const r of reservasDelDia) {
        if (r.habitacionId) {
            reservasMapByRoomId[r.habitacionId] = r;
        }
    }

    const productos = await db.query.producto.findMany({
        where: (producto, { eq }) => eq(producto.activo, true),
        with: {
            productoVenta: true,
            kardex: true,
        },
    });

    const tiposDePago = await db.query.tipoPago.findMany();
    const comprobantesPago = await db.query.tipoComprobantePago.findMany();

    const caja = await db.query.caja.findFirst({
        where: (caja, { eq }) => eq(caja.estado, 'abierto'),
    });

    // Si la caja está cerrada, mostrar aviso operacional sobrio sin distracción
    if (!caja) {
        return (
            <div className="flex h-full w-full min-w-0 max-w-full overflow-x-hidden">
                <Dashboard>
                    <div className="min-h-[70vh] w-full flex flex-col items-center justify-center max-w-xl mx-auto px-4 py-12">
                        <div className="bg-stone-900 border border-stone-800 p-8 sm:p-10 rounded-2xl flex flex-col items-center text-center gap-4 w-full shadow-sm">
                            <div className="w-12 h-12 rounded-xl bg-stone-800 border border-stone-700/80 text-amber-400 flex items-center justify-center shrink-0">
                                <LockClosedIcon className="w-6 h-6 text-amber-400" />
                            </div>
                            <div className="space-y-1.5">
                                <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-stone-100">
                                    Caja de Turno Cerrada
                                </h2>
                                <p className="text-xs sm:text-sm text-stone-400 max-w-md leading-relaxed">
                                    No hay ninguna caja abierta en este momento. Es necesario aperturar la caja del turno para registrar hospedajes, consumos adicionales y gestionar pagos en recepción.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                                <Link
                                    href="/dashboard/caja"
                                    className="bg-stone-100 hover:bg-white text-stone-950 px-5 py-2.5 rounded-lg font-semibold text-xs transition-colors"
                                >
                                    Abrir Caja de Turno
                                </Link>
                                <Link
                                    href="/dashboard"
                                    className="border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 px-4 py-2.5 rounded-lg font-medium text-xs transition-colors"
                                >
                                    Volver al Panel
                                </Link>
                            </div>
                        </div>
                    </div>
                </Dashboard>
            </div>
        );
    }

    return (
        <div className="flex h-full w-full min-w-0 max-w-full overflow-x-hidden">
            <Dashboard>
                <div className="w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                    <ResepcionLayout
                        rooms={habitaciones}
                        reservasHoyCount={reservasDelDia.length}
                    >
                        <Rooms
                            productos={productos}
                            rooms={habitaciones}
                            reservadasHoy={numeroHabitacionesReservadasHoy}
                            reservasIdWithRoom={reservasIdWithRoom}
                            reservasMapByRoomId={reservasMapByRoomId}
                            tiposDePago={tiposDePago}
                            comprobantesPago={comprobantesPago}
                        />
                    </ResepcionLayout>
                </div>
            </Dashboard>
        </div>
    );
}
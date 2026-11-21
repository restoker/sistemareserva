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
            <div className="flex h-full w-full min-w-0 max-w-full overflow-x-hidden bg-white">
                <Dashboard theme="light">
                    <div className="min-h-[70vh] w-full flex flex-col items-center justify-center max-w-lg mx-auto px-4 py-12">
                        <section className="bg-white border border-zinc-200 p-6 sm:p-8 rounded-lg w-full space-y-5">
                            <div className="flex items-start gap-3">
                                <LockClosedIcon className="size-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
                                <div className="space-y-1.5">
                                    <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
                                        Caja de turno cerrada
                                    </h1>
                                    <p className="text-sm text-zinc-600 leading-relaxed">
                                        No hay ninguna caja abierta en este momento. Abre la caja del turno para registrar hospedajes, consumos adicionales y gestionar pagos en recepción.
                                    </p>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center gap-2.5 pt-1">
                                <Link
                                    href="/dashboard/caja"
                                    className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 hover:bg-zinc-800 text-white px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                                >
                                    Abrir caja de turno
                                </Link>
                                <Link
                                    href="/dashboard"
                                    className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                                >
                                    Volver al panel
                                </Link>
                            </div>
                        </section>
                    </div>
                </Dashboard>
            </div>
        );
    }

    return (
        <div className="flex h-full w-full min-w-0 max-w-full overflow-x-hidden bg-white">
            <Dashboard theme="light">
                <div className="w-full min-w-0 max-w-full space-y-6 px-1 sm:px-2 pb-6 overflow-x-hidden">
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
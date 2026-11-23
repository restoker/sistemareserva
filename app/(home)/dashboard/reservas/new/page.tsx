import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormReservation from "../_ui/FormReservation";
import Link from "next/link";
import { LockClosedIcon, ArrowRightIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";
import { notFound } from "next/navigation";

export default async function NewReservation({
    searchParams,
}: {
    searchParams: Promise<{ room: string }>;
}) {
    const { room } = await searchParams;
    if (!room) {
        notFound();
    }

    const caja = await db.query.caja.findFirst({
        where: (caja, { eq }) => eq(caja.estado, 'abierto'),
    });

    const reservas = await db.query.reserva.findMany({
        where: (reserva, { eq }) => eq(reserva.habitacionId, room),
        with: {
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                },
            },
        },
    });

    const habitaciones = await db.query.habitacion.findMany({
        with: {
            tipoHabitacion: {
                columns: {
                    imagen: true,
                    nombre: true,
                },
            },
            amenitiesHabitacion: {
                columns: {
                    amenitiesId: true,
                    habitacionId: true,
                    id: true,
                },
            },
            estadias: true,
        },
    });

    const tiposDocumento = await db.query.tipoDocumento.findMany();
    const tiposPago = await db.query.tipoPago.findMany();
    const ocupacion = await db.query.estadia.findMany({
        where: (estadia, { eq, and }) =>
            and(eq(estadia.habitacionId, room), eq(estadia.checkOut, false)),
    });

    const tiposComprobantePago = await db.query.tipoComprobantePago.findMany();

    if (!caja) {
        return (
            <Dashboard theme="light">
                <div className="light-form min-h-[70dvh] w-full flex items-center justify-center p-4">
                    <section className="w-full max-w-md rounded-lg border border-zinc-200 bg-white p-6 sm:p-8">
                        <div className="flex items-center gap-2.5 text-amber-800 mb-4">
                            <LockClosedIcon className="size-5 shrink-0" aria-hidden="true" />
                            <span className="text-xs font-medium bg-amber-50 border border-amber-200 text-amber-900 px-2.5 py-0.5 rounded-md">
                                Turno de caja cerrado
                            </span>
                        </div>

                        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950">
                            Caja principal cerrada
                        </h1>

                        <p className="mt-2 text-sm text-zinc-600 leading-relaxed">
                            Para registrar nuevas reservaciones y procesar adelantos o comprobantes de pago, primero debe abrir un turno de caja activo.
                        </p>

                        <div className="mt-6 pt-5 border-t border-zinc-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
                            <Link
                                href="/dashboard/reservas"
                                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-4 text-sm font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                            >
                                <ArrowLeftIcon className="size-4 text-zinc-500" aria-hidden="true" />
                                <span>Volver a reservas</span>
                            </Link>

                            <Link
                                href="/dashboard/caja"
                                className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-zinc-900 hover:bg-zinc-800 px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                            >
                                <span>Abrir turno de caja</span>
                                <ArrowRightIcon className="size-4" aria-hidden="true" />
                            </Link>
                        </div>
                    </section>
                </div>
            </Dashboard>
        );
    }

    return (
        <Dashboard theme="light">
            <div className="light-form w-full max-w-7xl mx-auto pb-8">
                <FormReservation
                    reservas={reservas}
                    tiposDocumento={tiposDocumento}
                    tiposPago={tiposPago}
                    habitaciones={habitaciones}
                    ocupacion={ocupacion}
                    roomId={room}
                    tiposComprobantePago={tiposComprobantePago}
                />
            </div>
        </Dashboard>
    );
}
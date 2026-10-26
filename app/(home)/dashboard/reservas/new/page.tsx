import db from "@/server";
import Dashboard from "../../_ui/Dashboard";
import FormReservation from "../_ui/FormReservation";
import Link from "next/link";
import { LockClosedIcon, ArrowRightIcon, SparklesIcon } from "@heroicons/react/24/outline";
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
            <Dashboard>
                <div className="min-h-[70dvh] w-full flex items-center justify-center p-4">
                    {/* Double-Bezel Architecture for Closed Cashier Alert */}
                    <div className="w-full max-w-lg rounded-4xl bg-white/3 p-2 ring-1 ring-white/8 shadow-2xl backdrop-blur-xl">
                        <div className="rounded-3xl bg-zinc-900/95 p-8 text-center shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-400/10 border border-amber-400/20 text-amber-400 mb-6">
                                <LockClosedIcon className="h-7 w-7" />
                            </div>

                            <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-1 text-[10px] font-semibold tracking-[0.2em] uppercase text-amber-300 border border-amber-400/20 mb-3">
                                <SparklesIcon className="h-3 w-3" />
                                <span>Atención Requerida</span>
                            </div>

                            <h2 className="text-2xl font-black tracking-tight text-white mb-2">
                                Caja Principal Cerrada
                            </h2>

                            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed mb-8 max-w-sm mx-auto">
                                Para registrar nuevas reservaciones y procesar pagos o adelantos, es necesario iniciar un turno de caja activo.
                            </p>

                            {/* Nested Island CTA Button */}
                            <Link
                                href={'/dashboard/caja'}
                                className="group inline-flex items-center justify-between gap-4 rounded-full bg-lime-400 hover:bg-lime-300 px-6 py-3 text-xs sm:text-sm font-black tracking-wide uppercase text-zinc-950 shadow-lg shadow-lime-400/20 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98]"
                            >
                                <span>Aperturar Turno de Caja</span>
                                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-black/15 transition-transform duration-500 group-hover:scale-110 group-hover:translate-x-0.5">
                                    <ArrowRightIcon className="h-3.5 w-3.5 text-zinc-950" />
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </Dashboard>
        );
    }

    return (
        <Dashboard>
            <div className="w-full max-w-6xl mx-auto py-2">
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
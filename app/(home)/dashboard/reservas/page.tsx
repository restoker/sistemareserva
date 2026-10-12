import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaReservas from "./_ui/TablaReservas";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
    SparklesIcon,
    CalendarDaysIcon,
    ArrowTrendingUpIcon,
    ClockIcon,
    UserGroupIcon,
    CheckCircleIcon,
    ArrowPathIcon,
    ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import { TruckIcon } from "@/components/IconRecojo";

export default async function ReservasPage() {
    // 1. Obtener todas las habitaciones con sus tipos y estadías activas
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
            estadias: {
                where: (estadia, { eq }) => eq(estadia.checkOut, false),
            },
        },
    });

    // 2. Obtener todas las reservas activas (no canceladas ni ya tomadas)
    const reservas = await db.query.reserva.findMany({
        where: (reserva, { ne, and }) =>
            and(ne(reserva.estado, "cancelado"), ne(reserva.estado, "tomado")),
        with: {
            habitacion: {
                columns: {
                    numero: true,
                    nombre: true,
                },
            },
            clienteReservante: {
                columns: {
                    nombreCompleto: true,
                },
            },
            userReservante: {
                columns: {
                    name: true,
                },
            },
        },
    });

    // 3. Telemetría y Métricas en Tiempo Real (High-End Analytics)
    const totalHabitaciones = habitaciones.length;
    const habitacionesOcupadas = habitaciones.filter(
        (h) => (h.estadias?.length || 0) > 0
    ).length;
    const habitacionesDisponibles = Math.max(0, totalHabitaciones - habitacionesOcupadas);
    const tasaOcupacion =
        totalHabitaciones > 0
            ? Math.round((habitacionesOcupadas / totalHabitaciones) * 100)
            : 0;

    const hoyDate = new Date();
    const hoyStr = hoyDate.toDateString();

    const reservasHoy = reservas.filter(
        (r) => new Date(r.fechaEntrada).toDateString() === hoyStr
    );
    const recojosProgramados = reservas.filter(
        (r) => Boolean(r.horaRecojo && r.horaRecojo.toString() !== "")
    );
    const reingresosCount = reservas.filter((r) => Boolean(r.isReingreso)).length;

    const fechaActualFormateada = format(hoyDate, "EEEE, d 'de' MMMM • yyyy", {
        locale: es,
    });

    return (
        <div className="flex h-full w-full min-w-0 max-w-full overflow-x-hidden">
            <Dashboard>
                <div className="relative min-h-dvh w-full min-w-0 max-w-full space-y-8 px-2 py-4 md:px-6 md:py-8 select-none overflow-x-hidden">
                    {/* Ambient Luxury linear Orbs (Champagne Lime & Deep Emerald Aura) */}
                    <div className="pointer-events-none absolute -top-32 -left-24 h-[500px] w-[500px] rounded-full bg-lime-500/4 blur-[120px]" />
                    <div className="pointer-events-none absolute top-48 right-0 h-[450px] w-[450px] rounded-full bg-emerald-500/3 blur-[140px]" />

                    {/* HERO HEADER SECTION: LUXURY EDITORIAL ARCHITECTURE */}
                    <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
                        <div className="space-y-3">
                            {/* Eyebrow Pill Badge */}
                            <div className="inline-flex items-center gap-2 rounded-full bg-lime-500/10 border border-lime-500/25 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-lime-300 shadow-sm backdrop-blur-md">
                                <span className="h-1.5 w-1.5 rounded-full bg-lime-400 animate-pulse shadow-[0_0_8px_#a3e635]" />
                                <span>Hospitality Suite & Executive Overview</span>
                            </div>

                            {/* Headline */}
                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                                Calendario de{" "}
                                <span className="bg-linear-to-r from-stone-100 via-lime-100 to-lime-300/90 bg-clip-text text-transparent">
                                    Reservas & Estadías
                                </span>
                            </h1>

                            <p className="text-xs md:text-sm font-medium text-stone-400 capitalize tracking-wide flex items-center gap-2">
                                <ClockIcon className="h-4 w-4 text-lime-400/70" />
                                <span>{fechaActualFormateada}</span>
                                <span className="text-stone-600">•</span>
                                <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
                                    Telemetría en Vivo
                                </span>
                            </p>
                        </div>

                        {/* ACTION ISLAND & NESTED CTA BUTTONS */}
                        <div className="flex flex-wrap items-center gap-3">
                            <Link
                                href="/dashboard/recepcion"
                                className="group inline-flex items-center gap-2.5 rounded-full bg-white/3 hover:bg-white/[0.07] border border-white/10 hover:border-lime-400/30 px-5 py-3 text-xs md:text-sm font-bold text-stone-300 hover:text-white transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] shadow-sm backdrop-blur-xl"
                            >
                                <span>Recepción en Vivo</span>
                                <span className="text-stone-500 group-hover:text-lime-300 transition-colors duration-300">
                                    →
                                </span>
                            </Link>

                            {/* Nested CTA with Trailing Island Icon (Lime Signature) */}
                            <Link
                                href="/dashboard/reservas/programadas"
                                className="group inline-flex items-center gap-3 rounded-full bg-linear-to-r from-lime-400 via-lime-300 to-lime-500 px-6 py-3 text-xs md:text-sm font-black text-stone-950 shadow-[0_4px_20px_rgba(163,230,53,0.25)] hover:shadow-[0_8px_30px_rgba(163,230,53,0.4)] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.02] active:scale-[0.98]"
                            >
                                <span>Programadas</span>
                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-stone-950/15 text-stone-950 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1 group-hover:-translate-y-0.5">
                                    ↗
                                </span>
                            </Link>
                        </div>
                    </div>

                    {/* FLOATING LUXURY LEGEND & HELPER BAR (DOUBLE-BEZEL CAPSULE) */}
                    <div className="rounded-2xl bg-white/2 p-1 ring-1 ring-white/10 shadow-xl backdrop-blur-xl">
                        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-stone-950/90 px-4 py-3 border border-white/5 text-xs text-stone-300">
                            {/* Legend Chips */}
                            <div className="flex flex-wrap items-center gap-3 md:gap-6">
                                <span className="text-[10px] font-black uppercase tracking-widest text-stone-500">
                                    Estados:
                                </span>

                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#10b981]" />
                                    <span className="font-semibold text-stone-200">Confirmada</span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-blue-400 shadow-[0_0_8px_#3b82f6]" />
                                    <span className="font-semibold text-stone-200">Con Recojo</span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-purple-400 shadow-[0_0_8px_#8b5cf6]" />
                                    <span className="font-semibold text-stone-200">Huésped VIP / Reingreso</span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_#f59e0b]" />
                                    <span className="font-semibold text-stone-200">Por Confirmar</span>
                                </div>

                                <div className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-red-400 shadow-[0_0_8px_#ef4444]" />
                                    <span className="font-semibold text-stone-200">Estadía Activa</span>
                                </div>
                            </div>

                            {/* Interaction Helper */}
                            <div className="hidden lg:flex items-center gap-2 text-[11px] text-stone-400 font-medium bg-white/5 px-3 py-1 rounded-full border border-white/5">
                                <SparklesIcon className="h-3.5 w-3.5 text-lime-400" />
                                <span>Doble clic en el calendario para crear una reserva directa</span>
                            </div>
                        </div>
                    </div>

                    {/* MAIN GANTT TIMELINE STAGE (FULL-WIDTH DOUBLE-BEZEL FORTRESS) */}
                    <div className="w-full min-w-0 max-w-full rounded-4xl bg-linear-to-b from-white/4 to-white/1 p-1 sm:p-1.5 md:p-2 ring-1 ring-white/10 shadow-2xl backdrop-blur-2xl">
                        <div className="w-full min-w-0 max-w-full overflow-hidden rounded-[calc(2rem-0.375rem)] bg-stone-950/98 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)]">
                            {/* Gantt Header Bar */}
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6 py-4 border-b border-white/5">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-lime-400/10 border border-lime-400/20 text-lime-300">
                                        <CalendarDaysIcon className="h-4 w-4" />
                                    </div>
                                    <span className="text-xs md:text-sm font-black uppercase tracking-wider text-white">
                                        Línea de Tiempo Dinámica
                                    </span>
                                </div>

                                <div className="flex items-center gap-3">
                                    <span className="rounded-full bg-white/5 border border-white/10 px-3 py-1 text-[11px] font-bold text-stone-300">
                                        {habitaciones.length} Habitaciones Sincronizadas
                                    </span>
                                </div>
                            </div>

                            {/* Gantt Timeline View - 100% Width Canvas */}
                            {/* <div className="w-full min-w-0 max-w-full overflow-hidden"> */}
                            <TablaReservas rooms={habitaciones} reservas={reservas} />
                            {/* </div> */}
                        </div>
                    </div>

                    {/* ASYMMETRICAL BENTO GRID (DOUBLE-BEZEL ARCHITECTURE) */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {/* Bento Card 1: Tasa de Ocupación (Hero KPI) */}
                        <div className="group relative rounded-4xl bg-linear-to-b from-white/6 to-white/1 p-1.5 ring-1 ring-white/10 shadow-2xl backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-lime-400/30">
                            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[calc(2rem-0.375rem)] bg-linear-to-b from-stone-950/95 via-zinc-950/95 to-black p-6 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                                <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-lime-500/10 blur-2xl" />

                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                        Tasa de Ocupación
                                    </span>
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-400/10 border border-lime-400/20 text-lime-300">
                                        <ArrowTrendingUpIcon className="h-4 w-4" />
                                    </div>
                                </div>

                                <div className="my-3 flex items-baseline gap-2">
                                    <span className="text-3xl md:text-4xl font-black text-white tracking-tight">
                                        {tasaOcupacion}%
                                    </span>
                                    <span className="text-xs font-semibold text-stone-400">
                                        tiempo real
                                    </span>
                                </div>

                                <div className="space-y-2">
                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-900 border border-white/5">
                                        <div
                                            className="h-full rounded-full bg-linear-to-r from-lime-400 via-lime-300 to-emerald-400 transition-all duration-1000 ease-out shadow-[0_0_10px_#84cc16]"
                                            style={{ width: `${Math.min(100, Math.max(5, tasaOcupacion))}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[10px] font-bold text-stone-400">
                                        <span>{habitacionesOcupadas} Ocupadas</span>
                                        <span>{totalHabitaciones} Totales</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Bento Card 2: Habitaciones Disponibles */}
                        <div className="group relative rounded-4xl bg-linear-to-b from-white/6 to-white/1 p-1.5 ring-1 ring-white/10 shadow-2xl backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-emerald-400/30">
                            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[calc(2rem-0.375rem)] bg-linear-to-b from-stone-950/95 via-zinc-950/95 to-black p-6 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                                <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl" />

                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                        Disponibilidad
                                    </span>
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400/10 border border-emerald-400/20 text-emerald-400">
                                        <CheckCircleIcon className="h-4 w-4" />
                                    </div>
                                </div>

                                <div className="my-3 flex items-baseline gap-2">
                                    <span className="text-3xl md:text-4xl font-black text-emerald-400 tracking-tight">
                                        {habitacionesDisponibles}
                                    </span>
                                    <span className="text-xs font-semibold text-stone-400">
                                        libres para asignación
                                    </span>
                                </div>

                                <div className="flex items-center gap-2 pt-2 border-t border-white/5 text-[11px] font-semibold text-stone-300">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                                    <span>Listas para Check-In directo</span>
                                </div>
                            </div>
                        </div>

                        {/* Bento Card 3: Check-Ins & Llegadas Hoy */}
                        <div className="group relative rounded-4xl bg-linear-to-b from-white/6 to-white/1 p-1.5 ring-1 ring-white/10 shadow-2xl backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-sky-400/30">
                            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[calc(2rem-0.375rem)] bg-linear-to-b from-stone-950/95 via-zinc-950/95 to-black p-6 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                                <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-sky-500/10 blur-2xl" />

                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                        Llegadas de Hoy
                                    </span>
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-400/10 border border-sky-400/20 text-sky-400">
                                        <CalendarDaysIcon className="h-4 w-4" />
                                    </div>
                                </div>

                                <div className="my-3 flex items-baseline gap-2">
                                    <span className="text-3xl md:text-4xl font-black text-sky-400 tracking-tight">
                                        {reservasHoy.length}
                                    </span>
                                    <span className="text-xs font-semibold text-stone-400">
                                        check-ins programados
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] font-semibold text-stone-400">
                                    <span>Total reservas activas:</span>
                                    <span className="text-stone-200 font-bold">{reservas.length}</span>
                                </div>
                            </div>
                        </div>

                        {/* Bento Card 4: Servicios VIP & Traslados */}
                        <div className="group relative rounded-4xl bg-linear-to-b from-white/6 to-white/1 p-1.5 ring-1 ring-white/10 shadow-2xl backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-purple-400/30">
                            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[calc(2rem-0.375rem)] bg-linear-to-b from-stone-950/95 via-zinc-950/95 to-black p-6 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                                <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-purple-500/10 blur-2xl" />

                                <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                        Servicios & Traslados
                                    </span>
                                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-400/10 border border-purple-400/20 text-purple-400">
                                        <TruckIcon size={18} />
                                    </div>
                                </div>

                                <div className="my-3 flex items-baseline gap-2">
                                    <span className="text-3xl md:text-4xl font-black text-purple-400 tracking-tight">
                                        {recojosProgramados.length}
                                    </span>
                                    <span className="text-xs font-semibold text-stone-400">
                                        traslados activos
                                    </span>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] font-semibold text-stone-400">
                                    <span>Huéspedes VIP / Reingreso:</span>
                                    <span className="text-purple-300 font-bold">{reingresosCount}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </Dashboard>
        </div>
    );
}
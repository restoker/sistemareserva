import db from "@/server";
import Dashboard from "../_ui/Dashboard";
import TablaReservas from "./_ui/TablaReservas";
import Link from "next/link";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import {
    CalendarDaysIcon,
    ClockIcon,
    PlusIcon,
} from "@heroicons/react/24/outline";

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

    // 3. Telemetría y Métricas Operativas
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
                <div className="w-full min-w-0 max-w-full space-y-6 px-3 py-4 sm:px-6 sm:py-6 overflow-x-hidden">
                    {/* Header: Título principal y acciones de navegación */}
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                                Calendario de Reservas
                            </h1>
                            <p className="mt-1 text-xs sm:text-sm text-stone-400 capitalize">
                                {fechaActualFormateada}
                                <span className="mx-2 text-stone-600">•</span>
                                <span className="tabular-nums">
                                    {habitacionesOcupadas} de {totalHabitaciones} habitaciones ocupadas ({tasaOcupacion}%)
                                </span>
                            </p>
                        </div>

                        {/* Acciones */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            <Link
                                href="/dashboard/recepcion"
                                className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-stone-900 hover:bg-stone-800 px-3 py-2 text-xs sm:text-sm font-medium text-stone-200 transition-colors"
                            >
                                <ClockIcon className="h-4 w-4 text-stone-400" />
                                <span>Recepción</span>
                            </Link>

                            <Link
                                href="/dashboard/reservas/programadas"
                                className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-stone-900 hover:bg-stone-800 px-3 py-2 text-xs sm:text-sm font-medium text-stone-200 transition-colors"
                            >
                                <CalendarDaysIcon className="h-4 w-4 text-stone-400" />
                                <span>Programadas</span>
                            </Link>

                            {/* <Link
                                href="/dashboard/reservas/new"
                                className="inline-flex items-center gap-1.5 rounded-md bg-stone-100 hover:bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-stone-950 transition-colors"
                            >
                                <PlusIcon className="h-4 w-4 text-stone-950" />
                                <span>Nueva Reserva</span>
                            </Link> */}
                        </div>
                    </div>

                    {/* Fila de Métricas Operativas Clave */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-lg overflow-hidden border border-white/10">
                        {/* Métrica 1: Tasa de Ocupación */}
                        <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                            <span className="text-xs font-medium text-stone-400">Ocupación actual</span>
                            <div className="mt-2 flex items-baseline gap-2">
                                <span className="text-2xl sm:text-3xl font-semibold text-white tracking-tight tabular-nums">
                                    {tasaOcupacion}%
                                </span>
                            </div>
                            <div className="mt-3 space-y-1.5">
                                <div className="h-1.5 w-full rounded-full bg-stone-800 overflow-hidden">
                                    <div
                                        className="h-full rounded-full bg-stone-200 transition-transform duration-500 ease-out"
                                        style={{ width: `${Math.min(100, Math.max(0, tasaOcupacion))}%` }}
                                    />
                                </div>
                                <p className="text-xs text-stone-400 tabular-nums">
                                    {habitacionesOcupadas} de {totalHabitaciones} ocupadas
                                </p>
                            </div>
                        </div>

                        {/* Métrica 2: Habitaciones Disponibles */}
                        <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                            <span className="text-xs font-medium text-stone-400">Habitaciones libres</span>
                            <div className="mt-2 flex items-baseline gap-2">
                                <span className="text-2xl sm:text-3xl font-semibold text-white tracking-tight tabular-nums">
                                    {habitacionesDisponibles}
                                </span>
                                <span className="text-xs text-stone-500 font-medium">disponibles</span>
                            </div>
                            <div className="mt-3">
                                <p className="text-xs text-stone-400">Listas para check-in directo</p>
                            </div>
                        </div>

                        {/* Métrica 3: Llegadas Hoy */}
                        <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                            <span className="text-xs font-medium text-stone-400">Llegadas de hoy</span>
                            <div className="mt-2 flex items-baseline gap-2">
                                <span className="text-2xl sm:text-3xl font-semibold text-white tracking-tight tabular-nums">
                                    {reservasHoy.length}
                                </span>
                                <span className="text-xs text-stone-500 font-medium">check-ins</span>
                            </div>
                            <div className="mt-3">
                                <p className="text-xs text-stone-400 tabular-nums">
                                    {reservas.length} reservas activas en total
                                </p>
                            </div>
                        </div>

                        {/* Métrica 4: Servicios y Traslados */}
                        <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                            <span className="text-xs font-medium text-stone-400">Traslados programados</span>
                            <div className="mt-2 flex items-baseline gap-2">
                                <span className="text-2xl sm:text-3xl font-semibold text-white tracking-tight tabular-nums">
                                    {recojosProgramados.length}
                                </span>
                                <span className="text-xs text-stone-500 font-medium">recojos</span>
                            </div>
                            <div className="mt-3">
                                <p className="text-xs text-stone-400 tabular-nums">
                                    {reingresosCount} {reingresosCount === 1 ? 'huésped VIP o reingreso' : 'huéspedes VIP o reingreso'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Contenedor Principal del Gantt y Leyenda Integrada */}
                    <div className="rounded-lg border border-white/10 bg-stone-950 overflow-hidden" data-ui="gantt-board">
                        {/* Cabecera del Gantt y Leyenda de Estados */}
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-white/10 bg-stone-900/60">
                            <div className="flex items-center gap-2">
                                <h2 className="text-sm font-semibold text-stone-200">
                                    Línea de tiempo de ocupación
                                </h2>
                                <span className="text-xs text-stone-400 tabular-nums">
                                    ({habitaciones.length} habitaciones)
                                </span>
                            </div>

                            {/* Leyenda de Estados sincronizada con el Gantt */}
                            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                                    <span className="text-stone-300">Confirmada</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-sky-500 shrink-0" />
                                    <span className="text-stone-300">Con recojo</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-purple-500 shrink-0" /* taste-skill-ignore */ />
                                    <span className="text-stone-300">VIP / Reingreso</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                                    <span className="text-stone-300">Por confirmar</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <span className="h-2 w-2 rounded-full bg-rose-500 shrink-0" />
                                    <span className="text-stone-300">Estadía activa</span>
                                </div>
                            </div>
                        </div>

                        {/* Franja de Ayuda Rápida */}
                        <div className="px-4 sm:px-5 py-2 border-b border-white/5 bg-stone-900/30 text-[11px] text-stone-400 flex items-center justify-between">
                            <span>Doble clic sobre el calendario para crear una reserva directa.</span>
                            <span className="hidden sm:inline">Desplaza horizontalmente para ver días anteriores o posteriores</span>
                        </div>

                        {/* Vista del Gantt */}
                        <TablaReservas rooms={habitaciones} reservas={reservas} />
                    </div>
                </div>
            </Dashboard>
        </div>
    );
}
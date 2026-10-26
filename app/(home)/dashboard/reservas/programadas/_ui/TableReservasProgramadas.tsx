"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { format, differenceInCalendarDays, isToday, isTomorrow, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import {
    CalendarDaysIcon,
    ClockIcon,
    PhoneIcon,
    IdentificationIcon,
    MagnifyingGlassIcon,
    Squares2X2Icon,
    ListBulletIcon,
    CheckIcon,
    DocumentDuplicateIcon,
    ChatBubbleLeftRightIcon,
    ArrowLeftIcon,
    PlusIcon,
    XMarkIcon,
} from "@heroicons/react/24/outline";
import { TruckIcon } from "@/components/IconRecojo";

export interface ReservaProgramadaItem {
    id: string;
    fechaEntrada: Date | string;
    fechaSalida: Date | string;
    precioAcordado: number | null;
    adelanto: number | null;
    pago: number;
    estado: string | null;
    isReingreso: boolean | null;
    reingresoId?: string | null;
    horaRecojo?: Date | string | null;
    precioRecojo?: number | null;
    precioTraslado?: number | null;
    observacion?: string | null;
    color?: string | null;
    habitacionId: string;
    habitacion?: {
        id?: string;
        numero?: number;
        nombre?: string | null;
        precio?: number | null;
        tipoHabitacion?: {
            nombre?: string | null;
            imagen?: string | null;
        } | null;
    } | null;
    clienteReservante?: {
        id?: string;
        nombreCompleto?: string | null;
        numeroDocumento?: string | null;
        telefono?: string | null;
        email?: string | null;
        agenciaViaje?: string | null;
        direccion?: string | null;
    } | null;
    userReservante?: {
        id?: string;
        name?: string | null;
        email?: string | null;
    } | null;
    tipoPago?: {
        id?: string;
        nombre?: string | null;
    } | null;
    recojo?: {
        id?: string;
        hora?: Date | string | null;
        precio?: number | null;
        isPaid?: boolean | null;
        observacion?: string | null;
        esSoloTraslado?: boolean | null;
        traslado?: boolean | null;
    } | null;
}

interface TableReservasProgramadasProps {
    reservas: ReservaProgramadaItem[];
    totalHabitaciones?: number;
}

type TimeFilter = "todas" | "hoy_manana" | "proximos_7_dias" | "proximas_2_semanas" | "este_mes";
type StatusFilter = "todos" | "confirmadas" | "recojo" | "vip" | "pendientes" | "con_saldo";
type ViewMode = "table" | "cards";
type SortOption = "fecha_asc" | "fecha_desc" | "monto_desc" | "habitacion_asc";

export default function TableReservasProgramadas({
    reservas = [],
    totalHabitaciones = 0,
}: TableReservasProgramadasProps) {
    const [searchQuery, setSearchQuery] = useState("");
    const [timeFilter, setTimeFilter] = useState<TimeFilter>("todas");
    const [statusFilter, setStatusFilter] = useState<StatusFilter>("todos");
    const [viewMode, setViewMode] = useState<ViewMode>("table");
    const [sortOption, setSortOption] = useState<SortOption>("fecha_asc");
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const hoy = startOfDay(new Date());

    // 1. Filtrar únicamente reservas activas o futuras (checkout hoy o después)
    const reservasFuturasBase = useMemo(() => {
        return reservas.filter((reserva) => {
            const fechaSalida = new Date(reserva.fechaSalida);
            return fechaSalida >= hoy;
        });
    }, [reservas, hoy]);

    // 2. Métricas y Telemetría de reservas futuras
    const telemetria = useMemo(() => {
        const total = reservasFuturasBase.length;
        const enProximos7Dias = reservasFuturasBase.filter((r) => {
            const ent = new Date(r.fechaEntrada);
            const diff = differenceInCalendarDays(ent, hoy);
            return diff >= 0 && diff <= 7;
        }).length;

        const ingresosProyectados = reservasFuturasBase.reduce(
            (acc, r) => {
                const fechaEntrada = new Date(r.fechaEntrada);
                const fechaSalida = new Date(r.fechaSalida);
                const duracion = Math.max(1, Math.ceil((fechaSalida.getTime() - fechaEntrada.getTime()) / (1000 * 60 * 60 * 24)));
                return acc + (Number(r.precioAcordado) * duracion || 0);
            },
            0
        );

        const totalAdelantos = reservasFuturasBase.reduce(
            (acc, r) => acc + (Number(r.adelanto) || 0),
            0
        );

        const saldosPorCobrar = Math.max(0, ingresosProyectados - totalAdelantos);

        const conRecojoCount = reservasFuturasBase.filter(
            (r) => Boolean(r.horaRecojo || r.recojo)
        ).length;

        const vipCount = reservasFuturasBase.filter((r) => Boolean(r.isReingreso)).length;

        return {
            total,
            enProximos7Dias,
            ingresosProyectados,
            totalAdelantos,
            saldosPorCobrar,
            conRecojoCount,
            vipCount,
        };
    }, [reservasFuturasBase, hoy]);

    // 3. Filtrado y ordenamiento reactivo
    const reservasFiltradas = useMemo(() => {
        return reservasFuturasBase
            .filter((reserva) => {
                const query = searchQuery.trim().toLowerCase();
                if (query) {
                    const matchNombre = reserva.clienteReservante?.nombreCompleto
                        ?.toLowerCase()
                        .includes(query);
                    const matchDoc = reserva.clienteReservante?.numeroDocumento
                        ?.toLowerCase()
                        .includes(query);
                    const matchTel = reserva.clienteReservante?.telefono
                        ?.toLowerCase()
                        .includes(query);
                    const matchAgencia = reserva.clienteReservante?.agenciaViaje
                        ?.toLowerCase()
                        .includes(query);
                    const matchHab = reserva.habitacion?.numero
                        ?.toString()
                        .toLowerCase()
                        .includes(query);
                    const matchTipoHab = reserva.habitacion?.tipoHabitacion?.nombre
                        ?.toLowerCase()
                        .includes(query);
                    const matchObservacion = reserva.observacion
                        ?.toLowerCase()
                        .includes(query);

                    if (
                        !matchNombre &&
                        !matchDoc &&
                        !matchTel &&
                        !matchAgencia &&
                        !matchHab &&
                        !matchTipoHab &&
                        !matchObservacion
                    ) {
                        return false;
                    }
                }

                // Filtro Temporal
                const fechaEntrada = new Date(reserva.fechaEntrada);
                const diffDias = differenceInCalendarDays(fechaEntrada, hoy);

                if (timeFilter === "hoy_manana") {
                    if (diffDias < 0 || diffDias > 1) return false;
                } else if (timeFilter === "proximos_7_dias") {
                    if (diffDias < 0 || diffDias > 7) return false;
                } else if (timeFilter === "proximas_2_semanas") {
                    if (diffDias < 0 || diffDias > 14) return false;
                } else if (timeFilter === "este_mes") {
                    if (diffDias < 0 || diffDias > 30) return false;
                }

                // Filtro de Estado
                const duracion = Math.max(1, Math.ceil((new Date(reserva.fechaSalida).getTime() - new Date(reserva.fechaEntrada).getTime()) / (1000 * 60 * 60 * 24)));
                const precio = (Number(reserva.precioAcordado) || 0) * duracion;
                const adelanto = Number(reserva.adelanto) || 0;
                const saldo = precio - adelanto;

                if (statusFilter === "confirmadas") {
                    if (reserva.estado === "no-confirmado") return false;
                } else if (statusFilter === "recojo") {
                    if (!reserva.horaRecojo && !reserva.recojo) return false;
                } else if (statusFilter === "vip") {
                    if (!reserva.isReingreso) return false;
                } else if (statusFilter === "pendientes") {
                    if (reserva.estado !== "no-confirmado") return false;
                } else if (statusFilter === "con_saldo") {
                    if (saldo <= 0) return false;
                }

                return true;
            })
            .sort((a, b) => {
                if (sortOption === "fecha_asc") {
                    return new Date(a.fechaEntrada).getTime() - new Date(b.fechaEntrada).getTime();
                }
                if (sortOption === "fecha_desc") {
                    return new Date(b.fechaEntrada).getTime() - new Date(a.fechaEntrada).getTime();
                }
                if (sortOption === "monto_desc") {
                    return (Number(b.precioAcordado) || 0) - (Number(a.precioAcordado) || 0);
                }
                if (sortOption === "habitacion_asc") {
                    return (a.habitacion?.numero || 0) - (b.habitacion?.numero || 0);
                }
                return 0;
            });
    }, [reservasFuturasBase, searchQuery, timeFilter, statusFilter, sortOption, hoy]);

    // Copiar resumen de reserva al portapapeles (formato limpio y profesional)
    const handleCopyDetails = (reserva: ReservaProgramadaItem) => {
        const fechaEnt = format(new Date(reserva.fechaEntrada), "dd/MM/yyyy HH:mm", { locale: es });
        const fechaSal = format(new Date(reserva.fechaSalida), "dd/MM/yyyy HH:mm", { locale: es });
        const duracion = Math.max(1, Math.ceil((new Date(reserva.fechaSalida).getTime() - new Date(reserva.fechaEntrada).getTime()) / (1000 * 60 * 60 * 24)));
        const precio = (Number(reserva.precioAcordado) || 0) * duracion;
        const adelanto = Number(reserva.adelanto) || 0;
        const saldo = Math.max(0, precio - adelanto);

        const text = `[RESERVA HOTEL - SOL DEL ORIENTE]\n` +
            `Huésped: ${reserva.clienteReservante?.nombreCompleto || "N/A"}\n` +
            `Habitación: ${reserva.habitacion?.numero || "N/A"} (${reserva.habitacion?.tipoHabitacion?.nombre || "Estándar"})\n` +
            `Entrada: ${fechaEnt}\n` +
            `Salida: ${fechaSal} (${duracion} ${duracion === 1 ? "noche" : "noches"})\n` +
            `Total: S/ ${precio.toFixed(2)} | Adelanto: S/ ${adelanto.toFixed(2)} | Saldo: S/ ${saldo.toFixed(2)}\n` +
            `${reserva.horaRecojo ? `Recojo programado: ${format(new Date(reserva.horaRecojo.toString()), "hh:mm a", { locale: es })}\n` : ""}` +
            `${reserva.observacion ? `Nota: ${reserva.observacion}\n` : ""}` +
            `Estado: ${reserva.estado || "Confirmada"}`;

        navigator.clipboard.writeText(text);
        setCopiedId(reserva.id);
        setTimeout(() => setCopiedId(null), 2500);
    };

    return (
        <div className="w-full space-y-6">
            {/* Header: Titular y Botones de Acción */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Reservas Programadas
                    </h1>
                    <p className="mt-1 text-xs sm:text-sm text-stone-400">
                        <span className="tabular-nums">{telemetria.total}</span> reservas activas
                        <span className="mx-2 text-stone-600">•</span>
                        <span className="tabular-nums">
                            {telemetria.enProximos7Dias} llegadas en los próximos 7 días
                        </span>
                        <span className="mx-2 text-stone-600">•</span>
                        <span className="tabular-nums">
                            S/ {telemetria.saldosPorCobrar.toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} por cobrar
                        </span>
                    </p>
                </div>

                {/* Acciones de Navegación */}
                <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                        href="/dashboard/reservas"
                        className="inline-flex items-center gap-2 rounded-md border border-white/10 bg-stone-900 hover:bg-stone-800 px-3 py-2 text-xs sm:text-sm font-medium text-stone-200 transition-colors"
                    >
                        <ArrowLeftIcon className="h-4 w-4 text-stone-400" />
                        <span>Ver Calendario Gantt</span>
                    </Link>

                    <Link
                        href="/dashboard/reservas/new"
                        className="inline-flex items-center gap-1.5 rounded-md bg-stone-100 hover:bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-stone-950 transition-colors"
                    >
                        <PlusIcon className="h-4 w-4 text-stone-950" />
                        <span>Nueva Reserva</span>
                    </Link>
                </div>
            </div>

            {/* Fila de Métricas Operativas Clave */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-lg overflow-hidden border border-white/10">
                {/* Métrica 1: Llegadas Inmediatas (7 días) */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-stone-400">Llegadas próximas (7 días)</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-semibold text-white tracking-tight tabular-nums">
                            {telemetria.enProximos7Dias}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">inmediatas</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            {telemetria.total} reservas activas en total
                        </p>
                    </div>
                </div>

                {/* Métrica 2: Ingresos Proyectados */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-stone-400">Proyección de ingresos</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-semibold text-white tracking-tight tabular-nums">
                            S/ {telemetria.ingresosProyectados.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            S/ {telemetria.totalAdelantos.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })} en anticipos cobrados
                        </p>
                    </div>
                </div>

                {/* Métrica 3: Saldo por Cobrar */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-stone-400">Saldo por cobrar</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-semibold text-white tracking-tight tabular-nums">
                            S/ {telemetria.saldosPorCobrar.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">A liquidar en check-in presencial</p>
                    </div>
                </div>

                {/* Métrica 4: Servicios y VIP */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-stone-400">Traslados y huéspedes VIP</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-semibold text-white tracking-tight tabular-nums">
                            {telemetria.conRecojoCount}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">traslados</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            {telemetria.vipCount} {telemetria.vipCount === 1 ? "huésped VIP o reingreso" : "huéspedes VIP o reingreso"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Contenedor Principal: Filtros y Datos */}
            <div className="rounded-lg border border-white/10 bg-stone-950 overflow-hidden" data-ui="programadas-panel">
                {/* Barra de Herramientas: Búsqueda, Vista y Filtros */}
                <div className="p-3 sm:p-4 border-b border-white/10 bg-stone-900/50 space-y-3">
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        {/* Buscador de texto */}
                        <div className="relative flex-1">
                            <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Buscar por huésped, habitación, documento, teléfono, agencia..."
                                className="w-full rounded-md bg-stone-900 pl-9 pr-8 py-2 text-xs sm:text-sm text-stone-200 placeholder-stone-500 border border-white/10 focus:outline-none focus:border-stone-400 transition-colors"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery("")}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white p-1"
                                    title="Limpiar búsqueda"
                                >
                                    <XMarkIcon className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Selector de Vista y Orden */}
                        <div className="flex flex-wrap items-center gap-2.5">
                            {/* Toggle Tabla / Tarjetas */}
                            <div className="flex items-center rounded-md bg-stone-900 p-0.5 border border-white/10">
                                <button
                                    onClick={() => setViewMode("table")}
                                    className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                                        viewMode === "table"
                                            ? "bg-stone-800 text-white"
                                            : "text-stone-400 hover:text-stone-200"
                                    }`}
                                    title="Vista de Tabla"
                                >
                                    <ListBulletIcon className="h-3.5 w-3.5" />
                                    <span>Tabla</span>
                                </button>

                                <button
                                    onClick={() => setViewMode("cards")}
                                    className={`flex items-center gap-1.5 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                                        viewMode === "cards"
                                            ? "bg-stone-800 text-white"
                                            : "text-stone-400 hover:text-stone-200"
                                    }`}
                                    title="Vista de Tarjetas"
                                >
                                    <Squares2X2Icon className="h-3.5 w-3.5" />
                                    <span>Tarjetas</span>
                                </button>
                            </div>

                            {/* Criterio de Orden */}
                            <select
                                value={sortOption}
                                onChange={(e) => setSortOption(e.target.value as SortOption)}
                                className="rounded-md bg-stone-900 px-3 py-1.5 text-xs font-medium text-stone-200 border border-white/10 focus:outline-none focus:border-stone-400 transition-colors cursor-pointer"
                            >
                                <option value="fecha_asc">Llegada más próxima</option>
                                <option value="fecha_desc">Llegada más lejana</option>
                                <option value="monto_desc">Mayor monto total</option>
                                <option value="habitacion_asc">Número de habitación</option>
                            </select>
                        </div>
                    </div>

                    {/* Fila de Filtros Rápidos (Rango de Tiempo y Estado) */}
                    <div className="flex flex-col gap-2.5 pt-2 border-t border-white/5 lg:flex-row lg:items-center lg:justify-between text-xs">
                        {/* Filtros de Rango Temporal */}
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-stone-500 mr-1 text-[11px] font-medium hidden sm:inline">
                                Rango:
                            </span>
                            {(
                                [
                                    { id: "todas", label: "Todas" },
                                    { id: "hoy_manana", label: "Hoy y mañana" },
                                    { id: "proximos_7_dias", label: "Próximos 7 días" },
                                    { id: "proximas_2_semanas", label: "2 semanas" },
                                    { id: "este_mes", label: "Próximo mes" },
                                ] as const
                            ).map((tab) => (
                                <button
                                    key={tab.id}
                                    onClick={() => setTimeFilter(tab.id)}
                                    className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                        timeFilter === tab.id
                                            ? "bg-stone-800 text-white border border-white/20"
                                            : "text-stone-400 hover:text-stone-200 border border-transparent"
                                    }`}
                                >
                                    {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* Filtros de Estado de Reserva */}
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-stone-500 mr-1 text-[11px] font-medium hidden sm:inline">
                                Estado:
                            </span>
                            {(
                                [
                                    { id: "todos", label: "Todos" },
                                    { id: "confirmadas", label: "Confirmadas" },
                                    { id: "recojo", label: "Con recojo" },
                                    { id: "vip", label: "VIP / Reingreso" },
                                    { id: "pendientes", label: "Por confirmar" },
                                    { id: "con_saldo", label: "Con saldo" },
                                ] as const
                            ).map((chip) => (
                                <button
                                    key={chip.id}
                                    onClick={() => setStatusFilter(chip.id)}
                                    className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                        statusFilter === chip.id
                                            ? "bg-stone-800 text-white border border-white/20"
                                            : "text-stone-400 hover:text-stone-200 border border-transparent"
                                    }`}
                                >
                                    {chip.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Contador de Resultados y Reset */}
                <div className="flex items-center justify-between px-4 py-2 border-b border-white/5 bg-stone-900/30 text-xs text-stone-400">
                    <div className="flex items-center gap-1.5">
                        <span>Mostrando</span>
                        <span className="font-semibold text-stone-200 tabular-nums">
                            {reservasFiltradas.length}
                        </span>
                        <span>de {telemetria.total} reservas</span>
                        {(searchQuery || timeFilter !== "todas" || statusFilter !== "todos") && (
                            <button
                                onClick={() => {
                                    setSearchQuery("");
                                    setTimeFilter("todas");
                                    setStatusFilter("todos");
                                }}
                                className="ml-2 text-stone-300 hover:text-white underline text-[11px]"
                            >
                                Restablecer filtros
                            </button>
                        )}
                    </div>
                </div>

                {/* Contenido: Vista de Tabla o Vista de Tarjetas */}
                {reservasFiltradas.length === 0 ? (
                    /* Estado Vacío */
                    <div className="py-14 px-4 text-center space-y-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-900 border border-white/10 mx-auto text-stone-400">
                            <CalendarDaysIcon className="h-6 w-6" />
                        </div>
                        <div className="space-y-1 max-w-sm mx-auto">
                            <h3 className="text-sm font-semibold text-stone-200">
                                No se encontraron reservas programadas
                            </h3>
                            <p className="text-xs text-stone-400">
                                No hay registros que coincidan con la búsqueda activa o los filtros seleccionados.
                            </p>
                        </div>
                        <button
                            onClick={() => {
                                setSearchQuery("");
                                setTimeFilter("todas");
                                setStatusFilter("todos");
                            }}
                            className="rounded-md border border-white/10 bg-stone-900 hover:bg-stone-800 px-3.5 py-1.5 text-xs font-medium text-stone-200 transition-colors"
                        >
                            Limpiar filtros
                        </button>
                    </div>
                ) : viewMode === "table" ? (
                    /* Vista de Tabla */
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs text-stone-300">
                            <thead className="bg-stone-900/90 text-[11px] font-medium text-stone-400 border-b border-white/10">
                                <tr>
                                    <th className="px-4 py-3">Habitación</th>
                                    <th className="px-4 py-3">Huésped reservante</th>
                                    <th className="px-4 py-3">Fechas & Itinerario</th>
                                    <th className="px-4 py-3">Llegada</th>
                                    <th className="px-4 py-3">Estado & Servicios</th>
                                    <th className="px-4 py-3">Total acordado</th>
                                    <th className="px-4 py-3">Saldo pendiente</th>
                                    <th className="px-4 py-3 text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {reservasFiltradas.map((reserva) => {
                                    const fechaEntrada = new Date(reserva.fechaEntrada);
                                    const fechaSalida = new Date(reserva.fechaSalida);
                                    const diffDiasLlegada = differenceInCalendarDays(fechaEntrada, hoy);
                                    const noches = Math.max(1, differenceInCalendarDays(fechaSalida, fechaEntrada));
                                    const duracion = Math.max(1, Math.ceil((fechaSalida.getTime() - fechaEntrada.getTime()) / (1000 * 60 * 60 * 24)));
                                    const precio = (Number(reserva.precioAcordado) || 0) * duracion;
                                    const adelanto = Number(reserva.adelanto) || 0;
                                    const saldo = Math.max(0, precio - adelanto);

                                    const isLlegaHoy = isToday(fechaEntrada);
                                    const isLlegaManana = isTomorrow(fechaEntrada);

                                    return (
                                        <tr
                                            key={reserva.id}
                                            className="hover:bg-white/[0.02] transition-colors"
                                        >
                                            {/* Habitación */}
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="flex h-7 w-7 items-center justify-center rounded bg-stone-800 border border-white/10 text-stone-200 font-semibold text-xs tabular-nums shrink-0">
                                                        {reserva.habitacion?.numero || "?"}
                                                    </span>
                                                    <div>
                                                        <span className="block font-medium text-stone-200">
                                                            Hab. {reserva.habitacion?.numero}
                                                        </span>
                                                        <span className="text-[11px] text-stone-400">
                                                            {reserva.habitacion?.tipoHabitacion?.nombre || "Estándar"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Huésped */}
                                            <td className="px-4 py-3">
                                                <div className="space-y-0.5 max-w-[220px]">
                                                    <div className="flex items-center gap-1.5">
                                                        <span className="font-medium text-stone-200 truncate block">
                                                            {reserva.clienteReservante?.nombreCompleto || "Sin nombre registrado"}
                                                        </span>
                                                        {reserva.clienteReservante?.agenciaViaje && (
                                                            <span className="rounded bg-stone-800 px-1.5 py-0.2 text-[9px] font-medium text-stone-300 border border-white/5 shrink-0">
                                                                {reserva.clienteReservante.agenciaViaje}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-stone-400">
                                                        {reserva.clienteReservante?.numeroDocumento && (
                                                            <span>Doc: {reserva.clienteReservante.numeroDocumento}</span>
                                                        )}
                                                        {reserva.clienteReservante?.telefono && (
                                                            <a
                                                                href={`https://wa.me/${reserva.clienteReservante.telefono.replace(/\D/g, "")}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-stone-300 hover:text-white hover:underline flex items-center gap-1"
                                                                title="Contactar por WhatsApp"
                                                            >
                                                                <PhoneIcon className="h-3 w-3" />
                                                                <span>{reserva.clienteReservante.telefono}</span>
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* Fechas & Itinerario */}
                                            <td className="px-4 py-3">
                                                <div className="space-y-0.5">
                                                    <span className="font-medium text-stone-200 block">
                                                        {format(fechaEntrada, "dd MMM", { locale: es })} → {format(fechaSalida, "dd MMM yyyy", { locale: es })}
                                                    </span>
                                                    <span className="text-[11px] text-stone-400">
                                                        {noches} {noches === 1 ? "noche" : "noches"} ({format(fechaEntrada, "hh:mm a", { locale: es })})
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Llegada Countdown */}
                                            <td className="px-4 py-3">
                                                {isLlegaHoy ? (
                                                    <span className="inline-flex items-center rounded bg-emerald-950/80 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-semibold text-emerald-300">
                                                        HOY
                                                    </span>
                                                ) : isLlegaManana ? (
                                                    <span className="inline-flex items-center rounded bg-amber-950/80 border border-amber-500/30 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                                                        Mañana
                                                    </span>
                                                ) : (
                                                    <span className="text-[11px] text-stone-400 tabular-nums">
                                                        En {diffDiasLlegada} días
                                                    </span>
                                                )}
                                            </td>

                                            {/* Estado & Servicios */}
                                            <td className="px-4 py-3">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    {reserva.estado === "no-confirmado" ? (
                                                        <span className="rounded bg-amber-950/60 border border-amber-500/20 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                                                            Por confirmar
                                                        </span>
                                                    ) : (
                                                        <span className="rounded bg-emerald-950/60 border border-emerald-500/20 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                                                            Confirmada
                                                        </span>
                                                    )}
                                                    {reserva.isReingreso && (
                                                        <span className="rounded bg-stone-800 border border-white/10 px-2 py-0.5 text-[11px] font-medium text-stone-200">
                                                            VIP
                                                        </span>
                                                    )}
                                                    {(reserva.horaRecojo || reserva.recojo) && (
                                                        <span className="rounded bg-sky-950/60 border border-sky-500/20 px-2 py-0.5 text-[11px] font-medium text-sky-300 flex items-center gap-1">
                                                            <TruckIcon size={11} />
                                                            <span>
                                                                {reserva.horaRecojo ? format(new Date(reserva.horaRecojo.toString()), "hh:mm a", { locale: es }) : "Recojo"}
                                                            </span>
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* Precio Total */}
                                            <td className="px-4 py-3 font-medium text-stone-200 tabular-nums">
                                                S/ {precio.toFixed(2)}
                                            </td>

                                            {/* Saldo Pendiente */}
                                            <td className="px-4 py-3">
                                                {saldo > 0 ? (
                                                    <div className="space-y-0.5">
                                                        <span className="font-semibold text-amber-400 block tabular-nums">
                                                            S/ {saldo.toFixed(2)}
                                                        </span>
                                                        <span className="text-[10px] text-stone-400 block tabular-nums">
                                                            Adelanto: S/ {adelanto.toFixed(2)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-stone-400 text-[11px]">
                                                        Liquidado
                                                    </span>
                                                )}
                                            </td>

                                            {/* Acciones */}
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        onClick={() => handleCopyDetails(reserva)}
                                                        className="flex h-7 w-7 items-center justify-center rounded bg-stone-900 hover:bg-stone-800 border border-white/10 text-stone-300 hover:text-white transition-colors"
                                                        title="Copiar Ficha de Reserva"
                                                    >
                                                        {copiedId === reserva.id ? (
                                                            <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="h-3.5 w-3.5" />
                                                        )}
                                                    </button>

                                                    <Link
                                                        href={`/dashboard/reservas/edit?id=${reserva.id}&room=${reserva.habitacionId}`}
                                                        className="inline-flex items-center gap-1 rounded bg-stone-900 hover:bg-stone-800 border border-white/10 px-2.5 py-1 text-xs font-medium text-stone-200 hover:text-white transition-colors"
                                                    >
                                                        <span>Gestionar</span>
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    /* Vista de Tarjetas */
                    <div className="grid grid-cols-1 gap-4 p-4 md:grid-cols-2 xl:grid-cols-3">
                        {reservasFiltradas.map((reserva) => {
                            const fechaEntrada = new Date(reserva.fechaEntrada);
                            const fechaSalida = new Date(reserva.fechaSalida);
                            const diffDiasLlegada = differenceInCalendarDays(fechaEntrada, hoy);
                            const noches = Math.max(1, differenceInCalendarDays(fechaSalida, fechaEntrada));
                            const duracion = Math.max(1, Math.ceil((fechaSalida.getTime() - fechaEntrada.getTime()) / (1000 * 60 * 60 * 24)));

                            const precio = (Number(reserva.precioAcordado) || 0) * duracion;
                            const adelanto = Number(reserva.adelanto) || 0;
                            const saldo = Math.max(0, precio - adelanto);
                            const porcentajePago = precio > 0 ? Math.min(100, Math.round((adelanto / precio) * 100)) : 100;

                            const isLlegaHoy = isToday(fechaEntrada);
                            const isLlegaManana = isTomorrow(fechaEntrada);
                            const isReingreso = Boolean(reserva.isReingreso);
                            const hasRecojo = Boolean(reserva.horaRecojo || reserva.recojo);
                            const isPendiente = reserva.estado === "no-confirmado";

                            return (
                                <div
                                    key={reserva.id}
                                    className="rounded-lg bg-stone-900/40 hover:bg-stone-900/70 border border-white/10 p-4 flex flex-col justify-between space-y-3.5 transition-colors"
                                >
                                    {/* Cabecera de la Tarjeta */}
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            <span className="flex h-8 w-8 items-center justify-center rounded bg-stone-800 border border-white/10 text-stone-200 font-semibold text-xs tabular-nums shrink-0">
                                                {reserva.habitacion?.numero || "?"}
                                            </span>
                                            <div className="min-w-0">
                                                <span className="text-xs font-semibold text-stone-200 block truncate">
                                                    Hab. {reserva.habitacion?.numero} • {reserva.habitacion?.tipoHabitacion?.nombre || "Estándar"}
                                                </span>
                                                <span className="text-[11px] text-stone-400 block truncate">
                                                    {reserva.clienteReservante?.nombreCompleto || "Sin nombre registrado"}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="shrink-0">
                                            {isLlegaHoy ? (
                                                <span className="inline-flex items-center rounded bg-emerald-950/80 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                                    HOY
                                                </span>
                                            ) : isLlegaManana ? (
                                                <span className="inline-flex items-center rounded bg-amber-950/80 border border-amber-500/30 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                                                    Mañana
                                                </span>
                                            ) : diffDiasLlegada > 1 ? (
                                                <span className="inline-flex items-center rounded bg-stone-800 border border-white/10 px-2 py-0.5 text-[10px] font-medium text-stone-300 tabular-nums">
                                                    En {diffDiasLlegada} días
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center rounded bg-stone-800 border border-white/10 px-2 py-0.5 text-[10px] font-medium text-stone-300">
                                                    En estadía
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Fechas de Estadía */}
                                    <div className="grid grid-cols-2 gap-2 rounded bg-stone-900/80 p-2.5 border border-white/5 text-xs">
                                        <div className="space-y-0.5">
                                            <span className="text-[10px] font-medium text-stone-400 block">
                                                Check-In
                                            </span>
                                            <span className="font-medium text-stone-200 block text-[11px]">
                                                {format(fechaEntrada, "dd MMM yyyy", { locale: es })}
                                            </span>
                                            <span className="text-[10px] text-stone-400 block">
                                                {format(fechaEntrada, "hh:mm a", { locale: es })}
                                            </span>
                                        </div>

                                        <div className="space-y-0.5 border-l border-white/5 pl-2.5">
                                            <span className="text-[10px] font-medium text-stone-400 block">
                                                Check-Out ({noches} {noches === 1 ? "noche" : "noches"})
                                            </span>
                                            <span className="font-medium text-stone-200 block text-[11px]">
                                                {format(fechaSalida, "dd MMM yyyy", { locale: es })}
                                            </span>
                                            <span className="text-[10px] text-stone-400 block">
                                                {format(fechaSalida, "hh:mm a", { locale: es })}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Badges de Estado */}
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {isPendiente ? (
                                            <span className="rounded bg-amber-950/60 border border-amber-500/20 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                                                Por confirmar
                                            </span>
                                        ) : (
                                            <span className="rounded bg-emerald-950/60 border border-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                                                Confirmada
                                            </span>
                                        )}

                                        {isReingreso && (
                                            <span className="rounded bg-stone-800 border border-white/10 px-2 py-0.5 text-[10px] font-medium text-stone-200">
                                                VIP / Reingreso
                                            </span>
                                        )}

                                        {hasRecojo && (
                                            <span className="rounded bg-sky-950/60 border border-sky-500/20 px-2 py-0.5 text-[10px] font-medium text-sky-300 flex items-center gap-1">
                                                <TruckIcon size={11} />
                                                <span>
                                                    Recojo {reserva.horaRecojo ? format(new Date(reserva.horaRecojo.toString()), "hh:mm a", { locale: es }) : ""}
                                                </span>
                                            </span>
                                        )}
                                    </div>

                                    {/* Observación / Nota si existe */}
                                    {reserva.observacion && (
                                        <div className="rounded bg-stone-900 p-2 border border-white/5 text-[11px] text-stone-300 flex items-start gap-1.5">
                                            <ChatBubbleLeftRightIcon className="h-3.5 w-3.5 text-stone-400 shrink-0 mt-0.5" />
                                            <span className="italic line-clamp-2">
                                                &quot;{reserva.observacion}&quot;
                                            </span>
                                        </div>
                                    )}

                                    {/* Bloque Financiero */}
                                    <div className="space-y-1.5 rounded bg-stone-900/60 p-2.5 border border-white/5">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-stone-400">Total acordado:</span>
                                            <span className="font-semibold text-stone-100 tabular-nums">
                                                S/ {precio.toFixed(2)}
                                            </span>
                                        </div>

                                        <div className="space-y-1">
                                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-800">
                                                <div
                                                    className="h-full rounded-full bg-stone-300 transition-transform duration-500 ease-out"
                                                    style={{ width: `${porcentajePago}%` }}
                                                />
                                            </div>
                                            <div className="flex justify-between text-[10px] text-stone-400 tabular-nums">
                                                <span>Adelanto: S/ {adelanto.toFixed(2)}</span>
                                                <span className={saldo > 0 ? "text-amber-400 font-medium" : "text-stone-400"}>
                                                    {saldo > 0 ? `Pendiente: S/ ${saldo.toFixed(2)}` : "Pagado 100%"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Barra de Acciones Inferior */}
                                    <div className="flex items-center justify-between pt-1 border-t border-white/5 gap-2 text-xs">
                                        <span className="text-[11px] text-stone-400 truncate max-w-[140px]">
                                            Reg. por: {reserva.userReservante?.name || "Admin"}
                                        </span>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => handleCopyDetails(reserva)}
                                                className="flex h-7 w-7 items-center justify-center rounded bg-stone-900 hover:bg-stone-800 border border-white/10 text-stone-300 hover:text-white transition-colors"
                                                title="Copiar Ficha de Reserva"
                                            >
                                                {copiedId === reserva.id ? (
                                                    <CheckIcon className="h-3.5 w-3.5 text-emerald-400" />
                                                ) : (
                                                    <DocumentDuplicateIcon className="h-3.5 w-3.5" />
                                                )}
                                            </button>

                                            <Link
                                                href={`/dashboard/reservas/edit?id=${reserva.id}&room=${reserva.habitacionId}`}
                                                className="inline-flex items-center gap-1 rounded bg-stone-900 hover:bg-stone-800 border border-white/10 px-2.5 py-1 text-xs font-medium text-stone-200 hover:text-white transition-colors"
                                            >
                                                <span>Gestionar</span>
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
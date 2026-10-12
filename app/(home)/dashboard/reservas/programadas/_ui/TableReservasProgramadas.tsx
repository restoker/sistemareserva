"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { format, differenceInCalendarDays, isToday, isTomorrow, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import {
    SparklesIcon,
    CalendarDaysIcon,
    ClockIcon,
    UserIcon,
    PhoneIcon,
    IdentificationIcon,
    MagnifyingGlassIcon,
    CheckCircleIcon,
    Squares2X2Icon,
    ListBulletIcon,
    ArrowTrendingUpIcon,
    CurrencyDollarIcon,
    CheckIcon,
    DocumentDuplicateIcon,
    ChatBubbleLeftRightIcon,
    ArrowLeftIcon,
    CalendarIcon,
    ArrowTopRightOnSquareIcon,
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
    const [viewMode, setViewMode] = useState<ViewMode>("cards");
    const [sortOption, setSortOption] = useState<SortOption>("fecha_asc");
    const [copiedId, setCopiedId] = useState<string | null>(null);

    const hoy = startOfDay(new Date());

    // 1. Filtrar únicamente reservas activas/futuras (checkout hoy o en el futuro)
    const reservasFuturasBase = useMemo(() => {
        return reservas.filter((reserva) => {
            const fechaSalida = new Date(reserva.fechaSalida);
            return fechaSalida >= hoy;
        });
    }, [reservas, hoy]);

    // 2. Telemetría de reservas futuras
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
                const duracion = Math.ceil((fechaSalida.getTime() - fechaEntrada.getTime()) / (1000 * 60 * 60 * 24));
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
                const precio = Number(reserva.precioAcordado) || 0;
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

    // Copiar resumen de reserva al portapapeles
    const handleCopyDetails = (reserva: ReservaProgramadaItem) => {
        const fechaEnt = format(new Date(reserva.fechaEntrada), "dd/MM/yyyy HH:mm", { locale: es });
        const fechaSal = format(new Date(reserva.fechaSalida), "dd/MM/yyyy HH:mm", { locale: es });
        const text = `🏨 *RESERVA HOTEL*\n` +
            `👤 Huésped: ${reserva.clienteReservante?.nombreCompleto || "N/A"}\n` +
            `🚪 Habitación: ${reserva.habitacion?.numero || "N/A"} (${reserva.habitacion?.tipoHabitacion?.nombre || "Estándar"})\n` +
            `📅 Entrada: ${fechaEnt}\n` +
            `📅 Salida: ${fechaSal}\n` +
            `💰 Total: S/ ${(Number(reserva.precioAcordado) || 0).toFixed(2)} | Adelanto: S/ ${(Number(reserva.adelanto) || 0).toFixed(2)} | Saldo: S/ ${Math.max(0, (Number(reserva.precioAcordado) || 0) - (Number(reserva.adelanto) || 0)).toFixed(2)}\n` +
            `${reserva.horaRecojo ? `🚖 Recojo programado: ${format(new Date(reserva.horaRecojo.toString()), "hh:mm a", { locale: es })}\n` : ""}` +
            `${reserva.observacion ? `📝 Nota: ${reserva.observacion}\n` : ""}` +
            `📌 Estado: ${reserva.estado || "Confirmada"}`;

        navigator.clipboard.writeText(text);
        setCopiedId(reserva.id);
        setTimeout(() => setCopiedId(null), 2500);
    };

    return (
        <div className="relative w-full space-y-8">
            {/* HERO HEADER SECTION: LUXURY EDITORIAL ARCHITECTURE */}
            <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end">
                <div className="space-y-3">
                    {/* Eyebrow Pill Badge */}
                    <div className="inline-flex items-center gap-2 rounded-full bg-lime-500/10 border border-lime-500/25 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-lime-300 shadow-sm backdrop-blur-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-lime-400 animate-pulse shadow-[0_0_8px_#a3e635]" />
                        <span>Executive Hospitality Ledger</span>
                    </div>

                    {/* Main Headline */}
                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
                        Reservas{" "}
                        <span className="bg-linear-to-r from-stone-100 via-lime-100 to-lime-300/90 bg-clip-text text-transparent">
                            Programadas & Futuras
                        </span>
                    </h1>

                    <p className="text-xs md:text-sm font-medium text-stone-400 max-w-2xl leading-relaxed">
                        Control centralizado de itinerarios de llegada, balances financieros de anticipos y liquidaciones, servicios de traslado y contacto directo con huéspedes.
                    </p>
                </div>

                {/* ACTION ISLAND & NESTED CTA BUTTONS */}
                <div className="flex flex-wrap items-center gap-3">
                    {/* Back to Gantt Calendar */}
                    <Link
                        href="/dashboard/reservas"
                        className="group inline-flex items-center gap-2.5 rounded-full bg-white/3 hover:bg-white/[0.07] border border-white/10 hover:border-lime-400/30 px-5 py-3 text-xs md:text-sm font-bold text-stone-300 hover:text-white transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] shadow-sm backdrop-blur-xl"
                    >
                        <ArrowLeftIcon className="h-4 w-4 text-stone-400 group-hover:text-lime-300 transition-colors" />
                        <span>Ver Calendario Gantt</span>
                    </Link>

                    {/* New Reservation CTA */}
                    {/* <Link
                        href="/dashboard/reservas/new"
                        className="group inline-flex items-center gap-3 rounded-full bg-linear-to-r from-lime-400 via-lime-300 to-lime-500 px-6 py-3 text-xs md:text-sm font-black text-stone-950 shadow-[0_4px_20px_rgba(163,230,53,0.25)] hover:shadow-[0_8px_30px_rgba(163,230,53,0.4)] transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:scale-[1.02] active:scale-[0.98]"
                    >
                        <span>Nueva Reserva</span>
                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-stone-950/15 text-stone-950 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover:translate-x-1 group-hover:-translate-y-0.5">
                            ↗
                        </span>
                    </Link> */}
                </div>
            </div>

            {/* ASYMMETRICAL TELEMETRY BENTO GRID (DOUBLE-BEZEL ARCHITECTURE) */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {/* Bento 1: Check-Ins en 7 Días */}
                <div className="group relative rounded-4xl bg-linear-to-b from-white/6 to-white/1 p-1.5 ring-1 ring-white/10 shadow-2xl backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-sky-400/30">
                    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[calc(2rem-0.375rem)] bg-linear-to-b from-stone-950/95 via-zinc-950/95 to-black p-6 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                        <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-sky-500/10 blur-2xl" />

                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                Check-Ins (7 Días)
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-400/10 border border-sky-400/20 text-sky-300">
                                <CalendarDaysIcon className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="my-3 flex items-baseline gap-2">
                            <span className="text-3xl md:text-4xl font-black text-sky-400 tracking-tight">
                                {telemetria.enProximos7Dias}
                            </span>
                            <span className="text-xs font-semibold text-stone-400">
                                llegadas inmediatas
                            </span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] font-semibold text-stone-400">
                            <span>Total programadas:</span>
                            <span className="text-white font-bold">{telemetria.total} reservas</span>
                        </div>
                    </div>
                </div>

                {/* Bento 2: Ingresos Proyectados */}
                <div className="group relative rounded-4xl bg-linear-to-b from-white/6 to-white/1 p-1.5 ring-1 ring-white/10 shadow-2xl backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-emerald-400/30">
                    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[calc(2rem-0.375rem)] bg-linear-to-b from-stone-950/95 via-zinc-950/95 to-black p-6 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                        <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-emerald-500/10 blur-2xl" />

                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                Proyección de Ingresos
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-400/10 border border-emerald-400/20 text-emerald-400">
                                <ArrowTrendingUpIcon className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="my-3 flex items-baseline gap-2">
                            <span className="text-3xl md:text-4xl font-black text-emerald-400 tracking-tight">
                                S/{telemetria.ingresosProyectados.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                            </span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] font-semibold text-stone-400">
                            <span>Anticipos cobrados:</span>
                            <span className="text-emerald-300 font-bold">S/{telemetria.totalAdelantos.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                        </div>
                    </div>
                </div>

                {/* Bento 3: Saldos por Cobrar */}
                <div className="group relative rounded-4xl bg-linear-to-b from-white/6 to-white/1 p-1.5 ring-1 ring-white/10 shadow-2xl backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-lime-400/30">
                    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[calc(2rem-0.375rem)] bg-linear-to-b from-stone-950/95 via-zinc-950/95 to-black p-6 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                        <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-lime-500/10 blur-2xl" />

                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                Saldo por Cobrar
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-lime-400/10 border border-lime-400/20 text-lime-300">
                                <CurrencyDollarIcon className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="my-3 flex items-baseline gap-2">
                            <span className="text-3xl md:text-4xl font-black text-lime-400 tracking-tight">
                                S/{telemetria.saldosPorCobrar.toLocaleString("es-PE", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}
                            </span>
                        </div>

                        <div className="flex items-center gap-1.5 pt-2 border-t border-white/5 text-[10px] font-semibold text-stone-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-lime-400" />
                            <span>Liquidación en Check-In presencial</span>
                        </div>
                    </div>
                </div>

                {/* Bento 4: VIP & Traslados */}
                <div className="group relative rounded-4xl bg-linear-to-b from-white/6 to-white/1 p-1.5 ring-1 ring-white/10 shadow-2xl backdrop-blur-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:ring-purple-400/30">
                    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-[calc(2rem-0.375rem)] bg-linear-to-b from-stone-950/95 via-zinc-950/95 to-black p-6 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                        <div className="pointer-events-none absolute -top-10 -right-10 h-28 w-28 rounded-full bg-purple-500/10 blur-2xl" />

                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                VIP & Traslados
                            </span>
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-purple-400/10 border border-purple-400/20 text-purple-400">
                                <TruckIcon size={18} />
                            </div>
                        </div>

                        <div className="my-3 flex items-baseline gap-2">
                            <span className="text-3xl md:text-4xl font-black text-purple-400 tracking-tight">
                                {telemetria.conRecojoCount}
                            </span>
                            <span className="text-xs font-semibold text-stone-400">
                                traslados activos
                            </span>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[10px] font-semibold text-stone-400">
                            <span>Huéspedes VIP / Reingreso:</span>
                            <span className="text-purple-300 font-bold">{telemetria.vipCount}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* MASTER TABLE FORTRESS CONTAINER (DOUBLE-BEZEL ARCHITECTURE) */}
            <div className="relative rounded-4xl bg-linear-to-b from-white/6 to-white/1 p-1.5 md:p-2 ring-1 ring-white/10 shadow-2xl backdrop-blur-2xl">
                <div className="rounded-[calc(2rem-0.375rem)] bg-gradient-to-b from-stone-950/98 via-zinc-950/98 to-black p-4 sm:p-6 md:p-8 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.06)] space-y-6">

                    {/* TOOLBAR: SEARCH, FILTERS & VIEW MODE */}
                    <div className="space-y-4 rounded-3xl bg-white/2 p-3.5 ring-1 ring-white/10 shadow-xl backdrop-blur-xl">
                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                            {/* Search Input */}
                            <div className="relative flex-1">
                                <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Buscar por nombre de huésped, habitación, documento, teléfono, agencia..."
                                    className="w-full rounded-2xl bg-stone-900/90 pl-10 pr-10 py-2.5 text-xs md:text-sm text-white placeholder-stone-500 border border-white/10 focus:border-lime-400/50 focus:outline-none focus:ring-1 focus:ring-lime-400/50 transition-all duration-300 shadow-inner"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery("")}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400 hover:text-white px-1 py-0.5 rounded-full"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>

                            {/* View Mode & Sort Selector */}
                            <div className="flex flex-wrap items-center gap-3">
                                {/* View Mode Toggle */}
                                <div className="flex items-center rounded-full bg-stone-900/90 p-1 border border-white/10 shadow-inner">
                                    <button
                                        onClick={() => setViewMode("table")}
                                        className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${viewMode === "table"
                                            ? "bg-lime-400 text-stone-950 shadow-[0_2px_10px_rgba(163,230,53,0.3)]"
                                            : "text-stone-400 hover:text-stone-200"
                                            }`}
                                        title="Vista de Tabla Maestra"
                                    >
                                        <ListBulletIcon className="h-4 w-4" />
                                        <span>Tabla</span>
                                    </button>

                                    <button
                                        onClick={() => setViewMode("cards")}
                                        className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${viewMode === "cards"
                                            ? "bg-lime-400 text-stone-950 shadow-[0_2px_10px_rgba(163,230,53,0.3)]"
                                            : "text-stone-400 hover:text-stone-200"
                                            }`}
                                        title="Vista de Tarjetas Bento"
                                    >
                                        <Squares2X2Icon className="h-4 w-4" />
                                        <span>Tarjetas</span>
                                    </button>
                                </div>

                                {/* Sort Options */}
                                <div className="flex items-center gap-2">
                                    <select
                                        value={sortOption}
                                        onChange={(e) => setSortOption(e.target.value as SortOption)}
                                        className="rounded-2xl bg-stone-900/90 px-3 py-2 text-xs font-semibold text-stone-200 border border-white/10 focus:border-lime-400/50 focus:outline-none focus:ring-1 focus:ring-lime-400/50 transition-all duration-300 cursor-pointer"
                                    >
                                        <option value="fecha_asc">📅 Llegada más próxima</option>
                                        <option value="fecha_desc">📅 Llegada más lejana</option>
                                        <option value="monto_desc">💰 Mayor precio total</option>
                                        <option value="habitacion_asc">🚪 Habitación (Asc)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Filter Tabs (Time & Status) */}
                        <div className="flex flex-col gap-3 pt-2 border-t border-white/5 sm:flex-row sm:items-center sm:justify-between">
                            {/* Time Filters */}
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 mr-1 hidden md:inline">
                                    Rango:
                                </span>
                                {(
                                    [
                                        { id: "todas", label: "Todas" },
                                        { id: "hoy_manana", label: "Hoy & Mañana" },
                                        { id: "proximos_7_dias", label: "Próximos 7 días" },
                                        { id: "proximas_2_semanas", label: "2 Semanas" },
                                        { id: "este_mes", label: "Próximo Mes" },
                                    ] as const
                                ).map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setTimeFilter(tab.id)}
                                        className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${timeFilter === tab.id
                                            ? "bg-lime-400/20 text-lime-300 border border-lime-400/40 shadow-xs"
                                            : "text-stone-400 hover:text-stone-200 hover:bg-white/5 border border-transparent"
                                            }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* Status Filter Chips */}
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[10px] font-black uppercase tracking-wider text-stone-500 mr-1 hidden md:inline">
                                    Filtro:
                                </span>
                                {(
                                    [
                                        { id: "todos", label: "Todos" },
                                        { id: "confirmadas", label: "Confirmadas" },
                                        { id: "recojo", label: "Con Recojo" },
                                        { id: "vip", label: "VIP / Reingreso" },
                                        { id: "pendientes", label: "Por Confirmar" },
                                        { id: "con_saldo", label: "Con Saldo" },
                                    ] as const
                                ).map((chip) => (
                                    <button
                                        key={chip.id}
                                        onClick={() => setStatusFilter(chip.id)}
                                        className={`rounded-full px-3 py-1 text-[11px] font-bold transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] ${statusFilter === chip.id
                                            ? "bg-white/15 text-white border border-white/25 shadow-xs"
                                            : "text-stone-400 hover:text-stone-200 hover:bg-white/5 border border-transparent"
                                            }`}
                                    >
                                        {chip.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* RESULTS HEADER */}
                    <div className="flex items-center justify-between text-xs text-stone-400 px-1">
                        <div className="flex items-center gap-2">
                            <span>Mostrando</span>
                            <span className="font-bold text-lime-300">
                                {reservasFiltradas.length}
                            </span>
                            <span>de {telemetria.total} reservas programadas</span>
                            {(searchQuery || timeFilter !== "todas" || statusFilter !== "todos") && (
                                <button
                                    onClick={() => {
                                        setSearchQuery("");
                                        setTimeFilter("todas");
                                        setStatusFilter("todos");
                                    }}
                                    className="ml-2 text-[11px] font-bold text-lime-400 hover:underline"
                                >
                                    (Restablecer filtros)
                                </button>
                            )}
                        </div>
                    </div>

                    {/* CONTENT: MASTER TABLE OR BENTO CARDS */}
                    {reservasFiltradas.length === 0 ? (
                        /* LUXURY EMPTY STATE */
                        <div className="relative rounded-3xl bg-linear-to-b from-white/4 to-white/1 p-1 ring-1 ring-white/10 my-4">
                            <div className="rounded-[calc(1.5rem-0.25rem)] bg-stone-950/90 py-16 px-6 text-center border border-white/5 flex flex-col items-center justify-center space-y-4">
                                <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-lime-400/10 border border-lime-400/20 text-lime-300 shadow-[0_0_20px_rgba(163,230,53,0.15)]">
                                    <CalendarDaysIcon className="h-8 w-8" />
                                </div>
                                <div className="space-y-1 max-w-md">
                                    <h3 className="text-lg font-black text-white">
                                        No se encontraron reservas programadas
                                    </h3>
                                    <p className="text-xs text-stone-400">
                                        No hay registros que coincidan con la búsqueda &quot;{searchQuery}&quot; o los filtros activos.
                                    </p>
                                </div>
                                <button
                                    onClick={() => {
                                        setSearchQuery("");
                                        setTimeFilter("todas");
                                        setStatusFilter("todos");
                                    }}
                                    className="rounded-full bg-white/5 hover:bg-white/10 border border-white/10 px-5 py-2 text-xs font-bold text-stone-200 transition-all duration-300"
                                >
                                    Limpiar todos los filtros
                                </button>
                            </div>
                        </div>
                    ) : viewMode === "table" ? (
                        /* MASTER TABLE VIEW (DOUBLE-BEZEL HIGH-DENSITY) */
                        <div className="overflow-x-auto rounded-3xl bg-linear-to-b from-white/4 to-white/1 p-1 ring-1 ring-white/10">
                            <div className="overflow-hidden rounded-[calc(1.5rem-0.25rem)] bg-stone-950/95 border border-white/5">
                                <table className="w-full text-left text-xs text-stone-300">
                                    <thead className="bg-stone-900/90 text-[10px] uppercase tracking-wider text-stone-400 border-b border-white/10 font-black">
                                        <tr>
                                            <th className="px-4 py-4">Habitación</th>
                                            <th className="px-4 py-4">Huésped Reservante</th>
                                            <th className="px-4 py-4">Fechas & Itinerario</th>
                                            <th className="px-4 py-4">Llegada</th>
                                            <th className="px-4 py-4">Estado & Servicios</th>
                                            <th className="px-4 py-4">Total Acordado</th>
                                            <th className="px-4 py-4">Saldo Pendiente</th>
                                            <th className="px-4 py-4 text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {reservasFiltradas.map((reserva) => {
                                            const fechaEntrada = new Date(reserva.fechaEntrada);
                                            const fechaSalida = new Date(reserva.fechaSalida);
                                            const diffDiasLlegada = differenceInCalendarDays(fechaEntrada, hoy);
                                            const noches = Math.max(1, differenceInCalendarDays(fechaSalida, fechaEntrada));

                                            const fechaEntradaNormlzd = new Date(reserva.fechaEntrada);
                                            const fechaSalidaNormlzd = new Date(reserva.fechaSalida);
                                            const duracion = Math.ceil((fechaSalidaNormlzd.getTime() - fechaEntradaNormlzd.getTime()) / (1000 * 60 * 60 * 24));
                                            const precio = Number(reserva.precioAcordado) * duracion || 0;
                                            const adelanto = Number(reserva.adelanto) || 0;
                                            const saldo = Math.max(0, precio - adelanto);

                                            const isLlegaHoy = isToday(fechaEntrada);
                                            const isLlegaManana = isTomorrow(fechaEntrada);

                                            return (
                                                <tr
                                                    key={reserva.id}
                                                    className="hover:bg-white/4 transition-colors duration-200 group"
                                                >
                                                    {/* Habitación */}
                                                    <td className="px-4 py-4 font-bold">
                                                        <div className="flex items-center gap-2.5">
                                                            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-400/10 border border-lime-400/25 text-lime-300 font-black text-xs shadow-inner shrink-0">
                                                                {reserva.habitacion?.numero || "?"}
                                                            </span>
                                                            <div>
                                                                <span className="block font-bold text-white group-hover:text-lime-200 transition-colors">
                                                                    Hab. {reserva.habitacion?.numero}
                                                                </span>
                                                                <span className="text-[10px] text-stone-400 font-normal">
                                                                    {reserva.habitacion?.tipoHabitacion?.nombre || "Estándar"}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Huésped */}
                                                    <td className="px-4 py-4">
                                                        <div className="space-y-0.5 max-w-[220px]">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-bold text-white truncate block">
                                                                    {reserva.clienteReservante?.nombreCompleto || "Sin Nombre Registrado"}
                                                                </span>
                                                                {reserva.clienteReservante?.agenciaViaje && (
                                                                    <span className="rounded-full bg-stone-800 px-1.5 py-0.2 text-[9px] font-bold text-lime-300 border border-white/5 shrink-0">
                                                                        {reserva.clienteReservante.agenciaViaje}
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="flex flex-wrap items-center gap-2 text-[10px] text-stone-400">
                                                                {reserva.clienteReservante?.numeroDocumento && (
                                                                    <span>Doc: {reserva.clienteReservante.numeroDocumento}</span>
                                                                )}
                                                                {reserva.clienteReservante?.telefono && (
                                                                    <a
                                                                        href={`https://wa.me/${reserva.clienteReservante.telefono.replace(/\D/g, "")}`}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="text-emerald-400 hover:underline font-semibold flex items-center gap-1"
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
                                                    <td className="px-4 py-4">
                                                        <div className="space-y-0.5">
                                                            <span className="font-semibold text-stone-200 block">
                                                                {format(fechaEntrada, "dd MMM", { locale: es })} → {format(fechaSalida, "dd MMM yyyy", { locale: es })}
                                                            </span>
                                                            <span className="text-[10px] text-stone-400">
                                                                {noches} {noches === 1 ? "noche" : "noches"} ({format(fechaEntrada, "hh:mm a", { locale: es })})
                                                            </span>
                                                        </div>
                                                    </td>

                                                    {/* Llegada Countdown */}
                                                    <td className="px-4 py-4">
                                                        {isLlegaHoy ? (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-black text-emerald-300 shadow-[0_0_8px_rgba(16,185,129,0.2)]">
                                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                                                                HOY
                                                            </span>
                                                        ) : isLlegaManana ? (
                                                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                                                                Mañana
                                                            </span>
                                                        ) : (
                                                            <span className="text-[11px] font-semibold text-stone-300">
                                                                En {diffDiasLlegada} días
                                                            </span>
                                                        )}
                                                    </td>

                                                    {/* Estado & Servicios */}
                                                    <td className="px-4 py-4">
                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                            {reserva.estado === "no-confirmado" ? (
                                                                <span className="rounded-full bg-amber-400/10 border border-amber-400/25 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                                                                    Por Confirmar
                                                                </span>
                                                            ) : (
                                                                <span className="rounded-full bg-emerald-400/10 border border-emerald-400/25 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                                                    Confirmada
                                                                </span>
                                                            )}
                                                            {reserva.isReingreso && (
                                                                <span className="rounded-full bg-purple-400/15 border border-purple-400/30 px-2.5 py-0.5 text-[10px] font-bold text-purple-300">
                                                                    VIP
                                                                </span>
                                                            )}
                                                            {(reserva.horaRecojo || reserva.recojo) && (
                                                                <span className="rounded-full bg-sky-400/15 border border-sky-400/30 px-2.5 py-0.5 text-[10px] font-bold text-sky-300 flex items-center gap-1">
                                                                    <TruckIcon size={11} />
                                                                    {reserva.horaRecojo ? format(new Date(reserva.horaRecojo.toString()), "hh:mm a", { locale: es }) : "Recojo"}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>

                                                    {/* Precio Total */}
                                                    <td className="px-4 py-4 font-bold text-white">
                                                        S/ {precio.toFixed(2)}
                                                    </td>

                                                    {/* Saldo Pendiente */}
                                                    <td className="px-4 py-4">
                                                        {saldo > 0 ? (
                                                            <div className="space-y-0.5">
                                                                <span className="font-bold text-amber-400 block">
                                                                    S/ {saldo.toFixed(2)}
                                                                </span>
                                                                <span className="text-[9px] text-stone-400 block">
                                                                    Adelanto: S/ {adelanto.toFixed(2)}
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <span className="font-bold text-emerald-400 text-[11px] bg-emerald-400/10 border border-emerald-400/20 px-2 py-0.5 rounded-full inline-block">
                                                                Liquidado 100%
                                                            </span>
                                                        )}
                                                    </td>

                                                    {/* Acciones */}
                                                    <td className="px-4 py-4 text-right">
                                                        <div className="flex items-center justify-end gap-2">
                                                            {/* Copy Details Button */}
                                                            <button
                                                                onClick={() => handleCopyDetails(reserva)}
                                                                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white transition-colors"
                                                                title="Copiar Ficha de Reserva"
                                                            >
                                                                {copiedId === reserva.id ? (
                                                                    <CheckIcon className="h-4 w-4 text-emerald-400" />
                                                                ) : (
                                                                    <DocumentDuplicateIcon className="h-4 w-4" />
                                                                )}
                                                            </button>

                                                            {/* Manage Button */}
                                                            <Link
                                                                href={`/dashboard/reservas/edit?id=${reserva.id}&room=${reserva.habitacionId}`}
                                                                className="group/btn inline-flex items-center gap-1.5 rounded-full bg-lime-400/10 hover:bg-lime-400 hover:text-stone-950 border border-lime-400/30 px-3 py-1 text-xs font-bold text-lime-300 transition-all duration-300"
                                                            >
                                                                <span>Gestionar</span>
                                                                <span className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
                                                                    ↗
                                                                </span>
                                                            </Link>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ) : (
                        /* BENTO CARDS GRID VIEW */
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {reservasFiltradas.map((reserva) => {
                                const fechaEntrada = new Date(reserva.fechaEntrada);
                                const fechaSalida = new Date(reserva.fechaSalida);
                                const diffDiasLlegada = differenceInCalendarDays(fechaEntrada, hoy);
                                const noches = Math.max(
                                    1,
                                    differenceInCalendarDays(fechaSalida, fechaEntrada)
                                );
                                const fechaEntradaNormlzd = new Date(reserva.fechaEntrada);
                                const fechaSalidaNormlzd = new Date(reserva.fechaSalida);
                                const duracion = Math.ceil((fechaSalidaNormlzd.getTime() - fechaEntradaNormlzd.getTime()) / (1000 * 60 * 60 * 24));

                                const precio = Number(reserva.precioAcordado) * duracion || 0;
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
                                        className="group relative rounded-3xl bg-linear-to-b from-white/6 to-white/1 p-1 ring-1 ring-white/10 hover:ring-lime-400/40 shadow-xl hover:shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] hover:-translate-y-1 flex flex-col"
                                    >
                                        <div className="relative flex flex-1 flex-col justify-between rounded-[calc(1.5rem-0.25rem)] bg-gradient-to-b from-stone-900/95 via-zinc-950/98 to-black p-5 border border-white/5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] space-y-4">

                                            {/* Room & Countdown */}
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-lime-400/10 border border-lime-400/25 text-lime-300 font-black text-sm shadow-inner shrink-0">
                                                        {reserva.habitacion?.numero || "?"}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <span className="text-[10px] font-black uppercase tracking-wider text-lime-400 block">
                                                            Habitación {reserva.habitacion?.numero}
                                                        </span>
                                                        <span className="text-xs font-bold text-stone-200 truncate block">
                                                            {reserva.habitacion?.tipoHabitacion?.nombre || "Estándar"}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="shrink-0">
                                                    {isLlegaHoy ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                                                            <span>Llega Hoy</span>
                                                        </span>
                                                    ) : isLlegaManana ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-amber-300">
                                                            <ClockIcon className="h-3 w-3" />
                                                            <span>Llega Mañana</span>
                                                        </span>
                                                    ) : diffDiasLlegada > 1 ? (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-800/80 border border-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-300">
                                                            <span>En {diffDiasLlegada} días</span>
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-purple-300">
                                                            <span>En Estadía</span>
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Guest Identity */}
                                            <div className="space-y-1.5 rounded-2xl bg-white/2 p-3 border border-white/5">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
                                                        Huésped Reservante
                                                    </span>
                                                    {reserva.clienteReservante?.agenciaViaje && (
                                                        <span className="rounded-full bg-stone-800 px-2 py-0.5 text-[9px] font-bold text-lime-300 border border-white/5">
                                                            {reserva.clienteReservante.agenciaViaje}
                                                        </span>
                                                    )}
                                                </div>

                                                <h4 className="text-sm font-black text-white leading-snug group-hover:text-lime-200 transition-colors duration-300">
                                                    {reserva.clienteReservante?.nombreCompleto || "Sin Nombre Registrado"}
                                                </h4>

                                                <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-stone-400 font-medium">
                                                    {reserva.clienteReservante?.numeroDocumento && (
                                                        <span className="flex items-center gap-1">
                                                            <IdentificationIcon className="h-3.5 w-3.5 text-stone-500" />
                                                            <span>Doc: {reserva.clienteReservante.numeroDocumento}</span>
                                                        </span>
                                                    )}
                                                    {reserva.clienteReservante?.telefono && (
                                                        <a
                                                            href={`https://wa.me/${reserva.clienteReservante.telefono.replace(/\D/g, "")}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="flex items-center gap-1 text-emerald-400 hover:underline font-semibold"
                                                            title="Abrir WhatsApp"
                                                        >
                                                            <PhoneIcon className="h-3.5 w-3.5" />
                                                            <span>{reserva.clienteReservante.telefono}</span>
                                                        </a>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Stay Dates */}
                                            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-stone-900/60 p-2.5 border border-white/5 text-xs">
                                                <div className="space-y-0.5">
                                                    <span className="text-[9px] font-bold uppercase tracking-wider text-stone-400 block">
                                                        Check-In
                                                    </span>
                                                    <span className="font-bold text-stone-200 block text-[11px]">
                                                        {format(fechaEntrada, "dd MMM yyyy", { locale: es })}
                                                    </span>
                                                    <span className="text-[10px] text-lime-400/80 font-medium block">
                                                        {format(fechaEntrada, "hh:mm a", { locale: es })}
                                                    </span>
                                                </div>

                                                <div className="space-y-0.5 border-l border-white/5 pl-2.5">
                                                    <span className="text-[9px] font-bold uppercase tracking-wider text-stone-400 block">
                                                        Check-Out ({noches} {noches === 1 ? "noche" : "noches"})
                                                    </span>
                                                    <span className="font-bold text-stone-200 block text-[11px]">
                                                        {format(fechaSalida, "dd MMM yyyy", { locale: es })}
                                                    </span>
                                                    <span className="text-[10px] text-stone-400 font-medium block">
                                                        {format(fechaSalida, "hh:mm a", { locale: es })}
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Status Chips */}
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {isPendiente ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/10 border border-amber-400/25 px-2.5 py-0.5 text-[10px] font-bold text-amber-300">
                                                        <ClockIcon className="h-3 w-3" />
                                                        <span>Por Confirmar</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 border border-emerald-400/25 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                                                        <CheckCircleIcon className="h-3 w-3" />
                                                        <span>Confirmada</span>
                                                    </span>
                                                )}

                                                {isReingreso && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-purple-400/15 border border-purple-400/30 px-2.5 py-0.5 text-[10px] font-bold text-purple-300">
                                                        <SparklesIcon className="h-3 w-3 text-lime-300" />
                                                        <span>Huésped VIP</span>
                                                    </span>
                                                )}

                                                {hasRecojo && (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-400/15 border border-sky-400/30 px-2.5 py-0.5 text-[10px] font-bold text-sky-300">
                                                        <TruckIcon size={12} />
                                                        <span>
                                                            Recojo{" "}
                                                            {reserva.horaRecojo
                                                                ? format(new Date(reserva.horaRecojo.toString()), "hh:mm a", { locale: es })
                                                                : ""}
                                                        </span>
                                                    </span>
                                                )}
                                            </div>

                                            {/* Special Notes */}
                                            {reserva.observacion && (
                                                <div className="rounded-xl bg-lime-400/5 p-2 border border-lime-400/15 text-[11px] text-lime-200/90 flex items-start gap-2">
                                                    <ChatBubbleLeftRightIcon className="h-3.5 w-3.5 text-lime-400 shrink-0 mt-0.5" />
                                                    <span className="italic line-clamp-2">
                                                        &quot;{reserva.observacion}&quot;
                                                    </span>
                                                </div>
                                            )}

                                            {/* Financial Ledger */}
                                            <div className="space-y-2 rounded-2xl bg-black/40 p-3 border border-white/5">
                                                <div className="flex items-center justify-between text-xs font-bold">
                                                    <span className="text-stone-400">Total Acordado:</span>
                                                    <span className="text-white text-sm">
                                                        S/ {precio.toFixed(2)}
                                                    </span>
                                                </div>

                                                <div className="space-y-1">
                                                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-900 border border-white/5">
                                                        <div
                                                            className={`h-full rounded-full transition-all duration-700 ease-out ${saldo === 0
                                                                ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                                                                : "bg-linear-to-r from-lime-400 via-lime-300 to-emerald-400"
                                                                }`}
                                                            style={{ width: `${porcentajePago}%` }}
                                                        />
                                                    </div>
                                                    <div className="flex justify-between text-[10px] font-semibold text-stone-400">
                                                        <span>Adelanto: S/ {adelanto.toFixed(2)}</span>
                                                        <span className={saldo > 0 ? "text-amber-400 font-bold" : "text-emerald-400"}>
                                                            {saldo > 0 ? `Pendiente: S/ ${saldo.toFixed(2)}` : "Pagado 100%"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Bottom Action Bar */}
                                            <div className="flex items-center justify-between pt-2 border-t border-white/5 gap-2">
                                                <span className="text-[10px] font-medium text-stone-400 truncate max-w-[130px]" title={reserva.userReservante?.name || "Sistema"}>
                                                    Reg. por: {reserva.userReservante?.name || "Admin"}
                                                </span>

                                                <div className="flex items-center gap-2">
                                                    <button
                                                        onClick={() => handleCopyDetails(reserva)}
                                                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-stone-300 hover:text-white transition-all duration-300 active:scale-95"
                                                        title="Copiar Ficha de Reserva"
                                                    >
                                                        {copiedId === reserva.id ? (
                                                            <CheckIcon className="h-4 w-4 text-emerald-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="h-4 w-4" />
                                                        )}
                                                    </button>

                                                    <Link
                                                        href={`/dashboard/reservas/edit?id=${reserva.id}&room=${reserva.habitacionId}`}
                                                        className="group/btn inline-flex items-center gap-2 rounded-full bg-white/5 hover:bg-lime-400 hover:text-stone-950 border border-white/10 hover:border-lime-400 px-3.5 py-1.5 text-xs font-bold text-stone-200 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98]"
                                                    >
                                                        <span>Gestionar</span>
                                                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 group-hover/btn:bg-stone-950/20 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
                                                            ↗
                                                        </span>
                                                    </Link>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
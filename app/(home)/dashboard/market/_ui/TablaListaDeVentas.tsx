'use client';

import React, { useState, useMemo, useCallback, useEffect } from "react";
import Link from "next/link";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { Venta } from "@/interfaces";
import formatPrice from "@/lib/format-price";

export type PaymentFilterKey = "all" | "efectivo" | "yape" | "tarjeta" | "transferencia";
type SortField = "fecha" | "monto" | "unidades" | "responsable";
type SortDirection = "asc" | "desc";

export const paymentOptions: { name: string; uid: PaymentFilterKey }[] = [
    { name: "Todos los canales", uid: "all" },
    { name: "Efectivo", uid: "efectivo" },
    { name: "Yape / Plin", uid: "yape" },
    { name: "Tarjeta", uid: "tarjeta" },
    { name: "Transferencia", uid: "transferencia" },
];

export interface ChannelStyle {
    key: PaymentFilterKey;
    label: string;
    dotBg: string;
    badgeCls: string;
    filterActiveCls: string;
    barBg: string;
}

export const CHANNEL_CONFIG: Record<
    PaymentFilterKey,
    { name: string; dotBg: string; filterActiveCls: string; barBg: string }
> = {
    all: {
        name: "Todos los canales",
        dotBg: "bg-zinc-500",
        filterActiveCls: "bg-zinc-100 border-zinc-900 text-zinc-950",
        barBg: "bg-zinc-500",
    },
    efectivo: {
        name: "Efectivo",
        dotBg: "bg-emerald-600",
        filterActiveCls: "bg-emerald-50 border-emerald-600 text-zinc-950",
        barBg: "bg-emerald-600",
    },
    yape: {
        name: "Yape / Plin",
        dotBg: "bg-teal-600",
        filterActiveCls: "bg-teal-50 border-teal-600 text-zinc-950",
        barBg: "bg-teal-600",
    },
    tarjeta: {
        name: "Tarjeta",
        dotBg: "bg-sky-600",
        filterActiveCls: "bg-sky-50 border-sky-600 text-zinc-950",
        barBg: "bg-sky-600",
    },
    transferencia: {
        name: "Transferencia",
        dotBg: "bg-amber-600",
        filterActiveCls: "bg-amber-50 border-amber-600 text-zinc-950",
        barBg: "bg-amber-600",
    },
};

function matchPaymentChannel(nombreTipo: string, channel: PaymentFilterKey): boolean {
    if (channel === "all") return true;
    const lower = (nombreTipo || "").toLowerCase();
    if (channel === "efectivo") return lower.includes("efectivo") || lower.includes("cash") || lower.includes("contado");
    if (channel === "yape") return lower.includes("yape") || lower.includes("plin") || lower.includes("billetera");
    if (channel === "tarjeta") return lower.includes("tarjeta") || lower.includes("card") || lower.includes("pos");
    if (channel === "transferencia") return lower.includes("transfer") || lower.includes("banco") || lower.includes("bcp") || lower.includes("depósito") || lower.includes("deposito");
    return false;
}

export function getPaymentChannelStyle(nombreTipo: string): ChannelStyle {
    if (matchPaymentChannel(nombreTipo, "efectivo")) {
        return {
            key: "efectivo",
            label: nombreTipo || "Efectivo",
            dotBg: "bg-emerald-600",
            badgeCls: "bg-emerald-50 text-emerald-800 border-emerald-200",
            filterActiveCls: CHANNEL_CONFIG.efectivo.filterActiveCls,
            barBg: "bg-emerald-600",
        };
    }
    if (matchPaymentChannel(nombreTipo, "yape")) {
        return {
            key: "yape",
            label: nombreTipo || "Yape / Plin",
            dotBg: "bg-teal-600",
            badgeCls: "bg-teal-50 text-teal-800 border-teal-200",
            filterActiveCls: CHANNEL_CONFIG.yape.filterActiveCls,
            barBg: "bg-teal-600",
        };
    }
    if (matchPaymentChannel(nombreTipo, "tarjeta")) {
        return {
            key: "tarjeta",
            label: nombreTipo || "Tarjeta",
            dotBg: "bg-sky-600",
            badgeCls: "bg-sky-50 text-sky-800 border-sky-200",
            filterActiveCls: CHANNEL_CONFIG.tarjeta.filterActiveCls,
            barBg: "bg-sky-600",
        };
    }
    if (matchPaymentChannel(nombreTipo, "transferencia")) {
        return {
            key: "transferencia",
            label: nombreTipo || "Transferencia",
            dotBg: "bg-amber-600",
            badgeCls: "bg-amber-50 text-amber-800 border-amber-200",
            filterActiveCls: CHANNEL_CONFIG.transferencia.filterActiveCls,
            barBg: "bg-amber-600",
        };
    }
    return {
        key: "all",
        label: nombreTipo || "Otro",
        dotBg: "bg-zinc-500",
        badgeCls: "bg-zinc-100 text-zinc-800 border-zinc-200",
        filterActiveCls: CHANNEL_CONFIG.all.filterActiveCls,
        barBg: "bg-zinc-500",
    };
}

function getItemsFromVenta(venta: Venta) {
    if (venta.productoVenta && venta.productoVenta.length > 0) {
        return venta.productoVenta;
    }
    if (venta.adicional && venta.adicional.length > 0) {
        return venta.adicional;
    }
    return [];
}

function getUnidadesVenta(venta: Venta): number {
    const items = getItemsFromVenta(venta);
    return items.reduce((acc, item) => acc + (Number(item.cantidad) || 0), 0);
}

function formatComprobanteCodigo(venta: Venta): string {
    const serie = venta.comprobantePago?.tipoComprobantePago?.serie;
    const numero = venta.comprobantePago?.numero;
    if (serie && numero) {
        return `${serie}-${String(numero).padStart(6, "0")}`;
    }
    if (serie) {
        return `${serie}-${String(venta.id).padStart(6, "0")}`;
    }
    return `#${String(venta.id).padStart(6, "0")}`;
}

const TablaListaDeVentas = ({ ventas }: { ventas: Venta[] }) => {
    const router = useRouter();

    const [filterValue, setFilterValue] = useState("");
    const [paymentFilter, setPaymentFilter] = useState<PaymentFilterKey>("all");
    const [lugarFilter, setLugarFilter] = useState<string>("all");
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [viewMode, setViewMode] = useState<"table" | "grid">("table");
    const [sortField, setSortField] = useState<SortField>("fecha");
    const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
    const [page, setPage] = useState(1);
    const [selectedVenta, setSelectedVenta] = useState<Venta | null>(null);

    // Close detail modal on Escape
    useEffect(() => {
        if (!selectedVenta) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setSelectedVenta(null);
        };
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [selectedVenta]);

    // Extract distinct points of sale (lugares) present in data
    const lugaresDisponibles = useMemo(() => {
        const set = new Set<string>();
        ventas.forEach((v) => {
            if (v.lugarVenta?.nombre) {
                set.add(v.lugarVenta.nombre);
            }
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b, "es"));
    }, [ventas]);

    // Global and channel metrics (reconciled from rows)
    const stats = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        let totalMonto = 0;
        let montoHoy = 0;
        let ventasHoy = 0;
        let totalUnidades = 0;

        const countsByChannel: Record<PaymentFilterKey, { count: number; monto: number }> = {
            all: { count: ventas.length, monto: 0 },
            efectivo: { count: 0, monto: 0 },
            yape: { count: 0, monto: 0 },
            tarjeta: { count: 0, monto: 0 },
            transferencia: { count: 0, monto: 0 },
        };

        ventas.forEach((v) => {
            const monto = Number(v.comprobantePago?.monto || 0);
            const unidades = getUnidadesVenta(v);
            totalMonto += monto;
            totalUnidades += unidades;
            countsByChannel.all.monto += monto;

            const d = new Date(v.createdAt);
            const dDay = new Date(d);
            dDay.setHours(0, 0, 0, 0);
            if (dDay.getTime() === today.getTime()) {
                ventasHoy += 1;
                montoHoy += monto;
            }

            const tipoNombre = v.tipoDePago?.nombre || "";
            if (matchPaymentChannel(tipoNombre, "efectivo")) {
                countsByChannel.efectivo.count += 1;
                countsByChannel.efectivo.monto += monto;
            } else if (matchPaymentChannel(tipoNombre, "yape")) {
                countsByChannel.yape.count += 1;
                countsByChannel.yape.monto += monto;
            } else if (matchPaymentChannel(tipoNombre, "tarjeta")) {
                countsByChannel.tarjeta.count += 1;
                countsByChannel.tarjeta.monto += monto;
            } else if (matchPaymentChannel(tipoNombre, "transferencia")) {
                countsByChannel.transferencia.count += 1;
                countsByChannel.transferencia.monto += monto;
            }
        });

        const ticketPromedio = ventas.length > 0 ? totalMonto / ventas.length : 0;

        const pctEfectivo = totalMonto > 0 ? Math.round((countsByChannel.efectivo.monto / totalMonto) * 100) : 0;
        const pctYape = totalMonto > 0 ? Math.round((countsByChannel.yape.monto / totalMonto) * 100) : 0;
        const pctTarjeta = totalMonto > 0 ? Math.round((countsByChannel.tarjeta.monto / totalMonto) * 100) : 0;
        const pctTransferencia = totalMonto > 0 ? Math.round((countsByChannel.transferencia.monto / totalMonto) * 100) : 0;

        const channelsBreakdown = [
            {
                key: "efectivo" as PaymentFilterKey,
                name: "Efectivo",
                shortName: "Efec.",
                monto: countsByChannel.efectivo.monto,
                count: countsByChannel.efectivo.count,
                pct: pctEfectivo,
                barBg: CHANNEL_CONFIG.efectivo.barBg,
                dotBg: CHANNEL_CONFIG.efectivo.dotBg,
            },
            {
                key: "yape" as PaymentFilterKey,
                name: "Yape / Plin",
                shortName: "Yape/Plin",
                monto: countsByChannel.yape.monto,
                count: countsByChannel.yape.count,
                pct: pctYape,
                barBg: CHANNEL_CONFIG.yape.barBg,
                dotBg: CHANNEL_CONFIG.yape.dotBg,
            },
            {
                key: "tarjeta" as PaymentFilterKey,
                name: "Tarjeta",
                shortName: "Tarjeta",
                monto: countsByChannel.tarjeta.monto,
                count: countsByChannel.tarjeta.count,
                pct: pctTarjeta,
                barBg: CHANNEL_CONFIG.tarjeta.barBg,
                dotBg: CHANNEL_CONFIG.tarjeta.dotBg,
            },
            {
                key: "transferencia" as PaymentFilterKey,
                name: "Transferencia",
                shortName: "Transf.",
                monto: countsByChannel.transferencia.monto,
                count: countsByChannel.transferencia.count,
                pct: pctTransferencia,
                barBg: CHANNEL_CONFIG.transferencia.barBg,
                dotBg: CHANNEL_CONFIG.transferencia.dotBg,
            },
        ];

        return {
            totalOperaciones: ventas.length,
            totalMonto,
            ventasHoy,
            montoHoy,
            ticketPromedio,
            totalUnidades,
            countsByChannel,
            channelsBreakdown,
        };
    }, [ventas]);

    // Filter items by search, payment channel, and point of sale
    const filteredItems = useMemo(() => {
        const query = filterValue.trim().toLowerCase();

        return ventas.filter((v) => {
            if (paymentFilter !== "all" && !matchPaymentChannel(v.tipoDePago?.nombre || "", paymentFilter)) {
                return false;
            }

            if (lugarFilter !== "all" && (v.lugarVenta?.nombre || "") !== lugarFilter) {
                return false;
            }

            if (query) {
                const codigo = formatComprobanteCodigo(v).toLowerCase();
                const itemsText = getItemsFromVenta(v)
                    .map((i) => i.producto?.nombre || "")
                    .join(" ")
                    .toLowerCase();

                const matches =
                    (v.cliente || "cliente general").toLowerCase().includes(query) ||
                    (v.user?.name || "").toLowerCase().includes(query) ||
                    (v.tipoDePago?.nombre || "").toLowerCase().includes(query) ||
                    (v.numeroDocument || "").toLowerCase().includes(query) ||
                    (v.comprobantePago?.tipoComprobantePago?.nombre || "").toLowerCase().includes(query) ||
                    (v.lugarVenta?.nombre || "").toLowerCase().includes(query) ||
                    codigo.includes(query) ||
                    itemsText.includes(query);

                if (!matches) return false;
            }

            return true;
        });
    }, [ventas, filterValue, paymentFilter, lugarFilter]);

    // Sort all filtered items before slicing so sorting applies across the full dataset
    const sortedFilteredItems = useMemo(() => {
        return [...filteredItems].sort((a, b) => {
            let cmp = 0;
            if (sortField === "monto") {
                cmp = (a.comprobantePago?.monto || 0) - (b.comprobantePago?.monto || 0);
            } else if (sortField === "unidades") {
                cmp = getUnidadesVenta(a) - getUnidadesVenta(b);
            } else if (sortField === "responsable") {
                cmp = (a.user?.name || "").localeCompare(b.user?.name || "", "es");
            } else {
                cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
            }
            return sortDirection === "desc" ? -cmp : cmp;
        });
    }, [filteredItems, sortField, sortDirection]);

    const pages = Math.ceil(sortedFilteredItems.length / rowsPerPage) || 1;

    useEffect(() => {
        if (page > pages) {
            setPage(1);
        }
    }, [page, pages]);

    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return sortedFilteredItems.slice(start, start + rowsPerPage);
    }, [page, sortedFilteredItems, rowsPerPage]);

    // Reconciled totals for current view and page
    const viewTotals = useMemo(() => {
        const filteredSum = sortedFilteredItems.reduce((acc, v) => acc + Number(v.comprobantePago?.monto || 0), 0);
        const filteredUnits = sortedFilteredItems.reduce((acc, v) => acc + getUnidadesVenta(v), 0);
        const pageSum = paginatedItems.reduce((acc, v) => acc + Number(v.comprobantePago?.monto || 0), 0);
        const pageUnits = paginatedItems.reduce((acc, v) => acc + getUnidadesVenta(v), 0);
        return { filteredSum, filteredUnits, pageSum, pageUnits };
    }, [sortedFilteredItems, paginatedItems]);

    const formatFecha = useCallback((date: Date | string) => {
        const d = new Date(date);
        return d.toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    }, []);

    const formatHora = useCallback((date: Date | string) => {
        const d = new Date(date);
        return d.toLocaleTimeString("es-PE", {
            hour: "2-digit",
            minute: "2-digit",
        });
    }, []);

    const handleSort = (field: SortField) => {
        if (sortField === field) {
            setSortDirection((prev) => (prev === "desc" ? "asc" : "desc"));
        } else {
            setSortField(field);
            setSortDirection("desc");
        }
    };

    const hasActiveFilters = filterValue.trim() !== "" || paymentFilter !== "all" || lugarFilter !== "all";

    const resetFilters = () => {
        setFilterValue("");
        setPaymentFilter("all");
        setLugarFilter("all");
        setPage(1);
    };

    return (
        <div className="w-full space-y-6 pb-12">
            {/* 1. HEADER & BREADCRUMB (Light flat style: noun h1, factual finding line, primary CTA) */}
            <header className="space-y-3 border-b border-zinc-200 pb-5">
                <nav aria-label="Migas de pan" className="flex items-center gap-1.5 text-xs text-zinc-600">
                    <Link href="/dashboard" className="hover:text-zinc-950 transition-colors">
                        Dashboard
                    </Link>
                    <span className="text-zinc-400">/</span>
                    <span className="text-zinc-900 font-medium">Ventas comerciales</span>
                </nav>

                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Registro de ventas comerciales
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed tabular-nums">
                            {stats.totalOperaciones > 0 ? (
                                <>
                                    Recaudación acumulada de{" "}
                                    <span className="text-zinc-950 font-medium">{formatPrice(stats.totalMonto)}</span> en{" "}
                                    <span className="text-zinc-950 font-medium">{stats.totalOperaciones}</span>{" "}
                                    {stats.totalOperaciones === 1 ? "operación" : "operaciones"} · Hoy:{" "}
                                    <span className="text-zinc-950 font-medium">{stats.ventasHoy}</span>{" "}
                                    {stats.ventasHoy === 1 ? "venta" : "ventas"} ({formatPrice(stats.montoHoy)}).
                                </>
                            ) : (
                                "Sin operaciones comerciales registradas hasta el momento."
                            )}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Link
                            href="/dashboard/market/products"
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 border border-zinc-300 text-xs font-medium transition-colors"
                        >
                            <Icon icon="solar:box-linear" width={15} className="text-zinc-500" />
                            <span>Inventario</span>
                        </Link>

                        <Link
                            href="/dashboard/market/reporte"
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 border border-zinc-300 text-xs font-medium transition-colors"
                        >
                            <Icon icon="solar:chart-square-linear" width={15} className="text-zinc-500" />
                            <span>Reporte de ventas</span>
                        </Link>

                        <button
                            type="button"
                            onClick={() => router.push("/dashboard/market/venta")}
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                        >
                            <Icon icon="solar:add-circle-linear" width={16} />
                            <span>Nueva venta</span>
                        </button>
                    </div>
                </div>
            </header>

            {/* 2. DIVIDED EXECUTIVE LEDGER STRIP (One flat container split by 1px hairlines, lead figure first) */}
            <section
                aria-label="Indicadores principales de ventas"
                className="bg-white border border-zinc-200 rounded-xl overflow-hidden divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
            >
                {/* Cell 1: Lead Answer Figure */}
                <div className="p-4 sm:p-5 flex flex-col justify-between space-y-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Recaudación acumulada
                    </span>
                    <div className="text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                        {formatPrice(stats.totalMonto)}
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        Hoy: <span className="text-zinc-950 font-medium">{formatPrice(stats.montoHoy)}</span> en{" "}
                        {stats.ventasHoy} {stats.ventasHoy === 1 ? "operación" : "operaciones"}
                    </p>
                </div>

                {/* Cell 2: Operaciones y unidades */}
                <div className="p-4 sm:p-5 flex flex-col justify-between space-y-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Operaciones emitidas
                    </span>
                    <div className="flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {stats.totalOperaciones}
                        </span>
                        <span className="text-xs text-zinc-600">comprobantes</span>
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        <span className="text-zinc-950 font-medium">{stats.totalUnidades}</span>{" "}
                        {stats.totalUnidades === 1 ? "unidad despachada" : "unidades despachadas"}
                    </p>
                </div>

                {/* Cell 3: Ticket promedio */}
                <div className="p-4 sm:p-5 flex flex-col justify-between space-y-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Ticket promedio
                    </span>
                    <div className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                        {formatPrice(stats.ticketPromedio)}
                    </div>
                    <p className="text-xs text-zinc-600">
                        Importe medio por comprobante emitido
                    </p>
                </div>

                {/* Cell 4: Composición por canal de cobro (Parco, distintivo y proporcional) */}
                <div className="p-4 sm:p-5 flex flex-col justify-between space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-zinc-600">
                            Composición por canal
                        </span>
                        <span className="text-xs text-zinc-600 tabular-nums truncate">
                            {stats.channelsBreakdown
                                .filter((ch) => ch.monto > 0)
                                .map((ch) => `${ch.shortName} ${ch.pct}%`)
                                .join(" · ") || "Sin operaciones"}
                        </span>
                    </div>

                    {/* Proportional 6px progress bar across all 4 channels with true ratio (no stub at zero) */}
                    <div className="h-2 w-full rounded-full bg-zinc-100 overflow-hidden flex">
                        {stats.channelsBreakdown.map((ch) =>
                            ch.pct > 0 ? (
                                <div
                                    key={ch.key}
                                    className={`h-full ${ch.barBg}`}
                                    style={{ width: `${ch.pct}%` }}
                                    title={`${ch.name}: ${formatPrice(ch.monto)} (${ch.pct}%)`}
                                />
                            ) : null
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-zinc-600 tabular-nums">
                        {stats.channelsBreakdown
                            .filter((ch) => ch.monto > 0)
                            .slice(0, 3)
                            .map((ch) => (
                                <span key={ch.key} className="inline-flex items-center gap-1.5">
                                    <span className={`h-1.5 w-1.5 rounded-full ${ch.dotBg} shrink-0`} />
                                    <span>{ch.name} {formatPrice(ch.monto)}</span>
                                </span>
                            ))}
                        {stats.channelsBreakdown.filter((ch) => ch.monto > 0).length === 0 && (
                            <span className="text-zinc-500">Sin ventas</span>
                        )}
                    </div>
                </div>
            </section>

            {/* 3. COUNT CARDS THAT FILTER (5 peer cards with restrained distinctive color indicators) */}
            <section aria-label="Filtrar por método de pago" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {paymentOptions.map((opt) => {
                    const isSelected = paymentFilter === opt.uid;
                    const channelStat = stats.countsByChannel[opt.uid];
                    const conf = CHANNEL_CONFIG[opt.uid];

                    return (
                        <button
                            key={opt.uid}
                            type="button"
                            onClick={() => {
                                setPaymentFilter(opt.uid);
                                setPage(1);
                            }}
                            className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex flex-col justify-between gap-1.5 ${isSelected
                                    ? conf.filterActiveCls
                                    : "bg-white border-zinc-200 hover:border-zinc-400 text-zinc-800"
                                }`}
                        >
                            <div className="flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                                    <span className={`h-1.5 w-1.5 rounded-full ${conf.dotBg} shrink-0`} />
                                    <span className={isSelected ? "text-zinc-950 font-semibold" : "text-zinc-600"}>
                                        {opt.name}
                                    </span>
                                </span>
                                <span className="text-xs text-zinc-600 tabular-nums">
                                    {channelStat.count} {channelStat.count === 1 ? "op." : "ops."}
                                </span>
                            </div>
                            <div className="text-sm font-semibold text-zinc-950 tabular-nums tracking-tight">
                                {formatPrice(channelStat.monto)}
                            </div>
                        </button>
                    );
                })}
            </section>

            {/* 4. FILTER & SEARCH TOOLBAR */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                    {/* Search Input (36px height) */}
                    <div className="relative flex-1 max-w-md">
                        <Icon
                            icon="solar:magnifer-linear"
                            width={15}
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                        />
                        <input
                            type="text"
                            value={filterValue}
                            onChange={(e) => {
                                setFilterValue(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Buscar por comprobante, cliente, DNI/RUC, producto o cajero…"
                            aria-label="Buscar ventas"
                            className="w-full h-9 pl-9 pr-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-950 placeholder:text-zinc-500 focus:outline-hidden transition-colors"
                        />
                        {filterValue && (
                            <button
                                type="button"
                                onClick={() => {
                                    setFilterValue("");
                                    setPage(1);
                                }}
                                aria-label="Limpiar búsqueda"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                            >
                                <Icon icon="solar:close-circle-linear" width={15} />
                            </button>
                        )}
                    </div>

                    {/* Point of Sale filter (if multiple exist) */}
                    {lugaresDisponibles.length > 0 && (
                        <select
                            aria-label="Filtrar por punto de venta"
                            value={lugarFilter}
                            onChange={(e) => {
                                setLugarFilter(e.target.value);
                                setPage(1);
                            }}
                            className="h-9 px-3 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-900 focus:outline-hidden cursor-pointer"
                        >
                            <option value="all">Todos los puntos de venta</option>
                            {lugaresDisponibles.map((lugar) => (
                                <option key={lugar} value={lugar}>
                                    {lugar}
                                </option>
                            ))}
                        </select>
                    )}

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-white hover:bg-zinc-50 hover:border-zinc-400 border border-zinc-300 text-xs text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer shrink-0"
                        >
                            <Icon icon="solar:restart-linear" width={14} />
                            <span>Restablecer</span>
                        </button>
                    )}
                </div>

                {/* Right controls: Scope count & View switcher */}
                <div className="flex items-center justify-between sm:justify-end gap-2.5">
                    <span className="text-xs text-zinc-600 tabular-nums">
                        {sortedFilteredItems.length} {sortedFilteredItems.length === 1 ? "registro" : "registros"} ·{" "}
                        <strong className="text-zinc-950 font-medium">{formatPrice(viewTotals.filteredSum)}</strong>
                    </span>

                    <div
                        role="group"
                        aria-label="Modo de visualización"
                        className="inline-flex items-center bg-zinc-100 p-0.5 rounded-lg border border-zinc-200 h-9"
                    >
                        <button
                            type="button"
                            onClick={() => setViewMode("table")}
                            aria-label="Vista de tabla"
                            aria-pressed={viewMode === "table"}
                            className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded-md text-xs font-medium transition-colors cursor-pointer ${viewMode === "table"
                                    ? "bg-white text-zinc-950 border border-zinc-200"
                                    : "text-zinc-600 hover:text-zinc-950 border border-transparent"
                                }`}
                        >
                            <Icon icon="solar:list-linear" width={15} />
                            <span className="hidden sm:inline">Tabla</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("grid")}
                            aria-label="Vista de tarjetas"
                            aria-pressed={viewMode === "grid"}
                            className={`inline-flex items-center gap-1.5 px-2.5 h-7 rounded-md text-xs font-medium transition-colors cursor-pointer ${viewMode === "grid"
                                    ? "bg-white text-zinc-950 border border-zinc-200"
                                    : "text-zinc-600 hover:text-zinc-950 border border-transparent"
                                }`}
                        >
                            <Icon icon="solar:widget-5-linear" width={15} />
                            <span className="hidden sm:inline">Tarjetas</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* 5. DATA TABLE OR GRID CARDS */}
            {viewMode === "table" ? (
                <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-zinc-200 text-zinc-600 text-xs font-medium">
                                    <th className="py-3 px-4 font-medium">Comprobante</th>
                                    <th className="py-3 px-4 font-medium">Cliente</th>
                                    <th className="py-3 px-4 font-medium">Detalle de consumo</th>
                                    <th className="py-3 px-4 font-medium">Canal de cobro</th>
                                    <th className="py-3 px-4 font-medium">
                                        <button
                                            type="button"
                                            onClick={() => handleSort("responsable")}
                                            className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                        >
                                            <span>Responsable</span>
                                            {sortField === "responsable" && (
                                                <Icon
                                                    icon={sortDirection === "asc" ? "solar:alt-arrow-up-linear" : "solar:alt-arrow-down-linear"}
                                                    width={13}
                                                    className="text-zinc-900"
                                                />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium text-right">
                                        <button
                                            type="button"
                                            onClick={() => handleSort("fecha")}
                                            className="inline-flex items-center justify-end gap-1 hover:text-zinc-950 transition-colors cursor-pointer ml-auto"
                                        >
                                            <span>Emisión</span>
                                            {sortField === "fecha" && (
                                                <Icon
                                                    icon={sortDirection === "asc" ? "solar:alt-arrow-up-linear" : "solar:alt-arrow-down-linear"}
                                                    width={13}
                                                    className="text-zinc-900"
                                                />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium text-right">
                                        <button
                                            type="button"
                                            onClick={() => handleSort("unidades")}
                                            className="inline-flex items-center justify-end gap-1 hover:text-zinc-950 transition-colors cursor-pointer ml-auto"
                                        >
                                            <span>Unidades</span>
                                            {sortField === "unidades" && (
                                                <Icon
                                                    icon={sortDirection === "asc" ? "solar:alt-arrow-up-linear" : "solar:alt-arrow-down-linear"}
                                                    width={13}
                                                    className="text-zinc-900"
                                                />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium text-right">
                                        <button
                                            type="button"
                                            onClick={() => handleSort("monto")}
                                            className="inline-flex items-center justify-end gap-1 hover:text-zinc-950 transition-colors cursor-pointer ml-auto"
                                        >
                                            <span>Monto cobrado</span>
                                            {sortField === "monto" && (
                                                <Icon
                                                    icon={sortDirection === "asc" ? "solar:alt-arrow-up-linear" : "solar:alt-arrow-down-linear"}
                                                    width={13}
                                                    className="text-zinc-900"
                                                />
                                            )}
                                        </button>
                                    </th>
                                    <th className="py-3 px-4 font-medium text-right">Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-zinc-100 text-sm">
                                {paginatedItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="py-14 px-4 text-center">
                                            <div className="max-w-sm mx-auto space-y-2">
                                                <p className="text-sm font-medium text-zinc-900">
                                                    No se encontraron ventas en esta vista
                                                </p>
                                                <p className="text-xs text-zinc-600">
                                                    {hasActiveFilters
                                                        ? "Ningún comprobante coincide con los filtros activos."
                                                        : "Aún no se han emitido comprobantes de venta comercial."}
                                                </p>
                                                {hasActiveFilters && (
                                                    <button
                                                        type="button"
                                                        onClick={resetFilters}
                                                        className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-800 hover:text-zinc-950 underline underline-offset-4 cursor-pointer"
                                                    >
                                                        Restablecer filtros
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedItems.map((venta) => {
                                        const itemsVenta = getItemsFromVenta(venta);
                                        const unidades = getUnidadesVenta(venta);
                                        const monto = Number(venta.comprobantePago?.monto || 0);
                                        const codigoComprobante = formatComprobanteCodigo(venta);
                                        const tipoCompNombre = venta.comprobantePago?.tipoComprobantePago?.nombre || "Comprobante";
                                        const lugarNombre = venta.lugarVenta?.nombre || "Market";
                                        const channelStyle = getPaymentChannelStyle(venta.tipoDePago?.nombre || "");

                                        return (
                                            <tr
                                                key={venta.id}
                                                className="hover:bg-zinc-50 transition-colors"
                                            >
                                                {/* 1. Comprobante */}
                                                <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                    <div className="flex flex-col">
                                                        <span className="text-xs font-semibold text-zinc-950 tabular-nums">
                                                            {codigoComprobante}
                                                        </span>
                                                        <span className="text-xs text-zinc-600">
                                                            {tipoCompNombre} · {lugarNombre}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* 2. Cliente */}
                                                <td className="py-3 px-4 align-middle">
                                                    <div className="flex items-center gap-2.5 min-w-[170px]">
                                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-100 border border-zinc-200 text-xs font-medium text-zinc-700">
                                                            {(venta.cliente || "C").charAt(0).toUpperCase()}
                                                        </div>
                                                        <div className="flex flex-col min-w-0">
                                                            <span className="text-sm font-medium text-zinc-950 truncate">
                                                                {venta.cliente || "Cliente general"}
                                                            </span>
                                                            <span className="text-xs text-zinc-600 tabular-nums truncate">
                                                                {venta.numeroDocument
                                                                    ? `${venta.tipoDocumento || "Doc."}: ${venta.numeroDocument}`
                                                                    : "Sin documento"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* 3. Detalle de consumo */}
                                                <td className="py-3 px-4 align-middle">
                                                    {itemsVenta.length === 0 ? (
                                                        <span className="text-xs text-zinc-500">Sin detalle</span>
                                                    ) : (
                                                        <div className="max-w-60">
                                                            <p className="text-xs text-zinc-800 truncate">
                                                                {itemsVenta
                                                                    .slice(0, 2)
                                                                    .map(
                                                                        (item) =>
                                                                            `${item.cantidad}× ${item.producto?.nombre || "Producto"}`
                                                                    )
                                                                    .join(", ")}
                                                            </p>
                                                            {itemsVenta.length > 2 ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => setSelectedVenta(venta)}
                                                                    className="text-xs text-zinc-600 hover:text-zinc-950 underline underline-offset-2 transition-colors cursor-pointer"
                                                                >
                                                                    +{itemsVenta.length - 2} {itemsVenta.length - 2 === 1 ? "ítem más" : "ítems más"}
                                                                </button>
                                                            ) : (
                                                                <span className="text-xs text-zinc-600 tabular-nums">
                                                                    {itemsVenta.length} {itemsVenta.length === 1 ? "línea" : "líneas"} de venta
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>

                                                {/* 4. Canal de cobro */}
                                                <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border ${channelStyle.badgeCls}`}
                                                    >
                                                        <span className={`h-1.5 w-1.5 rounded-full ${channelStyle.dotBg} shrink-0`} />
                                                        <span>{channelStyle.label}</span>
                                                    </span>
                                                </td>

                                                {/* 5. Responsable */}
                                                <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                    <span className="text-xs text-zinc-700">
                                                        {venta.user?.name || "Sin asignar"}
                                                    </span>
                                                </td>

                                                {/* 6. Emisión (Date over time, right-aligned tabular) */}
                                                <td className="py-3 px-4 align-middle text-right whitespace-nowrap">
                                                    <div className="flex flex-col items-end tabular-nums">
                                                        <span className="text-xs text-zinc-800">
                                                            {formatFecha(venta.createdAt)}
                                                        </span>
                                                        <span className="text-xs text-zinc-600">
                                                            {formatHora(venta.createdAt)}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* 7. Unidades (Right-aligned tabular) */}
                                                <td className="py-3 px-4 align-middle text-right whitespace-nowrap tabular-nums">
                                                    <span className="text-xs font-medium text-zinc-800">
                                                        {unidades}
                                                    </span>
                                                    <span className="text-xs text-zinc-600 ml-1">und.</span>
                                                </td>

                                                {/* 8. Monto cobrado (Right-aligned tabular, primary ink) */}
                                                <td className="py-3 px-4 align-middle text-right whitespace-nowrap tabular-nums">
                                                    <span className="text-sm font-semibold text-zinc-950">
                                                        {formatPrice(monto)}
                                                    </span>
                                                </td>

                                                {/* 9. Acciones (1-click access to detail and receipt) */}
                                                <td className="py-3 px-4 align-middle text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center justify-end gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedVenta(venta)}
                                                            aria-label={`Inspeccionar venta ${codigoComprobante}`}
                                                            title="Ver desglose rápido"
                                                            className="h-7 px-2 rounded-md bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 border border-zinc-300 text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1"
                                                        >
                                                            <Icon icon="solar:eye-linear" width={14} />
                                                            <span>Detalle</span>
                                                        </button>
                                                        <Link
                                                            href={`/dashboard/recivos/${venta.id}`}
                                                            aria-label={`Abrir comprobante ${codigoComprobante}`}
                                                            title="Abrir e imprimir comprobante"
                                                            className="h-7 px-2 rounded-md bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 border border-zinc-300 text-xs font-medium transition-colors inline-flex items-center gap-1"
                                                        >
                                                            <Icon icon="solar:document-text-linear" width={14} />
                                                            <span>Recibo</span>
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>

                            {/* Table Footer: Arithmetic reconciliation */}
                            {paginatedItems.length > 0 && (
                                <tfoot className="border-t border-zinc-200 bg-zinc-50 text-xs">
                                    <tr>
                                        <td colSpan={6} className="py-3 px-4 text-zinc-600">
                                            Subtotal en página ({paginatedItems.length}{" "}
                                            {paginatedItems.length === 1 ? "fila" : "filas"})
                                            {sortedFilteredItems.length > paginatedItems.length && (
                                                <span className="ml-2 text-zinc-600">
                                                    · Total filtrado ({sortedFilteredItems.length}):{" "}
                                                    <strong className="text-zinc-950 font-medium tabular-nums">
                                                        {formatPrice(viewTotals.filteredSum)}
                                                    </strong>
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-3 px-4 text-right font-medium text-zinc-900 tabular-nums whitespace-nowrap">
                                            {viewTotals.pageUnits} <span className="text-zinc-600 font-normal">und.</span>
                                        </td>
                                        <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                            {formatPrice(viewTotals.pageSum)}
                                        </td>
                                        <td className="py-3 px-4" />
                                    </tr>
                                </tfoot>
                            )}
                        </table>
                    </div>
                </div>
            ) : (
                /* GRID CARDS VIEW (Flat cards, equal height alignment, no gradients or glass) */
                <div>
                    {paginatedItems.length === 0 ? (
                        <div className="bg-white border border-zinc-200 p-12 rounded-xl text-center space-y-2">
                            <p className="text-sm font-medium text-zinc-900">Sin ventas que mostrar</p>
                            <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                                No hay registros de ventas que coincidan con la búsqueda o filtro seleccionado.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {paginatedItems.map((venta) => {
                                const itemsVenta = getItemsFromVenta(venta);
                                const unidades = getUnidadesVenta(venta);
                                const monto = Number(venta.comprobantePago?.monto || 0);
                                const codigoComprobante = formatComprobanteCodigo(venta);
                                const channelStyle = getPaymentChannelStyle(venta.tipoDePago?.nombre || "");

                                return (
                                    <article
                                        key={venta.id}
                                        className="bg-white border border-zinc-200 hover:border-zinc-300 p-4 rounded-xl flex flex-col justify-between gap-4 transition-colors"
                                    >
                                        <div className="space-y-3">
                                            {/* Header */}
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <span className="text-xs text-zinc-600 tabular-nums block">
                                                        {codigoComprobante} · {venta.lugarVenta?.nombre || "Market"}
                                                    </span>
                                                    <h3 className="text-sm font-semibold text-zinc-950 truncate mt-0.5">
                                                        {venta.cliente || "Cliente general"}
                                                    </h3>
                                                    <span className="text-xs text-zinc-600 tabular-nums block truncate">
                                                        {venta.numeroDocument
                                                            ? `${venta.tipoDocumento || "Doc."}: ${venta.numeroDocument}`
                                                            : "Sin documento"}
                                                    </span>
                                                </div>

                                                <span
                                                    className={`shrink-0 inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border ${channelStyle.badgeCls}`}
                                                >
                                                    <span className={`h-1.5 w-1.5 rounded-full ${channelStyle.dotBg} shrink-0`} />
                                                    <span>{channelStyle.label}</span>
                                                </span>
                                            </div>

                                            {/* Key-value well */}
                                            <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 space-y-1.5 text-xs">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-zinc-600">Importe cobrado</span>
                                                    <span className="text-base font-semibold text-zinc-950 tabular-nums">
                                                        {formatPrice(monto)}
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between text-zinc-600 tabular-nums">
                                                    <span>Artículos despachados</span>
                                                    <span className="text-zinc-900 font-medium">{unidades} und.</span>
                                                </div>
                                                {itemsVenta.length > 0 && (
                                                    <p className="text-zinc-600 truncate pt-1 border-t border-zinc-200">
                                                        {itemsVenta
                                                            .map((i) => `${i.cantidad}× ${i.producto?.nombre || "Producto"}`)
                                                            .join(", ")}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Footer */}
                                        <div className="pt-2 border-t border-zinc-200 flex items-center justify-between gap-2 text-xs text-zinc-600">
                                            <span className="truncate tabular-nums">
                                                {formatFecha(venta.createdAt)} · {formatHora(venta.createdAt)}
                                            </span>
                                            <div className="inline-flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedVenta(venta)}
                                                    className="px-2 py-1 rounded bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 font-medium transition-colors cursor-pointer"
                                                >
                                                    Detalle
                                                </button>
                                                <Link
                                                    href={`/dashboard/recivos/${venta.id}`}
                                                    className="px-2 py-1 rounded bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 font-medium transition-colors"
                                                >
                                                    Recibo
                                                </Link>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* 6. PAGINATION FOOTER */}
            <div className="bg-white border border-zinc-200 px-4 py-3 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs text-zinc-600 tabular-nums">
                    <span>
                        Mostrando{" "}
                        <strong className="text-zinc-950 font-medium">
                            {sortedFilteredItems.length === 0 ? 0 : (page - 1) * rowsPerPage + 1}–
                            {Math.min(page * rowsPerPage, sortedFilteredItems.length)}
                        </strong>{" "}
                        de <strong className="text-zinc-950 font-medium">{sortedFilteredItems.length}</strong> ventas
                    </span>
                    <label className="hidden sm:inline-flex items-center gap-1.5 text-zinc-600">
                        <span>Filas:</span>
                        <select
                            aria-label="Filas por página"
                            className="bg-white border border-zinc-300 text-zinc-900 rounded-md px-2 py-1 text-xs focus:outline-hidden focus:border-zinc-900 cursor-pointer"
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                        >
                            <option value="8">8</option>
                            <option value="10">10</option>
                            <option value="20">20</option>
                            <option value="50">50</option>
                        </select>
                    </label>
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        disabled={page <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 border border-zinc-300 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <Icon icon="solar:alt-arrow-left-linear" width={14} />
                        <span>Anterior</span>
                    </button>

                    <span className="px-2.5 text-xs text-zinc-600 tabular-nums">
                        Página <strong className="text-zinc-950 font-medium">{page}</strong> de{" "}
                        <strong className="text-zinc-950 font-medium">{pages}</strong>
                    </span>

                    <button
                        type="button"
                        disabled={page >= pages}
                        onClick={() => setPage((p) => Math.min(pages, p + 1))}
                        className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 border border-zinc-300 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <span>Siguiente</span>
                        <Icon icon="solar:alt-arrow-right-linear" width={14} />
                    </button>
                </div>
            </div>

            {/* 7. QUICK DETAIL DIALOG (Marked data-ui as an overlay dialog) */}
            {selectedVenta && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="modal-venta-title"
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/40"
                    onClick={() => setSelectedVenta(null)}
                >
                    <div
                        data-ui="venta-detail-dialog"
                        className="w-full max-w-lg bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-lg" /* taste-skill-ignore */
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3 p-4 sm:p-5 border-b border-zinc-200">
                            <div>
                                <span className="text-xs text-zinc-600 tabular-nums">
                                    {selectedVenta.comprobantePago?.tipoComprobantePago?.nombre || "Comprobante"} ·{" "}
                                    {formatComprobanteCodigo(selectedVenta)}
                                </span>
                                <h2 id="modal-venta-title" className="text-base font-semibold text-zinc-950 mt-0.5">
                                    {selectedVenta.cliente || "Cliente general"}
                                </h2>
                                <p className="text-xs text-zinc-600 tabular-nums mt-0.5">
                                    {formatFecha(selectedVenta.createdAt)} a las {formatHora(selectedVenta.createdAt)} ·{" "}
                                    {selectedVenta.lugarVenta?.nombre || "Market"}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedVenta(null)}
                                aria-label="Cerrar detalle de venta"
                                className="p-1.5 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                            >
                                <Icon icon="solar:close-circle-linear" width={18} />
                            </button>
                        </div>

                        <div className="p-4 sm:p-5 space-y-4">
                            {/* Summary strip with distinctive restrained badge for modal channel */}
                            {(() => {
                                const modalChannelStyle = getPaymentChannelStyle(selectedVenta.tipoDePago?.nombre || "");
                                return (
                                    <div className="grid grid-cols-3 gap-2 p-3 rounded-lg bg-zinc-50 border border-zinc-200 text-xs">
                                        <div>
                                            <span className="text-zinc-600 block">Canal de cobro</span>
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border mt-1 ${modalChannelStyle.badgeCls}`}
                                            >
                                                <span className={`h-1.5 w-1.5 rounded-full ${modalChannelStyle.dotBg} shrink-0`} />
                                                <span>{modalChannelStyle.label}</span>
                                            </span>
                                        </div>
                                        <div>
                                            <span className="text-zinc-600 block">Responsable</span>
                                            <span className="text-zinc-950 font-medium mt-1 block truncate">
                                                {selectedVenta.user?.name || "Sin asignar"}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <span className="text-zinc-600 block">Total cobrado</span>
                                            <span className="text-zinc-950 font-semibold tabular-nums mt-1 block">
                                                {formatPrice(selectedVenta.comprobantePago?.monto || 0)}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })()}

                            {/* Items table */}
                            <div className="border border-zinc-200 rounded-lg overflow-hidden">
                                <table className="w-full text-left border-collapse text-xs">
                                    <thead>
                                        <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
                                            <th className="py-2 px-3 font-medium">Producto</th>
                                            <th className="py-2 px-3 font-medium text-right">Cant.</th>
                                            <th className="py-2 px-3 font-medium text-right">P. Unit.</th>
                                            <th className="py-2 px-3 font-medium text-right">Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100">
                                        {getItemsFromVenta(selectedVenta).length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="py-6 px-3 text-center text-zinc-600">
                                                    Sin desglose de artículos registrado
                                                </td>
                                            </tr>
                                        ) : (
                                            getItemsFromVenta(selectedVenta).map((item, idx) => {
                                                const subtotal = (Number(item.cantidad) || 0) * (Number(item.precio) || 0);
                                                return (
                                                    <tr key={idx}>
                                                        <td className="py-2 px-3 text-zinc-800">
                                                            {item.producto?.nombre || `Artículo #${idx + 1}`}
                                                        </td>
                                                        <td className="py-2 px-3 text-right text-zinc-700 tabular-nums">
                                                            {item.cantidad}
                                                        </td>
                                                        <td className="py-2 px-3 text-right text-zinc-700 tabular-nums">
                                                            {formatPrice(item.precio)}
                                                        </td>
                                                        <td className="py-2 px-3 text-right font-medium text-zinc-950 tabular-nums">
                                                            {formatPrice(subtotal)}
                                                        </td>
                                                    </tr>
                                                );
                                            })
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-2 px-4 sm:px-5 py-3 border-t border-zinc-200 bg-zinc-50">
                            <button
                                type="button"
                                onClick={() => setSelectedVenta(null)}
                                className="h-8 px-3 rounded-lg bg-white hover:bg-zinc-100 text-zinc-800 border border-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                            >
                                Cerrar
                            </button>
                            <Link
                                href={`/dashboard/recivos/${selectedVenta.id}`}
                                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors"
                            >
                                <Icon icon="solar:printer-linear" width={14} />
                                <span>Abrir comprobante completo</span>
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TablaListaDeVentas;

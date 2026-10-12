'use client';

import React, { useRef, useState, useMemo, useCallback } from "react";
import type { SVGProps } from "react";
import type { Selection, SortDescriptor } from "@heroui/react";
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Button,
    DropdownTrigger,
    Dropdown,
    DropdownMenu,
    DropdownItem,
    Pagination,
    Input,
    Chip,
    Tooltip,
} from "@heroui/react";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
import { Icon } from "@iconify/react";
import { useRouter } from "next/navigation";
import { Venta } from "@/interfaces";
import formatPrice from "@/lib/format-price";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
    size?: number;
};

export const columns = [
    { name: "CLIENTE", uid: "cliente" },
    { name: "MÉTODO DE PAGO", uid: "tipoDePago" },
    { name: "COMPROBANTE", uid: "comprobante" },
    { name: "MONTO", uid: "total", sortable: true },
    { name: "RESPONSABLE", uid: "responsable", sortable: true },
    { name: "FECHA", uid: "fecha emision", sortable: true },
    { name: "ACCIONES", uid: "actions" },
];

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

const INITIAL_VISIBLE_COLUMNS = [
    "cliente",
    "tipoDePago",
    "comprobante",
    "total",
    "responsable",
    "fecha emision",
    "actions",
];

export const paymentOptions = [
    { name: "Todos", uid: "all" },
    { name: "Efectivo", uid: "efectivo" },
    { name: "Tarjeta", uid: "tarjeta" },
    { name: "Yape / Plin", uid: "yape" },
    { name: "Transferencia", uid: "transferencia" },
];

const TablaListaDeVentas = ({ ventas }: { ventas: Venta[] }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS)
    );
    const [paymentFilter, setPaymentFilter] = useState<string>("all");
    const [rowsPerPage, setRowsPerPage] = useState(8);
    const [viewMode, setViewMode] = useState<"table" | "grid">("table");
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "fecha emision",
        direction: "descending",
    });

    const [page, setPage] = useState(1);

    // GSAP Entrance Animations
    // useGSAP(() => {
    //     if (!containerRef.current) return;
    //     const ctx = gsap.context(() => {
    //         gsap.fromTo(
    //             ".gsap-hero",
    //             { opacity: 0, y: -20 },
    //             { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }
    //         );
    //         gsap.fromTo(
    //             ".gsap-bento-card",
    //             { opacity: 0, y: 25, scale: 0.96 },
    //             {
    //                 opacity: 1,
    //                 y: 0,
    //                 scale: 1,
    //                 duration: 0.5,
    //                 stagger: 0.1,
    //                 ease: "back.out(1.2)",
    //                 delay: 0.15,
    //             }
    //         );
    //         gsap.fromTo(
    //             ".gsap-toolbar",
    //             { opacity: 0, y: 15 },
    //             { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", delay: 0.3 }
    //         );
    //         gsap.fromTo(
    //             ".gsap-content",
    //             { opacity: 0, y: 20 },
    //             { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: 0.4 }
    //         );
    //     }, containerRef);
    //     return () => ctx.revert();
    // }, []);

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filtered = [...ventas];

        if (hasSearchFilter) {
            const query = filterValue.toLowerCase();
            filtered = filtered.filter(
                (v) =>
                    v.cliente?.toLowerCase().includes(query) ||
                    v.user?.name?.toLowerCase().includes(query) ||
                    v.tipoDePago.nombre.toLowerCase().includes(query) ||
                    v.numeroDocument?.toLowerCase().includes(query) ||
                    v.comprobantePago.tipoComprobantePago.nombre.toLowerCase().includes(query)
            );
        }

        if (paymentFilter !== "all") {
            filtered = filtered.filter((v) => {
                const tipo = v.tipoDePago.nombre.toLowerCase();
                if (paymentFilter === "efectivo") return tipo.includes("efectivo") || tipo.includes("cash");
                if (paymentFilter === "tarjeta") return tipo.includes("tarjeta") || tipo.includes("card");
                if (paymentFilter === "yape") return tipo.includes("yape") || tipo.includes("plin");
                if (paymentFilter === "transferencia") return tipo.includes("transfer") || tipo.includes("banco");
                return true;
            });
        }

        return filtered;
    }, [ventas, filterValue, paymentFilter, hasSearchFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: Venta, b: Venta) => {
            let first: number | string = 0;
            let second: number | string = 0;

            if (sortDescriptor.column === "total") {
                first = a.comprobantePago?.monto || 0;
                second = b.comprobantePago?.monto || 0;
            } else if (sortDescriptor.column === "responsable") {
                first = a.user?.name || "";
                second = b.user?.name || "";
            } else {
                first = new Date(a.createdAt).getTime();
                second = new Date(b.createdAt).getTime();
            }

            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    // Summary calculations
    const totalMonto = useMemo(() => {
        return ventas.reduce((acc, v) => acc + (v.comprobantePago?.monto || 0), 0);
    }, [ventas]);

    const ventasHoy = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return ventas.filter((v) => {
            const ventaDate = new Date(v.createdAt);
            ventaDate.setHours(0, 0, 0, 0);
            return ventaDate.getTime() === today.getTime();
        }).length;
    }, [ventas]);

    const ticketPromedio = useMemo(() => {
        if (!ventas.length) return 0;
        return totalMonto / ventas.length;
    }, [ventas, totalMonto]);

    const formatFecha = (date: Date) => {
        const d = new Date(date);
        return d.toLocaleDateString("es-PE", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const formatHora = (date: Date) => {
        const d = new Date(date);
        return d.toLocaleTimeString("es-PE", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    const getPaymentColor = (tipo: string): "success" | "primary" | "warning" | "secondary" | "danger" | "default" => {
        const lower = tipo.toLowerCase();
        if (lower.includes("efectivo") || lower.includes("cash")) return "success";
        if (lower.includes("tarjeta") || lower.includes("card")) return "primary";
        if (lower.includes("yape") || lower.includes("plin")) return "secondary";
        if (lower.includes("transfer")) return "warning";
        return "default";
    };

    const getPaymentIcon = (tipo: string) => {
        const lower = tipo.toLowerCase();
        if (lower.includes("efectivo") || lower.includes("cash")) return "solar:wallet-money-bold-duotone";
        if (lower.includes("tarjeta") || lower.includes("card")) return "solar:card-bold-duotone";
        if (lower.includes("yape") || lower.includes("plin")) return "solar:smartphone-bold-duotone";
        if (lower.includes("transfer")) return "solar:card-transfer-bold-duotone";
        return "solar:banknote-bold-duotone";
    };

    const handleCreateNew = () => {
        router.push("/dashboard/market/venta");
    };

    const renderCell = useCallback(
        (venta: Venta, columnKey: React.Key) => {
            switch (columnKey) {
                case "cliente":
                    return (
                        <div className="flex items-center gap-3 py-1">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-lime-500/20 to-teal-600/10 border border-lime-500/30 text-lime-400 font-bold">
                                {(venta.cliente || "C").charAt(0).toUpperCase()}
                            </div>
                            <div className="flex flex-col">
                                <span className="font-medium text-white text-sm leading-tight">
                                    {venta.cliente || "Cliente General"}
                                </span>
                                {venta.numeroDocument ? (
                                    <span className="font-mono text-xs text-zinc-400">
                                        {venta.tipoDocumento || "DOC"}: {venta.numeroDocument}
                                    </span>
                                ) : (
                                    <span className="font-mono text-xs text-zinc-500">ID: #{venta.id}</span>
                                )}
                            </div>
                        </div>
                    );
                case "tipoDePago":
                    return (
                        <Chip
                            variant="flat"
                            color={getPaymentColor(venta.tipoDePago.nombre)}
                            size="sm"
                            startContent={
                                <Icon
                                    icon={getPaymentIcon(venta.tipoDePago.nombre)}
                                    width={14}
                                    className="ml-1"
                                />
                            }
                            classNames={{
                                base: "h-7 px-2.5 bg-zinc-800/80 border border-zinc-700/60",
                                content: "text-xs font-semibold tracking-wide",
                            }}
                        >
                            {venta.tipoDePago.nombre}
                        </Chip>
                    );
                case "comprobante":
                    return (
                        <div className="flex flex-col">
                            <span className="text-xs font-semibold text-zinc-200">
                                {venta.comprobantePago?.tipoComprobantePago?.nombre || "Comprobante"}
                            </span>
                            <span className="text-[11px] text-zinc-400 font-mono">
                                {venta.comprobantePago?.tipoComprobantePago?.serie || "N/A"}
                            </span>
                        </div>
                    );
                case "total":
                    return (
                        <div className="flex items-center gap-1.5">
                            <span className="text-sm font-bold text-lime-400 tabular-nums tracking-tight">
                                {formatPrice(venta.comprobantePago?.monto || 0)}
                            </span>
                        </div>
                    );
                case "responsable":
                    return (
                        <div className="flex items-center gap-2">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-800 text-zinc-400 border border-zinc-700/60">
                                <Icon icon="solar:user-id-bold-duotone" width={14} />
                            </div>
                            <span className="text-xs text-zinc-300 font-medium">
                                {venta.user?.name || "No asignado"}
                            </span>
                        </div>
                    );
                case "fecha emision":
                    return (
                        <div className="flex flex-col">
                            <span className="text-xs font-medium text-zinc-300 tabular-nums">
                                {formatFecha(venta.createdAt)}
                            </span>
                            <span className="text-[11px] text-zinc-400 tabular-nums">
                                {formatHora(venta.createdAt)}
                            </span>
                        </div>
                    );
                case "actions":
                    return (
                        <div className="flex items-center justify-end gap-1">
                            <Dropdown
                                classNames={{
                                    content: "bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 shadow-2xl min-w-[170px] rounded-xl",
                                }}
                            >
                                <DropdownTrigger>
                                    <Button
                                        isIconOnly
                                        size="sm"
                                        variant="flat"
                                        className="bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-700/60"
                                    >
                                        <Icon icon="solar:menu-dots-bold" width={18} />
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    aria-label="Acciones de venta"
                                    classNames={{
                                        base: "p-1.5",
                                    }}
                                    itemClasses={{
                                        base: "text-zinc-300 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 rounded-lg gap-2 px-3 py-2 text-xs font-medium",
                                    }}
                                >
                                    <DropdownItem
                                        key="view"
                                        startContent={<Icon icon="solar:eye-bold-duotone" width={18} className="text-cyan-400" />}
                                        onPress={() => router.push(`/dashboard/recivos/${venta.id}`)}
                                    >
                                        Ver detalle
                                    </DropdownItem>
                                    <DropdownItem
                                        key="receipt"
                                        startContent={<Icon icon="solar:document-text-bold-duotone" width={18} className="text-lime-400" />}
                                        onPress={() => router.push(`/dashboard/recivos/${venta.id}`)}
                                    >
                                        Ver comprobante
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        </div>
                    );
                default:
                    return null;
            }
        },
        [router]
    );

    const onNextPage = useCallback(() => {
        if (page < pages) {
            setPage(page + 1);
        }
    }, [page, pages]);

    const onPreviousPage = useCallback(() => {
        if (page > 1) {
            setPage(page - 1);
        }
    }, [page]);

    const onRowsPerPageChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setPage(1);
    }, []);

    const onSearchChange = useCallback((value?: string) => {
        if (value) {
            setFilterValue(value);
            setPage(1);
        } else {
            setFilterValue("");
        }
    }, []);

    const onClear = useCallback(() => {
        setFilterValue("");
        setPage(1);
    }, []);

    return (
        <div ref={containerRef} className="w-full space-y-6">
            {/* HERO HEADER SECTION - Compact & Refined Header */}
            <header className="gsap-hero relative overflow-hidden rounded-2xl bg-linear-to-b from-zinc-900 via-zinc-900/90 to-zinc-950 p-5 sm:p-6 border border-zinc-800/80 shadow-xl">
                {/* Ambient Radial Glow */}
                <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-lime-500/10 blur-3xl"></div>
                <div className="pointer-events-none absolute -left-20 -bottom-20 h-56 w-56 rounded-full bg-teal-500/10 blur-3xl"></div>

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="max-w-3xl space-y-2.5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-lime-500/10 px-2.5 py-0.5 border border-lime-500/20 text-xs font-semibold text-lime-400">
                            <Icon icon="solar:bag-check-bold-duotone" width={15} />
                            Registro &amp; Control Comercial
                        </div>

                        <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
                            Ventas &amp; Transacciones <span className="bg-linear-to-r from-lime-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">Comerciales</span>
                        </h1>

                        <p className="text-zinc-400 text-xs sm:text-sm max-w-xl font-normal leading-relaxed">
                            Gestión en tiempo real de operaciones de facturación, comprobantes de pago emitidos y responsables de turno.
                        </p>
                    </div>

                    <div className="shrink-0 pt-1 md:pt-0 flex items-center gap-2">
                        <Button
                            size="md"
                            variant="flat"
                            className="bg-zinc-800/90 text-zinc-200 border border-zinc-700/60 hover:bg-zinc-700/80 rounded-xl text-xs font-semibold"
                            startContent={<Icon icon="solar:chart-square-bold-duotone" width={17} className="text-lime-400" />}
                            onPress={() => router.push("/dashboard/market/reporte")}
                        >
                            Reportes &amp; Gráficos
                        </Button>
                        <Button
                            size="md"
                            className="bg-linear-to-r from-lime-500 to-teal-600 text-zinc-950 font-bold shadow-md shadow-lime-950/40 hover:brightness-110 transition-all rounded-xl text-xs"
                            startContent={<Icon icon="solar:add-circle-bold-duotone" width={18} className="text-zinc-950" />}
                            onPress={handleCreateNew}
                        >
                            Nueva Venta
                        </Button>
                    </div>
                </div>
            </header>

            {/* GAPLESS BENTO METRICS GRID (grid-flow-dense) */}
            <section className="gsap-bento-grid grid grid-cols-12 grid-flow-dense gap-4 sm:gap-6">
                {/* Bento Card 1: Total Ventas */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-lime-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Operaciones</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:bag-check-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{ventas.length}</div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:check-read-bold-duotone" className="text-lime-400" width={16} />
                            <span>Ventas registradas en sistema</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 2: Monto Acumulado */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-teal-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-teal-400">Monto Total</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:wallet-money-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{formatPrice(totalMonto)}</div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:card-bold-duotone" className="text-teal-400" width={16} />
                            <span>Ingresos acumulados</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 3: Ventas Hoy */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-cyan-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">Ventas Hoy</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:calendar-mark-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="flex items-baseline gap-3">
                            <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{ventasHoy}</span>
                            <span className="relative flex h-2.5 w-2.5">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
                            </span>
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <span>Transacciones en la jornada</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 4: Ticket Promedio */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-emerald-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">Ticket Promedio</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:chart-2-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{formatPrice(ticketPromedio)}</div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:pie-chart-2-bold-duotone" className="text-emerald-400" width={16} />
                            <span>Promedio de compra</span>
                        </p>
                    </div>
                </div>
            </section>

            {/* FILTER TOOLBAR & VIEW CONTROLS SECTION */}
            <div className="gsap-toolbar bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-4 sm:p-5 rounded-2xl shadow-xl space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Search Input */}
                    <div className="flex-1 w-full lg:max-w-md">
                        <Input
                            isClearable
                            className="w-full"
                            classNames={{
                                inputWrapper: "bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/60 focus-within:border-lime-500 text-white rounded-xl h-11",
                                input: "text-white text-sm placeholder:text-zinc-500",
                                clearButton: "text-zinc-400 hover:text-rose-400",
                            }}
                            placeholder="Buscar por cliente, documento, responsable..."
                            startContent={
                                <Icon icon="solar:magnifer-linear" className="text-zinc-400 text-lg" />
                            }
                            value={filterValue}
                            onClear={() => onClear()}
                            onValueChange={onSearchChange}
                        />
                    </div>

                    {/* Payment Method Quick Filter Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 bg-zinc-950/60 p-1.5 rounded-xl border border-zinc-800">
                        {paymentOptions.map((opt) => (
                            <button
                                key={opt.uid}
                                onClick={() => {
                                    setPaymentFilter(opt.uid);
                                    setPage(1);
                                }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${paymentFilter === opt.uid
                                    ? "bg-lime-500 text-zinc-950 shadow-md shadow-lime-950/30"
                                    : "text-zinc-400 hover:text-white"
                                    }`}
                            >
                                {opt.name}
                            </button>
                        ))}
                    </div>

                    {/* View Mode Toggle & Rows Per Page */}
                    <div className="flex items-center gap-3 self-end lg:self-auto">
                        <div className="flex items-center bg-zinc-950/60 p-1 rounded-xl border border-zinc-800">
                            <Tooltip content="Vista de Tabla">
                                <button
                                    onClick={() => setViewMode("table")}
                                    className={`p-2 rounded-lg transition-all ${viewMode === "table"
                                        ? "bg-zinc-800 text-lime-400 shadow-inner"
                                        : "text-zinc-400 hover:text-white"
                                        }`}
                                >
                                    <Icon icon="solar:list-bold-duotone" width={18} />
                                </button>
                            </Tooltip>
                            <Tooltip content="Vista de Tarjetas">
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={`p-2 rounded-lg transition-all ${viewMode === "grid"
                                        ? "bg-zinc-800 text-lime-400 shadow-inner"
                                        : "text-zinc-400 hover:text-white"
                                        }`}
                                >
                                    <Icon icon="solar:widget-5-bold-duotone" width={18} />
                                </button>
                            </Tooltip>
                        </div>
                    </div>
                </div>
            </div>

            {/* DYNAMIC CONTENT AREA: TABLE OR GRID CARDS */}
            <div className="gsap-content space-y-4">
                {viewMode === "table" ? (
                    <div className="bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-4 sm:p-6 rounded-2xl shadow-xl overflow-hidden">
                        <Table
                            aria-label="Tabla de ventas comerciales"
                            classNames={{
                                wrapper: "bg-transparent shadow-none p-0 overflow-x-auto",
                                table: "min-w-full",
                                th: "bg-zinc-800/60 text-zinc-400 font-bold text-xs uppercase tracking-wider py-3.5 px-4 border-b border-zinc-700/50",
                                td: "py-3.5 px-4 border-b border-zinc-800/60",
                                tr: "hover:bg-zinc-800/30 transition-colors duration-150",
                            }}
                            selectedKeys={selectedKeys}
                            selectionMode="multiple"
                            sortDescriptor={sortDescriptor}
                            onSelectionChange={setSelectedKeys}
                            onSortChange={setSortDescriptor}
                        >
                            <TableHeader columns={headerColumns}>
                                {(column) => (
                                    <TableColumn
                                        key={column.uid}
                                        align={column.uid === "actions" ? "end" : "start"}
                                        allowsSorting={column.sortable}
                                    >
                                        {column.name}
                                    </TableColumn>
                                )}
                            </TableHeader>
                            <TableBody
                                emptyContent={
                                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-500 border border-zinc-700">
                                            <Icon icon="solar:bag-cross-bold-duotone" width={28} />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-semibold text-zinc-300">No se encontraron ventas</p>
                                            <p className="text-xs text-zinc-500 mt-1">Intenta cambiar los filtros o el término de búsqueda</p>
                                        </div>
                                    </div>
                                }
                                items={sortedItems}
                            >
                                {(item) => (
                                    <TableRow key={item.id}>
                                        {(columnKey) => (
                                            <TableCell>{renderCell(item, columnKey) as React.ReactNode}</TableCell>
                                        )}
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                ) : (
                    /* GRID CARDS VIEW */
                    <div>
                        {sortedItems.length === 0 ? (
                            <div className="bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-12 rounded-2xl text-center space-y-3">
                                <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-zinc-800 text-zinc-500 border border-zinc-700">
                                    <Icon icon="solar:bag-cross-bold-duotone" width={28} />
                                </div>
                                <h3 className="text-base font-bold text-white">Sin ventas que mostrar</h3>
                                <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                                    No hay registros de ventas que coincidan con la búsqueda o filtro seleccionado.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-12 gap-4 sm:gap-6">
                                {sortedItems.map((venta) => (
                                    <div
                                        key={venta.id}
                                        className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-5 rounded-2xl shadow-xl flex flex-col justify-between hover:border-lime-500/40 hover:scale-[1.01] transition-all duration-300 group"
                                    >
                                        {/* Card Top Header */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-lime-500/20 to-teal-600/10 border border-lime-500/30 text-lime-400 font-bold text-lg">
                                                    {(venta.cliente || "C").charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <h3 className="font-bold text-white text-base group-hover:text-lime-300 transition-colors truncate">
                                                        {venta.cliente || "Cliente General"}
                                                    </h3>
                                                    <span className="font-mono text-xs text-zinc-400 truncate">
                                                        {venta.numeroDocument ? `${venta.tipoDocumento || 'DOC'}: ${venta.numeroDocument}` : `ID: #${venta.id}`}
                                                    </span>
                                                </div>
                                            </div>

                                            <Dropdown
                                                classNames={{
                                                    content: "bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 shadow-2xl min-w-[160px] rounded-xl",
                                                }}
                                            >
                                                <DropdownTrigger>
                                                    <Button
                                                        isIconOnly
                                                        size="sm"
                                                        variant="flat"
                                                        className="bg-zinc-800/80 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg border border-zinc-700/60"
                                                    >
                                                        <Icon icon="solar:menu-dots-bold" width={18} />
                                                    </Button>
                                                </DropdownTrigger>
                                                <DropdownMenu
                                                    aria-label="Acciones de tarjeta"
                                                    classNames={{ base: "p-1.5" }}
                                                    itemClasses={{
                                                        base: "text-zinc-300 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 rounded-lg gap-2 px-3 py-2 text-xs font-medium",
                                                    }}
                                                >
                                                    <DropdownItem
                                                        key="view"
                                                        startContent={<Icon icon="solar:eye-bold-duotone" width={18} className="text-cyan-400" />}
                                                        onPress={() => router.push(`/dashboard/recivos/${venta.id}`)}
                                                    >
                                                        Ver detalle
                                                    </DropdownItem>
                                                    <DropdownItem
                                                        key="receipt"
                                                        startContent={<Icon icon="solar:document-text-bold-duotone" width={18} className="text-lime-400" />}
                                                        onPress={() => router.push(`/dashboard/recivos/${venta.id}`)}
                                                    >
                                                        Ver comprobante
                                                    </DropdownItem>
                                                </DropdownMenu>
                                            </Dropdown>
                                        </div>

                                        {/* Card Middle: Amount & Payment Chip */}
                                        <div className="my-5 p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs text-zinc-400 font-medium">Monto Cobrado</span>
                                                <span className="text-lg font-extrabold text-lime-400 tracking-tight tabular-nums">
                                                    {formatPrice(venta.comprobantePago?.monto || 0)}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between pt-1 border-t border-zinc-800/60">
                                                <span className="text-xs text-zinc-400">Método de Pago</span>
                                                <Chip
                                                    variant="flat"
                                                    color={getPaymentColor(venta.tipoDePago.nombre)}
                                                    size="sm"
                                                    startContent={
                                                        <Icon
                                                            icon={getPaymentIcon(venta.tipoDePago.nombre)}
                                                            width={12}
                                                            className="ml-1"
                                                        />
                                                    }
                                                    classNames={{
                                                        base: "h-6 px-2 bg-zinc-900 border border-zinc-700/60",
                                                        content: "text-[11px] font-semibold",
                                                    }}
                                                >
                                                    {venta.tipoDePago.nombre}
                                                </Chip>
                                            </div>
                                        </div>

                                        {/* Card Footer: Metadata */}
                                        <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-zinc-800/60">
                                            <div className="flex items-center gap-1.5">
                                                <Icon icon="solar:user-id-bold-duotone" width={14} className="text-zinc-500" />
                                                <span className="truncate max-w-[110px]">{venta.user?.name || "Sin asignar"}</span>
                                            </div>
                                            <div className="flex items-center gap-1 font-mono">
                                                <Icon icon="solar:clock-circle-bold-duotone" width={14} className="text-zinc-500" />
                                                <span>{formatFecha(venta.createdAt)}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* PAGINATION FOOTER */}
                <div className="bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl px-5 py-4 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-xs text-zinc-400">
                        <span>
                            Mostrando <strong className="text-white">{items.length}</strong> de <strong className="text-white">{filteredItems.length}</strong> ventas
                        </span>
                        <label className="hidden sm:flex items-center gap-1 text-zinc-400">
                            Filas:
                            <select
                                className="bg-zinc-800 border border-zinc-700 text-white rounded-lg px-2 py-1 text-xs outline-none focus:border-lime-500 cursor-pointer"
                                value={rowsPerPage}
                                onChange={onRowsPerPageChange}
                            >
                                <option value="6">6</option>
                                <option value="8">8</option>
                                <option value="12">12</option>
                                <option value="24">24</option>
                            </select>
                        </label>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            isDisabled={pages === 1 || page === 1}
                            size="sm"
                            variant="flat"
                            className="bg-zinc-800 text-zinc-300 hover:bg-zinc-700 rounded-lg text-xs font-semibold"
                            onPress={onPreviousPage}
                            startContent={<Icon icon="solar:alt-arrow-left-bold" width={14} />}
                        >
                            Anterior
                        </Button>

                        <Pagination
                            isCompact
                            showControls={false}
                            color="success"
                            page={page}
                            total={pages}
                            onChange={setPage}
                            classNames={{
                                wrapper: "gap-1",
                                item: "bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 rounded-lg text-xs font-semibold",
                                cursor: "bg-lime-500 text-zinc-950 font-bold rounded-lg shadow-md shadow-lime-950/40",
                            }}
                        />

                        <Button
                            isDisabled={pages === 1 || page === pages}
                            size="sm"
                            variant="flat"
                            className="bg-zinc-800 text-zinc-300 hover:bg-zinc-700 rounded-lg text-xs font-semibold"
                            onPress={onNextPage}
                            endContent={<Icon icon="solar:alt-arrow-right-bold" width={14} />}
                        >
                            Siguiente
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TablaListaDeVentas;
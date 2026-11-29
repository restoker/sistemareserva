'use client';

import React, { useState, useMemo, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip as RechartsTooltip,
    Cell,
} from "recharts";
import {
    ChartBarIcon,
    TagIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
    ArrowPathIcon,
    ArrowsRightLeftIcon,
} from "@heroicons/react/24/outline";
import { cn } from "@heroui/react";
import formatPrice from "@/lib/format-price";
import {
    SerializedCategory,
    SerializedProductItem,
    SerializedSaleItem,
} from "../page";

const MESES = [
    { key: "0", name: "Enero", short: "Ene" },
    { key: "1", name: "Febrero", short: "Feb" },
    { key: "2", name: "Marzo", short: "Mar" },
    { key: "3", name: "Abril", short: "Abr" },
    { key: "4", name: "Mayo", short: "May" },
    { key: "5", name: "Junio", short: "Jun" },
    { key: "6", name: "Julio", short: "Jul" },
    { key: "7", name: "Agosto", short: "Ago" },
    { key: "8", name: "Septiembre", short: "Sep" },
    { key: "9", name: "Octubre", short: "Oct" },
    { key: "10", name: "Noviembre", short: "Nov" },
    { key: "11", name: "Diciembre", short: "Dic" },
];

const NUMBER_FORMAT = new Intl.NumberFormat("es-PE");
const DATA_HUE = "#1d5fbf";
const SECONDARY_BAR_NEUTRAL = "#a1a1aa";

const emptySubscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface ResumentChartProps {
    productos: SerializedProductItem[];
    ventasItems: SerializedSaleItem[];
    categorias: SerializedCategory[];
}

interface ChartItem {
    id: string;
    nombre: string;
    categoriaId: string;
    categoriaNombre: string;
    stock: number;
    precioVenta: number;
    precioCompra: number;
    cantidadVendida: number;
    totalRecaudado: number;
    transacciones: number;
    rank: number;
    type: "top" | "bottom";
    displayName: string;
    valor: number;
}

interface TooltipDataShape {
    nombre?: string;
    mesCompleto?: string;
    nombreProducto?: string;
    type?: "top" | "bottom";
    rank?: number;
    totalRecaudado?: number;
    total?: number;
    cantidadVendida?: number;
    cantidad?: number;
    valor?: number;
    stock?: number;
    topProduct?: string;
}

interface ChartTooltipProps {
    active?: boolean;
    payload?: Array<{ payload: TooltipDataShape }>;
    metricType: "cantidad" | "monto";
}

function ChartTooltip({ active, payload, metricType }: ChartTooltipProps) {
    if (!active || !payload || payload.length === 0) return null;

    const data = payload[0].payload;
    const isMonetary = metricType === "monto";
    const unitsVal = data.cantidadVendida ?? data.cantidad ?? 0;
    const amountVal = data.totalRecaudado ?? data.total ?? 0;

    return (
        <div
            className="bg-white border border-zinc-200 p-3 rounded-lg shadow-lg min-w-[210px] space-y-2 text-xs text-zinc-950 pointer-events-none select-none" // taste-skill-ignore
        >
            <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-1.5">
                <span className="font-semibold text-zinc-950 truncate max-w-[160px]">
                    {data.nombre || data.mesCompleto || data.nombreProducto || "Detalle"}
                </span>
                {data.type && data.rank !== undefined && (
                    <span className="text-[11px] font-medium text-zinc-600 tabular-nums shrink-0">
                        #{data.rank}
                    </span>
                )}
            </div>

            <div className="space-y-1 tabular-nums">
                <div className="flex items-center justify-between gap-4">
                    <span className="text-zinc-600">
                        {isMonetary ? "Recaudación" : "Unidades"}
                    </span>
                    <span className="font-semibold text-zinc-950">
                        {isMonetary
                            ? formatPrice(amountVal || data.valor || 0)
                            : `${NUMBER_FORMAT.format(unitsVal || data.valor || 0)} uds`}
                    </span>
                </div>

                {data.cantidadVendida !== undefined && data.totalRecaudado !== undefined && (
                    <div className="flex items-center justify-between gap-4">
                        <span className="text-zinc-600">
                            {isMonetary ? "Unidades" : "Recaudación"}
                        </span>
                        <span className="font-medium text-zinc-800">
                            {isMonetary
                                ? `${NUMBER_FORMAT.format(data.cantidadVendida)} uds`
                                : formatPrice(data.totalRecaudado)}
                        </span>
                    </div>
                )}

                {data.stock !== undefined && (
                    <div className="flex items-center justify-between gap-4 pt-1 border-t border-zinc-100">
                        <span className="text-zinc-600">Stock actual</span>
                        <span className="text-zinc-800 font-medium">
                            {NUMBER_FORMAT.format(data.stock)} uds
                        </span>
                    </div>
                )}

                {data.topProduct && (
                    <div className="flex items-center justify-between gap-4 pt-1 border-t border-zinc-100">
                        <span className="text-zinc-600">Líder del mes</span>
                        <span className="font-medium text-zinc-950 truncate max-w-[130px]">
                            {data.topProduct}
                        </span>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function ResumentChart({
    productos,
    ventasItems,
    categorias,
}: ResumentChartProps) {
    const isMounted = useSyncExternalStore(
        emptySubscribe,
        getClientSnapshot,
        getServerSnapshot
    );
    const chartSectionRef = useRef<HTMLElement>(null);

    // Años disponibles
    const availableYears = useMemo(() => {
        const yearsSet = new Set<number>();
        const currentYear = new Date().getFullYear();
        yearsSet.add(currentYear);
        yearsSet.add(currentYear - 1);

        ventasItems.forEach((item) => {
            if (item.fecha) {
                const y = new Date(item.fecha).getFullYear();
                if (!isNaN(y)) yearsSet.add(y);
            }
        });

        return Array.from(yearsSet).sort((a, b) => b - a);
    }, [ventasItems]);

    // Estados de filtros
    const [selectedYear, setSelectedYear] = useState<string>(() =>
        new Date().getFullYear().toString()
    );
    const [selectedMonth, setSelectedMonth] = useState<string>("all");
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [metricType, setMetricType] = useState<"cantidad" | "monto">("cantidad");
    const [viewMode, setViewMode] = useState<
        "top_bottom" | "single_product" | "monthly_overview"
    >("top_bottom");
    const [topBottomSubFilter, setTopBottomSubFilter] = useState<
        "all" | "top5" | "bottom5"
    >("all");
    const [selectedProductId, setSelectedProductId] = useState<string>(
        () => productos[0]?.id || ""
    );
    const [searchTable, setSearchTable] = useState<string>("");
    const [chartOrientation, setChartOrientation] = useState<"vertical" | "horizontal">(
        "horizontal"
    );

    // Producto efectivo seleccionado sin necesidad de useEffect
    const effectiveProductId = useMemo(() => {
        if (selectedProductId && productos.some((p) => p.id === selectedProductId)) {
            return selectedProductId;
        }
        return productos[0]?.id || "";
    }, [productos, selectedProductId]);

    // 1. Filtrar ventas por año y categoría
    const yearFilteredSales = useMemo(() => {
        const targetYear = parseInt(selectedYear, 10);
        return ventasItems.filter((item) => {
            const saleDate = new Date(item.fecha);
            if (isNaN(saleDate.getTime())) return false;
            if (saleDate.getFullYear() !== targetYear) return false;
            if (selectedCategory !== "all") {
                const prod = productos.find((p) => p.id === item.productoId);
                if (prod && prod.categoriaId !== selectedCategory) return false;
            }
            return true;
        });
    }, [ventasItems, selectedYear, selectedCategory, productos]);

    // Actividad mensual (respetando año y categoría)
    const monthsActivityMap = useMemo(() => {
        const map = new Map<number, { units: number; amount: number }>();
        for (let i = 0; i < 12; i++) {
            map.set(i, { units: 0, amount: 0 });
        }

        yearFilteredSales.forEach((item) => {
            const d = new Date(item.fecha);
            const m = d.getMonth();
            const current = map.get(m) || { units: 0, amount: 0 };
            current.units += item.cantidad;
            current.amount += item.total;
            map.set(m, current);
        });
        return map;
    }, [yearFilteredSales]);

    // Categorías con conteo
    const categoryOptions = useMemo(() => {
        return [
            {
                key: "all",
                label: "Todas las categorías",
                count: productos.length,
            },
            ...categorias.map((c) => ({
                key: c.id,
                label: c.nombre,
                count: productos.filter((p) => p.categoriaId === c.id).length,
            })),
        ];
    }, [categorias, productos]);

    // 2. Filtrar ventas del mes (o todo el año)
    const currentPeriodSales = useMemo(() => {
        if (selectedMonth === "all") return yearFilteredSales;
        const targetMonth = parseInt(selectedMonth, 10);
        return yearFilteredSales.filter((item) => {
            const saleDate = new Date(item.fecha);
            return saleDate.getMonth() === targetMonth;
        });
    }, [yearFilteredSales, selectedMonth]);

    // 3. Resumen agregado por producto en el período actual
    const productsPeriodStats = useMemo(() => {
        const targetProducts =
            selectedCategory === "all"
                ? productos
                : productos.filter((p) => p.categoriaId === selectedCategory);

        const salesMap = new Map<
            string,
            { cantidad: number; total: number; transacciones: number }
        >();

        currentPeriodSales.forEach((sale) => {
            const current = salesMap.get(sale.productoId) || {
                cantidad: 0,
                total: 0,
                transacciones: 0,
            };
            current.cantidad += sale.cantidad;
            current.total += sale.total;
            current.transacciones += 1;
            salesMap.set(sale.productoId, current);
        });

        return targetProducts.map((prod) => {
            const stats = salesMap.get(prod.id) || {
                cantidad: 0,
                total: 0,
                transacciones: 0,
            };
            return {
                id: prod.id,
                nombre: prod.nombre,
                categoriaId: prod.categoriaId,
                categoriaNombre: prod.categoriaNombre,
                stock: prod.stock,
                precioVenta: prod.precioVenta,
                precioCompra: prod.precioCompra,
                cantidadVendida: stats.cantidad,
                totalRecaudado: stats.total,
                transacciones: stats.transacciones,
            };
        });
    }, [productos, selectedCategory, currentPeriodSales]);

    // 4. Métricas Clave (KPIs)
    const kpis = useMemo(() => {
        const totalUnidades = productsPeriodStats.reduce(
            (acc, p) => acc + p.cantidadVendida,
            0
        );
        const totalIngresos = productsPeriodStats.reduce(
            (acc, p) => acc + p.totalRecaudado,
            0
        );

        const sortedByMetric = [...productsPeriodStats].sort((a, b) =>
            metricType === "cantidad"
                ? b.cantidadVendida - a.cantidadVendida
                : b.totalRecaudado - a.totalRecaudado
        );

        const topProduct =
            sortedByMetric.length > 0 &&
            (metricType === "cantidad"
                ? sortedByMetric[0].cantidadVendida > 0
                : sortedByMetric[0].totalRecaudado > 0)
                ? sortedByMetric[0]
                : null;
        const bottomProduct =
            sortedByMetric.length > 0
                ? sortedByMetric[sortedByMetric.length - 1]
                : null;
        const ticketPromedio = totalUnidades > 0 ? totalIngresos / totalUnidades : 0;
        const productosConVentas = productsPeriodStats.filter(
            (p) => p.cantidadVendida > 0
        ).length;
        const totalProductosCatalogo = productsPeriodStats.length;
        const rotationShare =
            totalProductosCatalogo > 0
                ? Math.round((productosConVentas / totalProductosCatalogo) * 100)
                : 0;

        return {
            totalUnidades,
            totalIngresos,
            topProduct,
            bottomProduct,
            ticketPromedio,
            productosConVentas,
            totalProductosCatalogo,
            rotationShare,
        };
    }, [productsPeriodStats, metricType]);

    // 5. Data para MODO 1: Top 5 Más Vendidos y Menos Vendidos
    const topBottomChartData: ChartItem[] = useMemo(() => {
        const sorted = [...productsPeriodStats].sort((a, b) => {
            if (metricType === "cantidad") {
                return b.cantidadVendida - a.cantidadVendida;
            }
            return b.totalRecaudado - a.totalRecaudado;
        });

        const top5Items: ChartItem[] = sorted.slice(0, 5).map((item, idx) => ({
            ...item,
            rank: idx + 1,
            type: "top",
            displayName:
                item.nombre.length > 18
                    ? `${item.nombre.substring(0, 16)}…`
                    : item.nombre,
            valor: metricType === "cantidad" ? item.cantidadVendida : item.totalRecaudado,
        }));

        const bottom5Items: ChartItem[] = sorted
            .slice(-5)
            .reverse()
            .map((item, idx) => ({
                ...item,
                rank: sorted.length - idx,
                type: "bottom",
                displayName:
                    item.nombre.length > 18
                        ? `${item.nombre.substring(0, 16)}…`
                        : item.nombre,
                valor:
                    metricType === "cantidad"
                        ? item.cantidadVendida
                        : item.totalRecaudado,
            }));

        if (topBottomSubFilter === "top5") return top5Items;
        if (topBottomSubFilter === "bottom5") return bottom5Items;

        const combined: ChartItem[] = [...top5Items];
        bottom5Items.forEach((bItem) => {
            if (!combined.some((c) => c.id === bItem.id)) {
                combined.push(bItem);
            }
        });
        return combined;
    }, [productsPeriodStats, metricType, topBottomSubFilter]);

    // 6. Data para MODO 2: Evolución Mensual de un Producto en el Año
    const singleProductMonthlyData = useMemo(() => {
        const targetProd =
            productos.find((p) => p.id === effectiveProductId) || productos[0];
        if (!targetProd) return [];

        const monthlyStats = Array.from({ length: 12 }, (_, i) => ({
            monthIndex: i,
            mes: MESES[i].short,
            mesCompleto: MESES[i].name,
            cantidad: 0,
            total: 0,
            precioUnitario: targetProd.precioVenta,
            nombreProducto: targetProd.nombre,
        }));

        yearFilteredSales
            .filter((sale) => sale.productoId === targetProd.id)
            .forEach((sale) => {
                const d = new Date(sale.fecha);
                const m = d.getMonth();
                if (m >= 0 && m < 12) {
                    monthlyStats[m].cantidad += sale.cantidad;
                    monthlyStats[m].total += sale.total;
                }
            });

        return monthlyStats.map((item) => ({
            ...item,
            valor: metricType === "cantidad" ? item.cantidad : item.total,
        }));
    }, [productos, effectiveProductId, yearFilteredSales, metricType]);

    // Estadísticas anuales del producto seleccionado
    const selectedProductAnnualTotal = useMemo(() => {
        const totalQty = singleProductMonthlyData.reduce(
            (acc, curr) => acc + curr.cantidad,
            0
        );
        const totalMonto = singleProductMonthlyData.reduce(
            (acc, curr) => acc + curr.total,
            0
        );
        const peakMonth = [...singleProductMonthlyData].sort(
            (a, b) => b.cantidad - a.cantidad
        )[0];

        return {
            totalQty,
            totalMonto,
            peakMonth:
                peakMonth && peakMonth.cantidad > 0
                    ? peakMonth.mesCompleto
                    : "Sin ventas",
        };
    }, [singleProductMonthlyData]);

    // 7. Data para MODO 3: Visión Anual 12 Meses
    const allMonthsOverviewData = useMemo(() => {
        return Array.from({ length: 12 }, (_, i) => {
            const monthSales = yearFilteredSales.filter(
                (s) => new Date(s.fecha).getMonth() === i
            );
            const cantidad = monthSales.reduce((acc, s) => acc + s.cantidad, 0);
            const total = monthSales.reduce((acc, s) => acc + s.total, 0);

            const productSalesMonth = new Map<string, number>();
            monthSales.forEach((s) => {
                productSalesMonth.set(
                    s.productoNombre,
                    (productSalesMonth.get(s.productoNombre) || 0) + s.cantidad
                );
            });

            let topProduct = "Sin ventas";
            let maxCount = 0;
            productSalesMonth.forEach((count, name) => {
                if (count > maxCount) {
                    maxCount = count;
                    topProduct = name;
                }
            });

            return {
                monthIndex: i,
                mes: MESES[i].short,
                mesCompleto: MESES[i].name,
                cantidad,
                total,
                topProduct,
                topProductCount: maxCount,
                valor: metricType === "cantidad" ? cantidad : total,
            };
        });
    }, [yearFilteredSales, metricType]);

    // 8. Tabla detallada filtrada
    const filteredTableProducts = useMemo(() => {
        let list = [...productsPeriodStats];

        if (searchTable.trim()) {
            const query = searchTable.toLowerCase().trim();
            list = list.filter(
                (p) =>
                    p.nombre.toLowerCase().includes(query) ||
                    p.categoriaNombre.toLowerCase().includes(query)
            );
        }

        list.sort((a, b) =>
            metricType === "cantidad"
                ? b.cantidadVendida - a.cantidadVendida
                : b.totalRecaudado - a.totalRecaudado
        );
        return list;
    }, [productsPeriodStats, searchTable, metricType]);

    const tableTotals = useMemo(() => {
        let unidades = 0;
        let recaudacion = 0;
        let stockTotal = 0;
        for (const p of filteredTableProducts) {
            unidades += p.cantidadVendida;
            recaudacion += p.totalRecaudado;
            stockTotal += p.stock;
        }
        const share =
            metricType === "cantidad"
                ? kpis.totalUnidades > 0
                    ? (unidades / kpis.totalUnidades) * 100
                    : 0
                : kpis.totalIngresos > 0
                  ? (recaudacion / kpis.totalIngresos) * 100
                  : 0;
        return { unidades, recaudacion, stockTotal, share };
    }, [filteredTableProducts, kpis.totalIngresos, kpis.totalUnidades, metricType]);

    const maxMetricInTable = useMemo(() => {
        const vals = productsPeriodStats.map((p) =>
            metricType === "cantidad" ? p.cantidadVendida : p.totalRecaudado
        );
        return Math.max(...vals, 1);
    }, [productsPeriodStats, metricType]);

    const getMonthLabel = (mKey: string) => {
        if (mKey === "all") return "Todo el año";
        const m = MESES.find((item) => item.key === mKey);
        return m ? m.name : "Mes";
    };

    const hasActiveFilters =
        selectedMonth !== "all" ||
        selectedCategory !== "all" ||
        topBottomSubFilter !== "all" ||
        searchTable !== "";

    const handleResetFilters = () => {
        setSelectedMonth("all");
        setSelectedCategory("all");
        setTopBottomSubFilter("all");
        setSearchTable("");
    };

    const handleViewProductChart = (prodId: string) => {
        setSelectedProductId(prodId);
        setViewMode("single_product");
        setTimeout(() => {
            chartSectionRef.current?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }, 50);
    };

    const periodText = `${getMonthLabel(selectedMonth)} ${selectedYear}`;
    const selectedProductName =
        productos.find((p) => p.id === effectiveProductId)?.nombre || "Producto";

    const chartModeTabs: {
        id: "top_bottom" | "single_product" | "monthly_overview";
        label: string;
    }[] = [
        { id: "top_bottom", label: "Top 5 comparativa" },
        { id: "single_product", label: "Evolución por producto" },
        { id: "monthly_overview", label: "Visión anual 12 meses" },
    ];

    return (
        <div className="w-full space-y-5 pb-12 font-sans text-zinc-950">
            {/* 1. Header: Breadcrumb, Noun Title, Live Finding & Metric Switcher */}
            <header className="space-y-2 border-b border-zinc-200 pb-5">
                <nav
                    aria-label="Ruta de navegación"
                    className="flex items-center gap-1.5 text-xs text-zinc-600"
                >
                    <Link
                        href="/dashboard/market"
                        className="hover:text-zinc-950 transition-colors"
                    >
                        Market
                    </Link>
                    <span className="text-zinc-400" aria-hidden="true">
                        /
                    </span>
                    <span className="text-zinc-900 font-medium">
                        Reporte por producto
                    </span>
                </nav>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Reporte por producto
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-600 max-w-3xl leading-relaxed tabular-nums">
                            {kpis.totalUnidades > 0 ? (
                                <>
                                    <span className="font-medium text-zinc-950">
                                        {NUMBER_FORMAT.format(kpis.totalUnidades)} uds
                                    </span>{" "}
                                    vendidas por{" "}
                                    <span className="font-medium text-zinc-950">
                                        {formatPrice(kpis.totalIngresos)}
                                    </span>{" "}
                                    en {periodText} ·{" "}
                                    {NUMBER_FORMAT.format(kpis.productosConVentas)} de{" "}
                                    {NUMBER_FORMAT.format(kpis.totalProductosCatalogo)} artículos
                                    con rotación
                                    {kpis.topProduct
                                        ? ` · Lidera ${kpis.topProduct.nombre} (${NUMBER_FORMAT.format(kpis.topProduct.cantidadVendida)} uds).`
                                        : "."}
                                </>
                            ) : (
                                `Sin ventas registradas en ${periodText} para los filtros seleccionados.`
                            )}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
                        {/* Metric Segmented Control */}
                        <div
                            role="group"
                            aria-label="Métrica de análisis"
                            className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-100 p-0.5 h-9"
                        >
                            <button
                                type="button"
                                aria-pressed={metricType === "cantidad"}
                                onClick={() => setMetricType("cantidad")}
                                className={cn(
                                    "h-7 px-3 rounded text-xs font-medium transition-colors cursor-pointer",
                                    metricType === "cantidad"
                                        ? "bg-white text-zinc-950 border border-zinc-200"
                                        : "text-zinc-600 hover:text-zinc-950 border border-transparent"
                                )}
                            >
                                Cantidad (uds)
                            </button>
                            <button
                                type="button"
                                aria-pressed={metricType === "monto"}
                                onClick={() => setMetricType("monto")}
                                className={cn(
                                    "h-7 px-3 rounded text-xs font-medium transition-colors cursor-pointer",
                                    metricType === "monto"
                                        ? "bg-white text-zinc-950 border border-zinc-200"
                                        : "text-zinc-600 hover:text-zinc-950 border border-transparent"
                                )}
                            >
                                Ingresos (S/)
                            </button>
                        </div>

                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={handleResetFilters}
                                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                            >
                                <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                                <span>Restablecer</span>
                            </button>
                        )}
                    </div>
                </div>
            </header>

            {/* 2. Divided Operational KPI Strip (Achromatic ledger: active metric leads) */}
            <section
                aria-label="Indicadores de rendimiento del período"
                className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200"
            >
                {/* Metric 1: Unidades vendidas */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Unidades vendidas
                    </span>
                    <div className="flex items-baseline gap-1.5 tabular-nums">
                        <span
                            className={cn(
                                "font-semibold text-zinc-950 tracking-tight",
                                metricType === "cantidad"
                                    ? "text-2xl sm:text-3xl"
                                    : "text-xl sm:text-2xl"
                            )}
                        >
                            {NUMBER_FORMAT.format(kpis.totalUnidades)}
                        </span>
                        <span className="text-xs text-zinc-600">uds</span>
                    </div>
                    <div className="space-y-1.5">
                        <div className="w-full h-1 rounded-full bg-zinc-100 overflow-hidden">
                            <div
                                className="h-full rounded-full bg-[#1d5fbf] transition-[width] duration-200"
                                style={{ width: `${kpis.rotationShare}%` }}
                            />
                        </div>
                        <p className="text-xs text-zinc-600 tabular-nums">
                            <span className="font-medium text-zinc-900">
                                {kpis.productosConVentas}
                            </span>{" "}
                            de {kpis.totalProductosCatalogo} con rotación ({kpis.rotationShare}%)
                        </p>
                    </div>
                </div>

                {/* Metric 2: Recaudación total */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Recaudación total
                    </span>
                    <div
                        className={cn(
                            "font-semibold text-zinc-950 tracking-tight tabular-nums",
                            metricType === "monto"
                                ? "text-2xl sm:text-3xl"
                                : "text-xl sm:text-2xl"
                        )}
                    >
                        {formatPrice(kpis.totalIngresos)}
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        Ticket promedio {formatPrice(kpis.ticketPromedio)} por unidad
                    </p>
                </div>

                {/* Metric 3: Mayor rotación */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Mayor rotación
                    </span>
                    <div
                        className="text-base sm:text-lg font-semibold text-zinc-950 truncate tracking-tight"
                        title={kpis.topProduct?.nombre || "Sin actividad"}
                    >
                        {kpis.topProduct ? kpis.topProduct.nombre : "—"}
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        {kpis.topProduct ? (
                            <>
                                <span className="font-medium text-[#247b50]">
                                    {NUMBER_FORMAT.format(kpis.topProduct.cantidadVendida)} uds
                                </span>{" "}
                                · {formatPrice(kpis.topProduct.totalRecaudado)}
                            </>
                        ) : (
                            "Sin ventas en este período"
                        )}
                    </p>
                </div>

                {/* Metric 4: Menor rotación */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between gap-2">
                    <span className="text-xs font-medium text-zinc-600">
                        Menor rotación
                    </span>
                    <div
                        className="text-base sm:text-lg font-semibold text-zinc-950 truncate tracking-tight"
                        title={kpis.bottomProduct?.nombre || "Sin registros"}
                    >
                        {kpis.bottomProduct ? kpis.bottomProduct.nombre : "—"}
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        {kpis.bottomProduct ? (
                            <>
                                <span className="font-medium text-zinc-900">
                                    {NUMBER_FORMAT.format(kpis.bottomProduct.cantidadVendida)} uds
                                </span>{" "}
                                · Stock {NUMBER_FORMAT.format(kpis.bottomProduct.stock)} uds
                            </>
                        ) : (
                            "Sin registros en catálogo"
                        )}
                    </p>
                </div>
            </section>

            {/* 3. Period & Category Filter Strip */}
            <section
                aria-label="Filtros de período y categoría"
                className="rounded-lg border border-zinc-200 bg-white p-4 space-y-3"
            >
                {/* Row 1: Year + Months */}
                <div className="flex flex-col md:flex-row md:items-center gap-2.5">
                    <div className="flex items-center gap-2 shrink-0">
                        <label
                            htmlFor="reporte-year"
                            className="text-xs font-medium text-zinc-600"
                        >
                            Período
                        </label>
                        <select
                            id="reporte-year"
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="h-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-md px-2.5 text-zinc-950 text-xs font-medium focus:outline-hidden cursor-pointer transition-colors"
                        >
                            {availableYears.map((y) => (
                                <option key={y} value={y.toString()}>
                                    {y}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
                        <button
                            type="button"
                            onClick={() => setSelectedMonth("all")}
                            className={cn(
                                "shrink-0 h-8 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer border",
                                selectedMonth === "all"
                                    ? "bg-zinc-900 text-white border-zinc-900"
                                    : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950"
                            )}
                        >
                            Todo el año
                        </button>

                        {MESES.map((m) => {
                            const act = monthsActivityMap.get(parseInt(m.key, 10)) || {
                                units: 0,
                                amount: 0,
                            };
                            const isSelected = selectedMonth === m.key;
                            const hasSales = act.units > 0;

                            return (
                                <button
                                    key={m.key}
                                    type="button"
                                    onClick={() => setSelectedMonth(m.key)}
                                    className={cn(
                                        "shrink-0 h-8 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 border",
                                        isSelected
                                            ? "bg-zinc-900 text-white border-zinc-900"
                                            : hasSales
                                              ? "bg-white border-zinc-200 text-zinc-900 hover:bg-zinc-50"
                                              : "bg-zinc-50 border-zinc-200 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                                    )}
                                >
                                    <span>{m.short}</span>
                                    {hasSales && (
                                        <span
                                            className={cn(
                                                "size-1.5 rounded-full shrink-0",
                                                isSelected ? "bg-white" : "bg-[#1d5fbf]"
                                            )}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Row 2: Categories */}
                <div className="flex flex-col md:flex-row md:items-center gap-2.5 pt-3 border-t border-zinc-100">
                    <span className="text-xs font-medium text-zinc-600 shrink-0">
                        Categoría
                    </span>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                        {categoryOptions.map((cat) => {
                            const isSelected = selectedCategory === cat.key;
                            return (
                                <button
                                    key={cat.key}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat.key)}
                                    className={cn(
                                        "shrink-0 h-8 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer inline-flex items-center gap-1.5 border tabular-nums",
                                        isSelected
                                            ? "bg-zinc-900 text-white border-zinc-900"
                                            : "bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950"
                                    )}
                                >
                                    <span>{cat.label}</span>
                                    <span
                                        className={cn(
                                            "text-[11px]",
                                            isSelected ? "text-zinc-300" : "text-zinc-600"
                                        )}
                                    >
                                        {cat.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* 4. Ranking & Product Breakdown Table */}
            <section
                aria-label="Desglose y ranking por producto"
                className="rounded-lg border border-zinc-200 bg-white overflow-hidden"
            >
                {/* Section Header + Search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 border-b border-zinc-200">
                    <div className="space-y-0.5">
                        <h2 className="text-base font-semibold text-zinc-950 tracking-tight">
                            Desglose y ranking por producto
                        </h2>
                        <p className="text-xs text-zinc-600 tabular-nums">
                            {NUMBER_FORMAT.format(filteredTableProducts.length)}{" "}
                            {filteredTableProducts.length === 1 ? "producto" : "productos"} ·
                            Ordenado por{" "}
                            {metricType === "cantidad" ? "unidades vendidas" : "recaudación"} en{" "}
                            {periodText}
                        </p>
                    </div>

                    <div className="relative w-full sm:w-72">
                        <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                        <input
                            type="text"
                            value={searchTable}
                            onChange={(e) => setSearchTable(e.target.value)}
                            aria-label="Buscar producto o categoría"
                            placeholder="Buscar producto o categoría..."
                            className="w-full h-9 pl-9 pr-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-md text-xs text-zinc-950 placeholder:text-zinc-600 focus:outline-hidden transition-colors"
                        />
                        {searchTable && (
                            <button
                                type="button"
                                onClick={() => setSearchTable("")}
                                aria-label="Limpiar búsqueda"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                            >
                                <XMarkIcon className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                </div>

                {filteredTableProducts.length === 0 ? (
                    <div className="py-12 px-6 text-center text-xs text-zinc-600">
                        No se encontraron productos para el criterio de búsqueda o filtros
                        seleccionados.
                    </div>
                ) : (
                    <>
                        {/* Mobile two-line list (< sm) */}
                        <div className="sm:hidden divide-y divide-zinc-100">
                            {filteredTableProducts.map((prod, index) => {
                                const denominator =
                                    metricType === "cantidad"
                                        ? kpis.totalUnidades
                                        : kpis.totalIngresos;
                                const numerator =
                                    metricType === "cantidad"
                                        ? prod.cantidadVendida
                                        : prod.totalRecaudado;
                                const percentage =
                                    denominator > 0 ? (numerator / denominator) * 100 : 0;

                                return (
                                    <div key={prod.id} className="p-4 space-y-2">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium text-zinc-950 truncate">
                                                    <span className="text-zinc-600 mr-1.5 tabular-nums">
                                                        {index + 1}.
                                                    </span>
                                                    {prod.nombre}
                                                </p>
                                                <p className="text-xs text-zinc-600 truncate tabular-nums">
                                                    {prod.categoriaNombre} · Stock{" "}
                                                    {NUMBER_FORMAT.format(prod.stock)} uds
                                                </p>
                                            </div>
                                            <div className="text-right shrink-0 tabular-nums">
                                                <p className="text-sm font-semibold text-zinc-950">
                                                    {metricType === "cantidad"
                                                        ? `${NUMBER_FORMAT.format(prod.cantidadVendida)} uds`
                                                        : formatPrice(prod.totalRecaudado)}
                                                </p>
                                                <p className="text-[11px] text-zinc-600">
                                                    {metricType === "cantidad"
                                                        ? formatPrice(prod.totalRecaudado)
                                                        : `${NUMBER_FORMAT.format(prod.cantidadVendida)} uds`}{" "}
                                                    · {percentage.toFixed(1)}%
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-[11px] text-zinc-600 tabular-nums">
                                                Precio {formatPrice(prod.precioVenta)}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => handleViewProductChart(prod.id)}
                                                className="inline-flex items-center gap-1 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 text-xs font-medium cursor-pointer"
                                            >
                                                <ChartBarIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>Gráfico</span>
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Desktop & Tablet Table (>= sm) */}
                        <div className="hidden sm:block overflow-x-auto max-h-[520px] overflow-y-auto">
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 bg-white z-10 border-b border-zinc-200">
                                    <tr className="text-xs text-zinc-600">
                                        <th className="py-3 px-4 font-medium w-12 text-right">#</th>
                                        <th className="py-3 px-4 font-medium">Producto</th>
                                        <th className="py-3 px-4 font-medium">Categoría</th>
                                        <th className="py-3 px-4 font-medium text-right">
                                            Precio venta
                                        </th>
                                        <th className="py-3 px-4 font-medium text-right">Stock</th>
                                        <th className="py-3 px-4 font-medium text-right">
                                            Uds vendidas
                                        </th>
                                        <th className="py-3 px-4 font-medium text-right">
                                            Recaudación
                                        </th>
                                        <th className="py-3 px-4 font-medium text-right w-40">
                                            Contribución
                                        </th>
                                        <th className="py-3 px-4 font-medium text-right w-28">
                                            Acción
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100 text-xs">
                                    {filteredTableProducts.map((prod, index) => {
                                        const denominator =
                                            metricType === "cantidad"
                                                ? kpis.totalUnidades
                                                : kpis.totalIngresos;
                                        const numerator =
                                            metricType === "cantidad"
                                                ? prod.cantidadVendida
                                                : prod.totalRecaudado;
                                        const percentage =
                                            denominator > 0
                                                ? (numerator / denominator) * 100
                                                : 0;
                                        const barWidth =
                                            numerator > 0
                                                ? Math.min(
                                                      (numerator / maxMetricInTable) * 100,
                                                      100
                                                  )
                                                : 0;

                                        const isTopRank = index < 5 && numerator > 0;
                                        const isZeroSales = prod.cantidadVendida === 0;
                                        const isOutOfStock = prod.stock <= 0;
                                        const isLowStock = prod.stock > 0 && prod.stock <= 5;

                                        return (
                                            <tr
                                                key={prod.id}
                                                className="hover:bg-zinc-50 transition-colors"
                                            >
                                                <td className="py-3 px-4 text-right tabular-nums text-zinc-600">
                                                    <span
                                                        className={cn(
                                                            isTopRank && "font-semibold text-zinc-950"
                                                        )}
                                                    >
                                                        {index + 1}
                                                    </span>
                                                </td>

                                                <td className="py-3 px-4">
                                                    <div className="min-w-[180px]">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleViewProductChart(prod.id)
                                                            }
                                                            className="block font-medium text-zinc-950 hover:underline underline-offset-2 text-sm text-left truncate max-w-[260px] cursor-pointer"
                                                        >
                                                            {prod.nombre}
                                                        </button>
                                                        {isTopRank ? (
                                                            <span className="text-[11px] text-[#247b50] font-medium">
                                                                Top rotación
                                                            </span>
                                                        ) : isZeroSales ? (
                                                            <span className="text-[11px] text-zinc-600">
                                                                Sin ventas en el período
                                                            </span>
                                                        ) : null}
                                                    </div>
                                                </td>

                                                <td className="py-3 px-4 text-zinc-700 whitespace-nowrap">
                                                    {prod.categoriaNombre}
                                                </td>

                                                <td className="py-3 px-4 text-right text-zinc-700 tabular-nums whitespace-nowrap">
                                                    {formatPrice(prod.precioVenta)}
                                                </td>

                                                <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                                                    {isOutOfStock ? (
                                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#ffedea] text-[#831c1e] border border-rose-200">
                                                            <span className="size-1.5 rounded-full bg-[#c4242a] shrink-0" />
                                                            <span>Agotado</span>
                                                        </span>
                                                    ) : isLowStock ? (
                                                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-medium bg-[#fffbeb] text-[#92400e] border border-[#fde68a]">
                                                            <span className="size-1.5 rounded-full bg-amber-600 shrink-0" />
                                                            <span>{prod.stock} uds</span>
                                                        </span>
                                                    ) : (
                                                        <span className="text-zinc-800 font-medium">
                                                            {NUMBER_FORMAT.format(prod.stock)} uds
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                                    {NUMBER_FORMAT.format(prod.cantidadVendida)}
                                                </td>

                                                <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                                    {formatPrice(prod.totalRecaudado)}
                                                </td>

                                                <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                                                    <div className="inline-flex items-center justify-end gap-2.5 w-32">
                                                        <div className="flex-1 bg-zinc-100 rounded-full h-1 overflow-hidden">
                                                            {barWidth > 0 && (
                                                                <div
                                                                    className="h-full rounded-full bg-[#1d5fbf]"
                                                                    style={{ width: `${barWidth}%` }}
                                                                />
                                                            )}
                                                        </div>
                                                        <span className="text-[11px] text-zinc-700 w-10 text-right">
                                                            {percentage.toFixed(1)}%
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleViewProductChart(prod.id)
                                                        }
                                                        title={`Ver gráfico mensual de ${prod.nombre}`}
                                                        className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 transition-colors text-xs font-medium cursor-pointer"
                                                    >
                                                        <ChartBarIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                        <span>Gráfico</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>

                                {/* Arithmetic reconciliation footer */}
                                <tfoot className="border-t border-zinc-200 bg-zinc-50 text-xs">
                                    <tr>
                                        <td
                                            colSpan={4}
                                            className="py-3 px-4 text-zinc-600 tabular-nums"
                                        >
                                            Total en tabla ({filteredTableProducts.length}{" "}
                                            {filteredTableProducts.length === 1
                                                ? "producto"
                                                : "productos"}
                                            )
                                        </td>
                                        <td className="py-3 px-4 text-right font-medium text-zinc-800 tabular-nums whitespace-nowrap">
                                            {NUMBER_FORMAT.format(tableTotals.stockTotal)} uds
                                        </td>
                                        <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                            {NUMBER_FORMAT.format(tableTotals.unidades)}
                                        </td>
                                        <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                            {formatPrice(tableTotals.recaudacion)}
                                        </td>
                                        <td className="py-3 px-4 text-right font-medium text-zinc-700 tabular-nums whitespace-nowrap">
                                            {tableTotals.share.toFixed(1)}%
                                        </td>
                                        <td className="py-3 px-4" />
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </>
                )}
            </section>

            {/* 5. Analytical Chart Section */}
            <section
                ref={chartSectionRef}
                aria-label="Análisis gráfico de distribución y tendencias"
                className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-5 scroll-mt-6"
            >
                {/* Chart Section Header + Underline Mode Tabs */}
                <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                        <div className="space-y-0.5">
                            <h2 className="text-base font-semibold text-zinc-950 tracking-tight">
                                Distribución y tendencia mensual
                            </h2>
                            <p className="text-xs text-zinc-600 tabular-nums">
                                {viewMode === "top_bottom" &&
                                    `${periodText} · ${
                                        metricType === "cantidad"
                                            ? "Unidades vendidas"
                                            : "Ingresos totales (S/)"
                                    }`}
                                {viewMode === "single_product" &&
                                    `${selectedProductName} en ${selectedYear} · ${NUMBER_FORMAT.format(selectedProductAnnualTotal.totalQty)} uds (${formatPrice(selectedProductAnnualTotal.totalMonto)}) · Pico en ${selectedProductAnnualTotal.peakMonth}`}
                                {viewMode === "monthly_overview" &&
                                    `Consolidado mensual del año ${selectedYear} · ${
                                        metricType === "cantidad"
                                            ? "Unidades vendidas"
                                            : "Ingresos totales (S/)"
                                    }`}
                            </p>
                        </div>

                        {/* Legend only when comparing 2 groups (single series needs no legend) */}
                        {viewMode === "top_bottom" && topBottomSubFilter === "all" && (
                            <div className="flex items-center gap-4 text-xs text-zinc-600 shrink-0">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="size-2 rounded-full bg-[#1d5fbf]" />
                                    <span>Más vendidos</span>
                                </span>
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="size-2 rounded-full bg-zinc-400" />
                                    <span>Menor rotación</span>
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Underline Mode Tabs */}
                    <div
                        role="tablist"
                        aria-label="Modo de visualización del gráfico"
                        className="flex items-center gap-5 border-b border-zinc-200 overflow-x-auto"
                    >
                        {chartModeTabs.map((tab) => {
                            const isActive = viewMode === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => setViewMode(tab.id)}
                                    className={cn(
                                        "pb-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer border-b-2 -mb-px",
                                        isActive
                                            ? "border-zinc-950 text-zinc-950"
                                            : "border-transparent text-zinc-600 hover:text-zinc-950"
                                    )}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Sub-controls per Chart Mode */}
                {viewMode === "top_bottom" && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div
                            role="group"
                            aria-label="Subfiltro de ranking"
                            className="inline-flex items-center rounded-md border border-zinc-200 bg-zinc-100 p-0.5 h-8"
                        >
                            {(
                                [
                                    { key: "all", label: "Ambos grupos" },
                                    { key: "top5", label: "Solo más vendidos" },
                                    { key: "bottom5", label: "Solo menor rotación" },
                                ] as const
                            ).map((opt) => (
                                <button
                                    key={opt.key}
                                    type="button"
                                    aria-pressed={topBottomSubFilter === opt.key}
                                    onClick={() => setTopBottomSubFilter(opt.key)}
                                    className={cn(
                                        "h-6.5 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer",
                                        topBottomSubFilter === opt.key
                                            ? "bg-white text-zinc-950 border border-zinc-200"
                                            : "text-zinc-600 hover:text-zinc-950 border border-transparent"
                                    )}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setChartOrientation((prev) =>
                                    prev === "vertical" ? "horizontal" : "vertical"
                                )
                            }
                            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                        >
                            <ArrowsRightLeftIcon className="w-3.5 h-3.5 text-zinc-500" />
                            <span>
                                {chartOrientation === "horizontal"
                                    ? "Cambiar a barras verticales"
                                    : "Cambiar a barras horizontales"}
                            </span>
                        </button>
                    </div>
                )}

                {viewMode === "single_product" && (
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                        <label
                            htmlFor="reporte-single-product"
                            className="text-zinc-600 font-medium"
                        >
                            Producto:
                        </label>
                        <select
                            id="reporte-single-product"
                            value={effectiveProductId}
                            onChange={(e) => setSelectedProductId(e.target.value)}
                            className="h-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-md px-2.5 text-zinc-950 text-xs font-medium focus:outline-hidden max-w-xs truncate cursor-pointer transition-colors"
                        >
                            {productos.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.nombre} ({p.categoriaNombre})
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                {/* Recharts Render Container */}
                <div className="w-full min-h-[340px]">
                    {!isMounted ? (
                        <div className="flex items-center justify-center h-[340px] text-zinc-600 text-xs">
                            Cargando gráfico...
                        </div>
                    ) : viewMode === "top_bottom" && topBottomChartData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-[340px] gap-2 text-center rounded-lg border border-dashed border-zinc-300 px-6">
                            <TagIcon className="w-7 h-7 text-zinc-400 stroke-1" />
                            <p className="text-sm font-medium text-zinc-950">
                                Sin ventas registradas para este período
                            </p>
                            <p className="text-xs text-zinc-600 max-w-sm">
                                Selecciona otro mes, año o categoría para consultar la rotación.
                            </p>
                        </div>
                    ) : viewMode === "top_bottom" ? (
                        chartOrientation === "vertical" ? (
                            <ResponsiveContainer width="100%" height={360} debounce={50}>
                                <BarChart
                                    data={topBottomChartData}
                                    margin={{ top: 12, right: 16, left: 4, bottom: 16 }}
                                >
                                    <CartesianGrid
                                        stroke="#e5e5e5"
                                        vertical={false}
                                    />
                                    <XAxis
                                        dataKey="displayName"
                                        stroke="#d4d4d8"
                                        tick={{ fill: "#52525b", fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={{ stroke: "#d4d4d8" }}
                                    />
                                    <YAxis
                                        stroke="#d4d4d8"
                                        tick={{ fill: "#52525b", fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(val) =>
                                            metricType === "monto"
                                                ? `S/${val}`
                                                : String(val)
                                        }
                                    />
                                    <RechartsTooltip
                                        content={<ChartTooltip metricType={metricType} />}
                                        cursor={{ fill: "rgba(24, 24, 27, 0.04)" }}
                                        isAnimationActive={false}
                                    />
                                    <Bar
                                        dataKey="valor"
                                        radius={[2, 2, 0, 0]}
                                        maxBarSize={44}
                                        isAnimationActive={false}
                                    >
                                        {topBottomChartData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={
                                                    entry.type === "top"
                                                        ? DATA_HUE
                                                        : SECONDARY_BAR_NEUTRAL
                                                }
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <ResponsiveContainer
                                width="100%"
                                height={Math.max(topBottomChartData.length * 40, 340)}
                                debounce={50}
                            >
                                <BarChart
                                    data={topBottomChartData}
                                    layout="vertical"
                                    margin={{ top: 8, right: 24, left: 20, bottom: 12 }}
                                >
                                    <CartesianGrid
                                        stroke="#e5e5e5"
                                        horizontal={false}
                                    />
                                    <XAxis
                                        type="number"
                                        stroke="#d4d4d8"
                                        tick={{ fill: "#52525b", fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={{ stroke: "#d4d4d8" }}
                                        tickFormatter={(val) =>
                                            metricType === "monto"
                                                ? `S/${val}`
                                                : String(val)
                                        }
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="displayName"
                                        stroke="#d4d4d8"
                                        tick={{ fill: "#18181b", fontSize: 12 }}
                                        tickLine={false}
                                        axisLine={false}
                                        width={132}
                                    />
                                    <RechartsTooltip
                                        content={<ChartTooltip metricType={metricType} />}
                                        cursor={{ fill: "rgba(24, 24, 27, 0.04)" }}
                                        isAnimationActive={false}
                                    />
                                    <Bar
                                        dataKey="valor"
                                        radius={[0, 2, 2, 0]}
                                        maxBarSize={24}
                                        isAnimationActive={false}
                                    >
                                        {topBottomChartData.map((entry, index) => (
                                            <Cell
                                                key={`cell-h-${index}`}
                                                fill={
                                                    entry.type === "top"
                                                        ? DATA_HUE
                                                        : SECONDARY_BAR_NEUTRAL
                                                }
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )
                    ) : viewMode === "single_product" ? (
                        <ResponsiveContainer width="100%" height={340} debounce={50}>
                            <BarChart
                                data={singleProductMonthlyData}
                                margin={{ top: 12, right: 16, left: 4, bottom: 12 }}
                            >
                                <CartesianGrid stroke="#e5e5e5" vertical={false} />
                                <XAxis
                                    dataKey="mes"
                                    stroke="#d4d4d8"
                                    tick={{ fill: "#52525b", fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={{ stroke: "#d4d4d8" }}
                                />
                                <YAxis
                                    stroke="#d4d4d8"
                                    tick={{ fill: "#52525b", fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(val) =>
                                        metricType === "monto" ? `S/${val}` : String(val)
                                    }
                                />
                                <RechartsTooltip
                                    content={<ChartTooltip metricType={metricType} />}
                                    cursor={{ fill: "rgba(24, 24, 27, 0.04)" }}
                                    isAnimationActive={false}
                                />
                                <Bar
                                    dataKey="valor"
                                    fill={DATA_HUE}
                                    radius={[2, 2, 0, 0]}
                                    maxBarSize={36}
                                    isAnimationActive={false}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <ResponsiveContainer width="100%" height={340} debounce={50}>
                            <BarChart
                                data={allMonthsOverviewData}
                                margin={{ top: 12, right: 16, left: 4, bottom: 12 }}
                            >
                                <CartesianGrid stroke="#e5e5e5" vertical={false} />
                                <XAxis
                                    dataKey="mes"
                                    stroke="#d4d4d8"
                                    tick={{ fill: "#52525b", fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={{ stroke: "#d4d4d8" }}
                                />
                                <YAxis
                                    stroke="#d4d4d8"
                                    tick={{ fill: "#52525b", fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(val) =>
                                        metricType === "monto" ? `S/${val}` : String(val)
                                    }
                                />
                                <RechartsTooltip
                                    content={<ChartTooltip metricType={metricType} />}
                                    cursor={{ fill: "rgba(24, 24, 27, 0.04)" }}
                                    isAnimationActive={false}
                                />
                                <Bar
                                    dataKey="valor"
                                    fill={DATA_HUE}
                                    radius={[2, 2, 0, 0]}
                                    maxBarSize={36}
                                    isAnimationActive={false}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </section>
        </div>
    );
}

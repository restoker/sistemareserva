'use client';

import React, { useState, useMemo, useEffect, useRef } from "react";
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
    BanknotesIcon,
    CubeIcon,
    ArrowTrendingUpIcon,
    ArrowTrendingDownIcon,
    CalendarDaysIcon,
    TagIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
    ArrowPathIcon,
    ArrowsRightLeftIcon,
    ArrowTopRightOnSquareIcon,
    AdjustmentsHorizontalIcon,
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
    fillColor: string;
}

export default function ResumentChart({
    productos,
    ventasItems,
    categorias,
}: ResumentChartProps) {
    const [isMounted, setIsMounted] = useState(false);
    const chartSectionRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Extraer años disponibles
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
    const [selectedYear, setSelectedYear] = useState<string>(() => {
        const currentYear = new Date().getFullYear();
        return currentYear.toString();
    });

    const [selectedMonth, setSelectedMonth] = useState<string>("all");
    const [selectedCategory, setSelectedCategory] = useState<string>("all");
    const [metricType, setMetricType] = useState<"cantidad" | "monto">("cantidad");
    const [viewMode, setViewMode] = useState<"top_bottom" | "single_product" | "monthly_overview">("top_bottom");
    const [topBottomSubFilter, setTopBottomSubFilter] = useState<"all" | "top5" | "bottom5">("all");
    const [selectedProductId, setSelectedProductId] = useState<string>(() => productos[0]?.id || "");
    const [searchTable, setSearchTable] = useState<string>("");
    const [chartOrientation, setChartOrientation] = useState<"vertical" | "horizontal">("vertical");

    // Actualizar producto seleccionado si cambia la lista
    useEffect(() => {
        if (!selectedProductId && productos.length > 0) {
            setSelectedProductId(productos[0].id);
        }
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

    // Volumen de ventas por mes para badges
    const monthsActivityMap = useMemo(() => {
        const targetYear = parseInt(selectedYear, 10);
        const map = new Map<number, { units: number; amount: number }>();
        for (let i = 0; i < 12; i++) {
            map.set(i, { units: 0, amount: 0 });
        }

        ventasItems.forEach((item) => {
            const d = new Date(item.fecha);
            if (d.getFullYear() === targetYear) {
                const m = d.getMonth();
                const current = map.get(m) || { units: 0, amount: 0 };
                current.units += item.cantidad;
                current.amount += item.total;
                map.set(m, current);
            }
        });
        return map;
    }, [ventasItems, selectedYear]);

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
        const targetProducts = selectedCategory === "all"
            ? productos
            : productos.filter((p) => p.categoriaId === selectedCategory);

        const salesMap = new Map<string, { cantidad: number; total: number; transacciones: number }>();

        currentPeriodSales.forEach((sale) => {
            const current = salesMap.get(sale.productoId) || { cantidad: 0, total: 0, transacciones: 0 };
            current.cantidad += sale.cantidad;
            current.total += sale.total;
            current.transacciones += 1;
            salesMap.set(sale.productoId, current);
        });

        return targetProducts.map((prod) => {
            const stats = salesMap.get(prod.id) || { cantidad: 0, total: 0, transacciones: 0 };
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
        const totalUnidades = productsPeriodStats.reduce((acc, p) => acc + p.cantidadVendida, 0);
        const totalIngresos = productsPeriodStats.reduce((acc, p) => acc + p.totalRecaudado, 0);

        const sortedBySales = [...productsPeriodStats].sort((a, b) => b.cantidadVendida - a.cantidadVendida);
        const topProduct = sortedBySales.length > 0 && sortedBySales[0].cantidadVendida > 0 ? sortedBySales[0] : null;
        const bottomProduct = sortedBySales.length > 0 ? sortedBySales[sortedBySales.length - 1] : null;
        const ticketPromedio = totalUnidades > 0 ? totalIngresos / totalUnidades : 0;

        return {
            totalUnidades,
            totalIngresos,
            topProduct,
            bottomProduct,
            ticketPromedio,
            productosConVentas: productsPeriodStats.filter((p) => p.cantidadVendida > 0).length,
            totalProductosCatalogo: productsPeriodStats.length,
        };
    }, [productsPeriodStats]);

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
            displayName: item.nombre.length > 20 ? `${item.nombre.substring(0, 18)}...` : item.nombre,
            valor: metricType === "cantidad" ? item.cantidadVendida : item.totalRecaudado,
            fillColor: "#10b981", // Emerald
        }));

        const bottom5Items: ChartItem[] = sorted
            .slice(-5)
            .reverse()
            .map((item, idx) => ({
                ...item,
                rank: sorted.length - idx,
                type: "bottom",
                displayName: item.nombre.length > 20 ? `${item.nombre.substring(0, 18)}...` : item.nombre,
                valor: metricType === "cantidad" ? item.cantidadVendida : item.totalRecaudado,
                fillColor: "#f43f5e", // Rose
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
        const targetProd = productos.find((p) => p.id === selectedProductId) || productos[0];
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
    }, [productos, selectedProductId, yearFilteredSales, metricType]);

    // Estadísticas anuales del producto seleccionado
    const selectedProductAnnualTotal = useMemo(() => {
        const totalQty = singleProductMonthlyData.reduce((acc, curr) => acc + curr.cantidad, 0);
        const totalMonto = singleProductMonthlyData.reduce((acc, curr) => acc + curr.total, 0);
        const peakMonth = [...singleProductMonthlyData].sort((a, b) => b.cantidad - a.cantidad)[0];
        const prodInfo = productos.find((p) => p.id === selectedProductId);

        return {
            totalQty,
            totalMonto,
            peakMonth: peakMonth && peakMonth.cantidad > 0 ? peakMonth.mesCompleto : "Sin ventas",
            stock: prodInfo?.stock ?? 0,
            precioVenta: prodInfo?.precioVenta ?? 0,
            categoriaNombre: prodInfo?.categoriaNombre ?? "General",
        };
    }, [singleProductMonthlyData, productos, selectedProductId]);

    // 7. Data para MODO 3: Visión Anual 12 Meses
    const allMonthsOverviewData = useMemo(() => {
        return Array.from({ length: 12 }, (_, i) => {
            const monthSales = yearFilteredSales.filter((s) => new Date(s.fecha).getMonth() === i);
            const cantidad = monthSales.reduce((acc, s) => acc + s.cantidad, 0);
            const total = monthSales.reduce((acc, s) => acc + s.total, 0);

            const productSalesMonth = new Map<string, number>();
            monthSales.forEach((s) => {
                productSalesMonth.set(s.productoNombre, (productSalesMonth.get(s.productoNombre) || 0) + s.cantidad);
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

        list.sort((a, b) => b.cantidadVendida - a.cantidadVendida);
        return list;
    }, [productsPeriodStats, searchTable]);

    const maxSalesInTable = useMemo(() => {
        return Math.max(...productsPeriodStats.map((p) => p.cantidadVendida), 1);
    }, [productsPeriodStats]);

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

    // Acción para ver el gráfico del producto directamente
    const handleViewProductChart = (prodId: string) => {
        setSelectedProductId(prodId);
        setViewMode("single_product");
        setTimeout(() => {
            chartSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
    };

    // Custom Tooltip Recharts
    const CustomRechartsTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            const isMonetary = metricType === "monto";

            return (
                <div className="bg-stone-900/95 border border-stone-700/90 p-3.5 rounded-xl shadow-2xl min-w-[210px] space-y-2 text-xs backdrop-blur-md pointer-events-none select-none transition-transform duration-75 ease-out animate-in fade-in-0 duration-100">
                    <div className="flex items-center justify-between gap-2 border-b border-stone-800 pb-1.5">
                        <span className="font-semibold text-stone-100 truncate max-w-[150px]">
                            {data.nombre || data.mesCompleto || data.nombreProducto || "Detalle"}
                        </span>
                        {data.type && (
                            <span
                                className={cn(
                                    "px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold uppercase",
                                    data.type === "top"
                                        ? "bg-emerald-950/80 text-emerald-300 border border-emerald-600/60"
                                        : "bg-rose-950/80 text-rose-300 border border-rose-600/60"
                                )}
                            >
                                #{data.rank}
                            </span>
                        )}
                    </div>

                    <div className="space-y-1.5 pt-0.5">
                        <div className="flex items-center justify-between text-stone-400">
                            <span>{isMonetary ? "Recaudación:" : "Unidades:"}</span>
                            <span className="font-bold text-stone-100 font-mono tabular-nums">
                                {isMonetary
                                    ? formatPrice(data.totalRecaudado ?? data.total ?? data.valor ?? 0)
                                    : `${(data.cantidadVendida ?? data.cantidad ?? data.valor ?? 0).toLocaleString()} uds`}
                            </span>
                        </div>

                        {data.cantidadVendida !== undefined && data.totalRecaudado !== undefined && (
                            <>
                                <div className="flex items-center justify-between text-stone-400">
                                    <span>Unidades:</span>
                                    <span className="font-medium text-stone-200 font-mono tabular-nums">
                                        {data.cantidadVendida.toLocaleString()} uds
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-stone-400">
                                    <span>Ingreso S/:</span>
                                    <span className="font-medium text-stone-200 font-mono tabular-nums">
                                        {formatPrice(data.totalRecaudado)}
                                    </span>
                                </div>
                            </>
                        )}

                        {data.stock !== undefined && (
                            <div className="flex items-center justify-between text-stone-500 pt-1 border-t border-stone-800">
                                <span>Stock actual:</span>
                                <span className="font-mono text-stone-300 tabular-nums">{data.stock} uds</span>
                            </div>
                        )}

                        {data.topProduct && (
                            <div className="flex items-center justify-between text-stone-400 pt-1 border-t border-stone-800">
                                <span>Producto líder:</span>
                                <span className="font-semibold text-emerald-400 truncate max-w-[120px]">
                                    {data.topProduct}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="w-full space-y-6 pb-16 font-sans">
            {/* 1. Header: Page Title and Scope */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Rendimiento y Ventas de Productos
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        Análisis estadístico de rotación de inventario, productos más y menos vendidos, y evolución comercial de ventas y consumos.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto shrink-0">
                    {/* Switcher Destacado de Métrica */}
                    <div className="flex items-center border border-stone-700/80 bg-stone-900/90 rounded-lg p-1 shadow-inner gap-1">
                        <button
                            type="button"
                            onClick={() => setMetricType("cantidad")}
                            className={cn(
                                "px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5",
                                metricType === "cantidad"
                                    ? "bg-stone-100 text-stone-950 shadow-sm"
                                    : "text-stone-400 hover:text-stone-200 hover:bg-stone-800/60"
                            )}
                        >
                            <CubeIcon className="w-3.5 h-3.5" />
                            <span>Cantidad (Uds)</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setMetricType("monto")}
                            className={cn(
                                "px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5",
                                metricType === "monto"
                                    ? "bg-stone-100 text-stone-950 shadow-sm"
                                    : "text-stone-400 hover:text-stone-200 hover:bg-stone-800/60"
                            )}
                        >
                            <BanknotesIcon className="w-3.5 h-3.5" />
                            <span>Ingresos (S/.)</span>
                        </button>
                    </div>

                    {/* Botón de Restablecer Destacado */}
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedMonth("all");
                                setSelectedCategory("all");
                                setTopBottomSubFilter("all");
                                setSearchTable("");
                            }}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-amber-500/40 bg-amber-950/30 text-amber-300 hover:bg-amber-950/50 hover:border-amber-500/60 text-xs font-semibold transition-all shadow-xs cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-amber-400" />
                            <span>Restablecer Filtros</span>
                        </button>
                    )}
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Unidades Vendidas */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Unidades vendidas
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {kpis.totalUnidades.toLocaleString()}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">uds</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            {getMonthLabel(selectedMonth)} {selectedYear} • {kpis.productosConVentas} artículos con rotación
                        </p>
                    </div>
                </div>

                {/* Metric 2: Recaudación Total */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Recaudación total
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-stone-100 tracking-tight tabular-nums font-mono">
                            {formatPrice(kpis.totalIngresos)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            ticket promedio {formatPrice(kpis.ticketPromedio)} por unidad
                        </p>
                    </div>
                </div>

                {/* Metric 3: Producto Estrella */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                        <ArrowTrendingUpIcon className="w-3.5 h-3.5" />
                        Mayor rotación
                    </span>
                    <div className="mt-2">
                        <span
                            className="text-base sm:text-lg font-bold text-stone-100 truncate block tracking-tight"
                            title={kpis.topProduct?.nombre || "Sin ventas"}
                        >
                            {kpis.topProduct ? kpis.topProduct.nombre : "Sin actividad"}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            {kpis.topProduct ? (
                                <>
                                    <span className="font-semibold text-emerald-400">{kpis.topProduct.cantidadVendida} uds</span>
                                    {" • "}
                                    <span className="font-mono text-stone-300">{formatPrice(kpis.topProduct.totalRecaudado)}</span>
                                </>
                            ) : (
                                "Sin ventas registradas en el período"
                            )}
                        </p>
                    </div>
                </div>

                {/* Metric 4: Menor Rotación */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-1">
                        <ArrowTrendingDownIcon className="w-3.5 h-3.5" />
                        Menor rotación
                    </span>
                    <div className="mt-2">
                        <span
                            className="text-base sm:text-lg font-bold text-stone-100 truncate block tracking-tight"
                            title={kpis.bottomProduct?.nombre || "N/A"}
                        >
                            {kpis.bottomProduct ? kpis.bottomProduct.nombre : "N/A"}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            {kpis.bottomProduct ? (
                                <>
                                    <span className="font-semibold text-stone-300">{kpis.bottomProduct.cantidadVendida} uds</span>
                                    {" • "}
                                    <span className="text-stone-500">Stock: {kpis.bottomProduct.stock} uds</span>
                                </>
                            ) : (
                                "Sin registros en catálogo"
                            )}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Global Filter Toolbar (Period & Category) - Controls Both Table & Charts */}
            <div className="rounded-xl border border-stone-800 bg-stone-900/70 p-4 sm:p-5 space-y-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-800/80 pb-3">
                    <div className="flex items-center gap-2">
                        <AdjustmentsHorizontalIcon className="w-4 h-4 text-emerald-400" />
                        <h2 className="text-xs font-semibold text-stone-200 uppercase tracking-wider">
                            Filtros de Período y Catálogo
                        </h2>
                    </div>

                    {/* Selector de Año Destacado */}
                    <div className="flex items-center gap-2 text-xs">
                        <span className="text-stone-400 font-medium">Año fiscal:</span>
                        <select
                            value={selectedYear}
                            onChange={(e) => setSelectedYear(e.target.value)}
                            className="h-8 bg-stone-950 border border-stone-700 hover:border-stone-600 rounded-lg px-3 text-stone-100 text-xs font-semibold focus:outline-hidden cursor-pointer shadow-xs transition-colors"
                        >
                            {availableYears.map((y) => (
                                <option key={y} value={y.toString()}>
                                    Año {y}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Selector Horizontal de Meses con botones destacados */}
                <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-stone-400">
                        <span className="font-medium text-stone-300">
                            Mes de análisis:
                        </span>
                        <span className="text-[11px] font-mono text-stone-400">
                            {selectedMonth === "all" ? "Consolidado 12 meses" : getMonthLabel(selectedMonth)}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                        <button
                            type="button"
                            onClick={() => setSelectedMonth("all")}
                            className={cn(
                                "shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xs",
                                selectedMonth === "all"
                                    ? "bg-stone-100 text-stone-950 border border-stone-200"
                                    : "bg-stone-900 border border-stone-800 text-stone-300 hover:text-white hover:bg-stone-800 hover:border-stone-700"
                            )}
                        >
                            Todo el año
                        </button>

                        {MESES.map((m) => {
                            const act = monthsActivityMap.get(parseInt(m.key, 10)) || { units: 0, amount: 0 };
                            const isSelected = selectedMonth === m.key;
                            const hasSales = act.units > 0;

                            return (
                                <button
                                    key={m.key}
                                    type="button"
                                    onClick={() => setSelectedMonth(m.key)}
                                    className={cn(
                                        "shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 shadow-xs",
                                        isSelected
                                            ? "bg-stone-100 text-stone-950 border border-stone-200"
                                            : hasSales
                                                ? "bg-stone-900 border border-stone-800 text-stone-200 hover:text-white hover:bg-stone-800 hover:border-stone-700"
                                                : "bg-stone-900/50 border border-stone-850 text-stone-500 hover:text-stone-300 hover:bg-stone-850"
                                    )}
                                >
                                    <span>{m.short}</span>
                                    {hasSales && (
                                        <span
                                            className={cn(
                                                "w-1.5 h-1.5 rounded-full",
                                                isSelected ? "bg-stone-950" : "bg-emerald-400"
                                            )}
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Filtro de Categorías con botones destacados */}
                <div className="space-y-2 pt-2 border-t border-stone-800/80">
                    <div className="flex items-center justify-between text-xs text-stone-400">
                        <span className="font-medium text-stone-300">
                            Categoría:
                        </span>
                        <span className="text-[11px] font-mono text-stone-400">
                            {selectedCategory === "all"
                                ? "Todas las categorías"
                                : categorias.find((c) => c.id === selectedCategory)?.nombre}
                        </span>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                        {categoryOptions.map((cat) => {
                            const isSelected = selectedCategory === cat.key;
                            return (
                                <button
                                    key={cat.key}
                                    type="button"
                                    onClick={() => setSelectedCategory(cat.key)}
                                    className={cn(
                                        "shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-2 shadow-xs",
                                        isSelected
                                            ? "bg-stone-100 text-stone-950 border border-stone-200"
                                            : "bg-stone-900 border border-stone-800 text-stone-300 hover:text-white hover:bg-stone-800 hover:border-stone-700"
                                    )}
                                >
                                    <span>{cat.label}</span>
                                    <span
                                        className={cn(
                                            "text-[10px] font-mono px-1.5 py-0.5 rounded",
                                            isSelected
                                                ? "bg-stone-300 text-stone-950 font-bold"
                                                : "bg-stone-800 text-stone-400"
                                        )}
                                    >
                                        {cat.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* 4. TABLA PRINCIPAL (ARRIBA): Desglose Detallado y Ranking por Producto */}
            <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 sm:p-6 space-y-4 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h2 className="text-base sm:text-lg font-bold text-stone-100 tracking-tight flex items-center gap-2">
                            <span>Desglose y Ranking por Producto</span>
                            <span className="text-xs px-2 py-0.5 rounded-full bg-stone-800 text-stone-300 border border-stone-700 font-mono font-medium">
                                {filteredTableProducts.length} productos
                            </span>
                        </h2>
                        <p className="text-xs text-stone-400 mt-0.5">
                            Catálogo completo ordenado por rotación. Haz clic en <span className="text-emerald-400 font-medium">"Ver gráfico"</span> en cualquier producto para inspeccionar su histórico mensual.
                        </p>
                    </div>

                    {/* Buscador de Tabla */}
                    <div className="relative w-full sm:w-72">
                        <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                        <input
                            type="text"
                            value={searchTable}
                            onChange={(e) => setSearchTable(e.target.value)}
                            placeholder="Buscar producto o categoría..."
                            className="w-full h-9 pl-9 pr-8 bg-stone-950 border border-stone-750 hover:border-stone-600 focus:border-stone-500 rounded-lg text-xs text-stone-100 placeholder:text-stone-500 focus:outline-hidden transition-colors shadow-xs"
                        />
                        {searchTable && (
                            <button
                                type="button"
                                onClick={() => setSearchTable("")}
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-stone-400 hover:text-stone-200 transition-colors"
                            >
                                <XMarkIcon className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Table Container con Scroll Suave y Sticky Header */}
                <div className="rounded-xl border border-stone-800 bg-stone-950/80 overflow-hidden shadow-xs">
                    <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead className="sticky top-0 bg-stone-950 z-10 border-b border-stone-800">
                                <tr className="text-stone-400 text-[11px] font-semibold uppercase tracking-wider">
                                    <th className="py-3 px-3.5 w-12 text-center">#</th>
                                    <th className="py-3 px-4">Producto</th>
                                    <th className="py-3 px-4">Categoría</th>
                                    <th className="py-3 px-4 text-right">Precio Venta</th>
                                    <th className="py-3 px-4 text-center">Stock</th>
                                    <th className="py-3 px-4 text-right">Uds Vendidas</th>
                                    <th className="py-3 px-4 text-right">Recaudación (S/.)</th>
                                    <th className="py-3 px-4 w-36 text-center">Contribución</th>
                                    <th className="py-3 px-3.5 text-center w-24">Acción</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-800/60">
                                {filteredTableProducts.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="text-center py-12 text-stone-500">
                                            No se encontraron productos para el criterio de búsqueda o filtros seleccionados.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredTableProducts.map((prod, index) => {
                                        const percentage = kpis.totalUnidades > 0
                                            ? (prod.cantidadVendida / kpis.totalUnidades) * 100
                                            : 0;

                                        const isTopRank = index < 5 && prod.cantidadVendida > 0;
                                        const isBottomRank = index >= filteredTableProducts.length - 5 && prod.cantidadVendida === 0;

                                        return (
                                            <tr
                                                key={prod.id}
                                                className="hover:bg-stone-900/60 transition-colors group"
                                            >
                                                <td className="py-3 px-3.5 text-center font-mono text-stone-400">
                                                    {isTopRank ? (
                                                        <span className="inline-flex items-center justify-center w-5 h-5 rounded bg-emerald-950/80 border border-emerald-600/70 text-emerald-300 font-bold text-[11px]">
                                                            {index + 1}
                                                        </span>
                                                    ) : (
                                                        <span>{index + 1}</span>
                                                    )}
                                                </td>

                                                <td className="py-3 px-4">
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-stone-100 text-sm group-hover:text-emerald-300 transition-colors">
                                                            {prod.nombre}
                                                        </span>
                                                        {isTopRank && (
                                                            <span className="text-[10px] text-emerald-400 font-medium">
                                                                Top más vendido
                                                            </span>
                                                        )}
                                                        {isBottomRank && (
                                                            <span className="text-[10px] text-rose-400 font-medium">
                                                                Sin rotación
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="py-3 px-4">
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-stone-900 border border-stone-800 text-stone-300">
                                                        {prod.categoriaNombre}
                                                    </span>
                                                </td>

                                                <td className="py-3 px-4 text-right font-mono text-stone-300 tabular-nums">
                                                    {formatPrice(prod.precioVenta)}
                                                </td>

                                                <td className="py-3 px-4 text-center">
                                                    <span
                                                        className={cn(
                                                            "font-mono text-xs px-2 py-0.5 rounded border tabular-nums font-medium",
                                                            prod.stock <= 0
                                                                ? "bg-rose-950/40 text-rose-300 border-rose-800/60"
                                                                : prod.stock <= 5
                                                                    ? "bg-amber-950/40 text-amber-300 border-amber-800/60"
                                                                    : "bg-stone-900 text-stone-300 border-stone-800"
                                                        )}
                                                    >
                                                        {prod.stock} uds
                                                    </span>
                                                </td>

                                                <td className="py-3 px-4 text-right font-mono font-bold text-stone-100 tabular-nums">
                                                    {prod.cantidadVendida.toLocaleString()}
                                                </td>

                                                <td className="py-3 px-4 text-right font-mono font-bold text-stone-100 tabular-nums">
                                                    {formatPrice(prod.totalRecaudado)}
                                                </td>

                                                <td className="py-3 px-4 text-center">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-full bg-stone-900 border border-stone-800 rounded-full h-1.5 overflow-hidden">
                                                            <div
                                                                className={cn(
                                                                    "h-1.5 rounded-full",
                                                                    isTopRank ? "bg-emerald-500" : "bg-teal-500"
                                                                )}
                                                                style={{
                                                                    width: `${Math.min(
                                                                        (prod.cantidadVendida / maxSalesInTable) * 100,
                                                                        100
                                                                    )}%`,
                                                                }}
                                                            />
                                                        </div>
                                                        <span className="text-[10px] text-stone-400 font-mono w-9 text-right tabular-nums">
                                                            {percentage.toFixed(1)}%
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* Botón interactivo para ver gráfico del producto */}
                                                <td className="py-3 px-3.5 text-center">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewProductChart(prod.id)}
                                                        title={`Ver gráfico mensual de ${prod.nombre}`}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-stone-750 hover:border-emerald-500/70 bg-stone-900 hover:bg-emerald-950/40 text-stone-300 hover:text-emerald-300 transition-all text-[11px] font-semibold cursor-pointer shadow-2xs"
                                                    >
                                                        <ChartBarIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        <span>Gráfico</span>
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* 5. SECCIÓN DE ANÁLISIS GRÁFICO (ABAJO DE LA TABLA) */}
            <div
                ref={chartSectionRef}
                className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 sm:p-6 space-y-5 shadow-sm scroll-mt-6"
            >
                {/* Header de la sección de gráficos */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-stone-800/80 pb-4">
                    <div>
                        <h2 className="text-base sm:text-lg font-bold text-stone-100 flex items-center gap-2 tracking-tight">
                            <span>Gráfico Analítico de Distribución y Tendencias</span>
                        </h2>
                        <p className="text-xs text-stone-400 mt-0.5">
                            {viewMode === "top_bottom" &&
                                `Período: ${getMonthLabel(selectedMonth)} ${selectedYear} • Métrica: ${metricType === "cantidad" ? "Unidades vendidas" : "Ingresos totales (S/.)"
                                }`}
                            {viewMode === "single_product" &&
                                `Evolución mensual de ${productos.find((p) => p.id === selectedProductId)?.nombre || "Producto"} en ${selectedYear} • Total: ${selectedProductAnnualTotal.totalQty} uds (${formatPrice(selectedProductAnnualTotal.totalMonto)})`}
                            {viewMode === "monthly_overview" &&
                                `Desglose consolidado mes a mes del año fiscal ${selectedYear}`}
                        </p>
                    </div>

                    {/* Selector de Modos de Gráfico con Botones Resaltados */}
                    <div className="flex items-center border border-stone-700/80 bg-stone-950/80 rounded-xl p-1 gap-1 shadow-inner overflow-x-auto no-scrollbar">
                        <button
                            type="button"
                            onClick={() => setViewMode("top_bottom")}
                            className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 shadow-xs",
                                viewMode === "top_bottom"
                                    ? "bg-emerald-950/80 text-emerald-300 border border-emerald-600/80 font-bold"
                                    : "text-stone-400 hover:text-stone-200 hover:bg-stone-900 border border-transparent"
                            )}
                        >
                            <ChartBarIcon className="w-3.5 h-3.5" />
                            <span>Top 5 Comparativa</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("single_product")}
                            className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 shadow-xs",
                                viewMode === "single_product"
                                    ? "bg-emerald-950/80 text-emerald-300 border border-emerald-600/80 font-bold"
                                    : "text-stone-400 hover:text-stone-200 hover:bg-stone-900 border border-transparent"
                            )}
                        >
                            <CalendarDaysIcon className="w-3.5 h-3.5" />
                            <span>Evolución por Producto</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("monthly_overview")}
                            className={cn(
                                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 shadow-xs",
                                viewMode === "monthly_overview"
                                    ? "bg-emerald-950/80 text-emerald-300 border border-emerald-600/80 font-bold"
                                    : "text-stone-400 hover:text-stone-200 hover:bg-stone-900 border border-transparent"
                            )}
                        >
                            <BanknotesIcon className="w-3.5 h-3.5" />
                            <span>Visión Anual 12 Meses</span>
                        </button>
                    </div>
                </div>

                {/* Barra de Sub-controles y Leyenda del Gráfico */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                    {/* Controles específicos por modo */}
                    {viewMode === "top_bottom" && (
                        <div className="flex flex-wrap items-center gap-2">
                            {/* Botones de Sub-filtro Resaltados */}
                            <div className="flex items-center border border-stone-750 bg-stone-950 rounded-lg p-0.5 gap-0.5 shadow-xs">
                                <button
                                    type="button"
                                    onClick={() => setTopBottomSubFilter("all")}
                                    className={cn(
                                        "px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                                        topBottomSubFilter === "all"
                                            ? "bg-stone-100 text-stone-950 shadow-xs"
                                            : "text-stone-400 hover:text-stone-200"
                                    )}
                                >
                                    Ambos grupos
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTopBottomSubFilter("top5")}
                                    className={cn(
                                        "px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                                        topBottomSubFilter === "top5"
                                            ? "bg-emerald-950 text-emerald-300 border border-emerald-600/80 shadow-xs"
                                            : "text-emerald-400/80 hover:text-emerald-300"
                                    )}
                                >
                                    Solo más vendidos
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setTopBottomSubFilter("bottom5")}
                                    className={cn(
                                        "px-2.5 py-1 rounded-md text-xs font-semibold transition-all cursor-pointer",
                                        topBottomSubFilter === "bottom5"
                                            ? "bg-rose-950 text-rose-300 border border-rose-600/80 shadow-xs"
                                            : "text-rose-400/80 hover:text-rose-300"
                                    )}
                                >
                                    Solo menor rotación
                                </button>
                            </div>

                            {/* Botón de Orientación */}
                            <button
                                type="button"
                                onClick={() =>
                                    setChartOrientation((prev) => (prev === "vertical" ? "horizontal" : "vertical"))
                                }
                                className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-stone-700 bg-stone-950 hover:bg-stone-850 text-stone-200 hover:text-white text-xs font-semibold transition-colors cursor-pointer shadow-xs"
                            >
                                <ArrowsRightLeftIcon className="w-3.5 h-3.5 text-stone-400" />
                                <span>{chartOrientation === "vertical" ? "Barras Verticales" : "Barras Horizontales"}</span>
                            </button>
                        </div>
                    )}

                    {viewMode === "single_product" && (
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-stone-400 font-medium">Seleccionar producto:</span>
                            <select
                                value={selectedProductId}
                                onChange={(e) => setSelectedProductId(e.target.value)}
                                className="h-8 bg-stone-950 border border-stone-700 hover:border-stone-600 rounded-lg px-2.5 text-stone-100 text-xs font-semibold focus:outline-hidden max-w-xs truncate cursor-pointer shadow-xs"
                            >
                                {productos.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.nombre} ({p.categoriaNombre})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {viewMode === "monthly_overview" && (
                        <div className="text-stone-400 text-xs font-medium">
                            <span>Resumen estadístico de facturación por mes calendario</span>
                        </div>
                    )}

                    {/* Chart Legend */}
                    <div className="flex items-center h-8 px-3 rounded-lg bg-stone-950/90 border border-stone-800 text-xs font-medium shrink-0 shadow-xs transition-all duration-200 ease-out">
                        {viewMode === "top_bottom" && (
                            <div className="flex items-center gap-3 animate-in fade-in-50 duration-200">
                                <div className="flex items-center gap-1.5 text-stone-300">
                                    <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-xs shadow-emerald-500/50" />
                                    <span>Más vendidos</span>
                                </div>
                                <span className="text-stone-700">•</span>
                                <div className="flex items-center gap-1.5 text-stone-300">
                                    <span className="w-2 h-2 rounded-full bg-rose-400 shadow-xs shadow-rose-500/50" />
                                    <span>Menor rotación</span>
                                </div>
                            </div>
                        )}
                        {viewMode === "single_product" && (
                            <div className="flex items-center gap-1.5 text-stone-300 animate-in fade-in-50 duration-200">
                                <span className="w-2 h-2 rounded-full bg-sky-400 shadow-xs shadow-sky-500/50" />
                                <span>{metricType === "cantidad" ? "Unidades vendidas" : "Ingresos (S/.)"}</span>
                            </div>
                        )}
                        {viewMode === "monthly_overview" && (
                            <div className="flex items-center gap-1.5 text-stone-300 animate-in fade-in-50 duration-200">
                                <span className="w-2 h-2 rounded-full bg-teal-400 shadow-xs shadow-teal-500/50" />
                                <span>{metricType === "cantidad" ? "Total Unidades" : "Total Recaudado"}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* Recharts Render Container */}
                <div className="w-full min-h-[380px] pt-1">
                    {!isMounted ? (
                        <div className="flex items-center justify-center h-[380px] text-stone-500 text-xs">
                            Cargando gráficos estadísticos...
                        </div>
                    ) : viewMode === "top_bottom" && topBottomChartData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-[380px] gap-2 text-center text-stone-400">
                            <TagIcon className="w-8 h-8 text-stone-600 stroke-1" />
                            <p className="text-sm font-semibold text-stone-200">No hay ventas registradas para este período</p>
                            <p className="text-xs text-stone-500 max-w-sm">
                                Selecciona otro mes, año o categoría en los filtros superiores para ver el análisis de rotación.
                            </p>
                        </div>
                    ) : viewMode === "top_bottom" ? (
                        chartOrientation === "vertical" ? (
                            <ResponsiveContainer width="100%" height={400} debounce={50}>
                                <BarChart
                                    data={topBottomChartData}
                                    margin={{ top: 20, right: 20, left: 10, bottom: 50 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#292524" vertical={false} />
                                    <XAxis
                                        dataKey="displayName"
                                        stroke="#78716c"
                                        tick={{ fill: "#a8a29e", fontSize: 11 }}
                                        interval={0}
                                        angle={-20}
                                        textAnchor="end"
                                        tickLine={false}
                                        axisLine={{ stroke: "#44403c" }}
                                    />
                                    <YAxis
                                        stroke="#78716c"
                                        tick={{ fill: "#a8a29e", fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(val) =>
                                            metricType === "monto" ? `S/${val}` : val.toString()
                                        }
                                    />
                                    <RechartsTooltip
                                        content={<CustomRechartsTooltip />}
                                        cursor={{ fill: "rgba(255, 255, 255, 0.04)" }}
                                        isAnimationActive={false}
                                    />
                                    <Bar
                                        dataKey="valor"
                                        radius={[4, 4, 0, 0]}
                                        maxBarSize={48}
                                        isAnimationActive={true}
                                        animationDuration={350}
                                        animationEasing="ease-out"
                                    >
                                        {topBottomChartData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.type === "top" ? "#10b981" : "#f43f5e"}
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            <ResponsiveContainer width="100%" height={Math.max(topBottomChartData.length * 44, 380)} debounce={50}>
                                <BarChart
                                    data={topBottomChartData}
                                    layout="vertical"
                                    margin={{ top: 10, right: 30, left: 90, bottom: 20 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#292524" horizontal={false} />
                                    <XAxis
                                        type="number"
                                        stroke="#78716c"
                                        tick={{ fill: "#a8a29e", fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={{ stroke: "#44403c" }}
                                        tickFormatter={(val) =>
                                            metricType === "monto" ? `S/${val}` : val.toString()
                                        }
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="displayName"
                                        stroke="#78716c"
                                        tick={{ fill: "#e7e5e4", fontSize: 11, fontWeight: 500 }}
                                        tickLine={false}
                                        axisLine={false}
                                        width={110}
                                    />
                                    <RechartsTooltip
                                        content={<CustomRechartsTooltip />}
                                        cursor={{ fill: "rgba(255, 255, 255, 0.04)" }}
                                        isAnimationActive={false}
                                    />
                                    <Bar
                                        dataKey="valor"
                                        radius={[0, 4, 4, 0]}
                                        maxBarSize={28}
                                        isAnimationActive={true}
                                        animationDuration={350}
                                        animationEasing="ease-out"
                                    >
                                        {topBottomChartData.map((entry, index) => (
                                            <Cell
                                                key={`cell-h-${index}`}
                                                fill={entry.type === "top" ? "#10b981" : "#f43f5e"}
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )
                    ) : viewMode === "single_product" ? (
                        <ResponsiveContainer width="100%" height={400} debounce={50}>
                            <BarChart
                                data={singleProductMonthlyData}
                                margin={{ top: 20, right: 20, left: 10, bottom: 20 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#292524" vertical={false} />
                                <XAxis
                                    dataKey="mes"
                                    stroke="#78716c"
                                    tick={{ fill: "#a8a29e", fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={{ stroke: "#44403c" }}
                                />
                                <YAxis
                                    stroke="#78716c"
                                    tick={{ fill: "#a8a29e", fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(val) =>
                                        metricType === "monto" ? `S/${val}` : val.toString()
                                    }
                                />
                                <RechartsTooltip
                                    content={<CustomRechartsTooltip />}
                                    cursor={{ fill: "rgba(255, 255, 255, 0.04)" }}
                                    isAnimationActive={false}
                                />
                                <Bar
                                    dataKey="valor"
                                    fill="#0ea5e9"
                                    radius={[4, 4, 0, 0]}
                                    maxBarSize={40}
                                    isAnimationActive={true}
                                    animationDuration={350}
                                    animationEasing="ease-out"
                                >
                                    {singleProductMonthlyData.map((entry, idx) => (
                                        <Cell
                                            key={`cell-m-${idx}`}
                                            fill={entry.valor > 0 ? "#0ea5e9" : "#292524"}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <ResponsiveContainer width="100%" height={400} debounce={50}>
                            <BarChart
                                data={allMonthsOverviewData}
                                margin={{ top: 20, right: 20, left: 10, bottom: 20 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#292524" vertical={false} />
                                <XAxis
                                    dataKey="mes"
                                    stroke="#78716c"
                                    tick={{ fill: "#a8a29e", fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={{ stroke: "#44403c" }}
                                />
                                <YAxis
                                    stroke="#78716c"
                                    tick={{ fill: "#a8a29e", fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(val) =>
                                        metricType === "monto" ? `S/${val}` : val.toString()
                                    }
                                />
                                <RechartsTooltip
                                    content={<CustomRechartsTooltip />}
                                    cursor={{ fill: "rgba(255, 255, 255, 0.04)" }}
                                    isAnimationActive={false}
                                />
                                <Bar
                                    dataKey="valor"
                                    fill="#14b8a6"
                                    radius={[4, 4, 0, 0]}
                                    maxBarSize={40}
                                    isAnimationActive={true}
                                    animationDuration={350}
                                    animationEasing="ease-out"
                                >
                                    {allMonthsOverviewData.map((entry, idx) => (
                                        <Cell
                                            key={`cell-all-${idx}`}
                                            fill={entry.valor > 0 ? "#14b8a6" : "#292524"}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </div>
        </div>
    );
}

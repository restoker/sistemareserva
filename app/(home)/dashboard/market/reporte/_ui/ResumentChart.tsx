'use client';

import React, { useState, useMemo, useEffect } from "react";
import {
    Button,
    Chip,
    Input,
    Select,
    SelectItem,
    Tooltip as HeroTooltip,
    Tabs,
    Tab,
} from "@heroui/react";
import { Icon } from "@iconify/react";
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
    const [chartOrientation, setChartOrientation] = useState<"horizontal" | "vertical">("vertical");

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

    // Calcular volumen de ventas por cada mes del año actual (para badges en selector de meses)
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

    // Opciones para los selects con metadatos enriquecidos
    const yearOptions = useMemo(() => {
        return availableYears.map((year) => ({
            key: year.toString(),
            label: `Año ${year}`,
        }));
    }, [availableYears]);

    const monthOptions = useMemo(() => {
        const totalYearUnits = Array.from(monthsActivityMap.values()).reduce((acc, curr) => acc + curr.units, 0);
        return [
            {
                key: "all",
                label: "Todo el año (Consolidado)",
                sublabel: `${totalYearUnits.toLocaleString()} uds totales`,
            },
            ...MESES.map((m) => {
                const act = monthsActivityMap.get(parseInt(m.key, 10)) || { units: 0, amount: 0 };
                return {
                    key: m.key,
                    label: m.name,
                    sublabel: act.units > 0 ? `${act.units.toLocaleString()} uds` : "Sin ventas",
                };
            }),
        ];
    }, [monthsActivityMap]);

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

    const productOptions = useMemo(() => {
        return productos.map((p) => ({
            key: p.id,
            label: p.nombre,
            category: p.categoriaNombre,
            stock: p.stock,
        }));
    }, [productos]);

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
            fillColor: "#84cc16",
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
                fillColor: "#f43f5e",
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

    // 6. Data para MODO 2: Evolución Mensual de un Producto a lo largo del Año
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

    // Estadísticas del producto seleccionado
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

    // 7. Data para MODO 3: Visión Global de los 12 Meses del Año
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

    // 8. Tabla de productos filtrada y ordenada
    const filteredTableProducts = useMemo(() => {
        let list = [...productsPeriodStats];

        if (searchTable.trim()) {
            const query = searchTable.toLowerCase();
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

    // Componente Custom Tooltip para Recharts
    const CustomRechartsTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            const isMonetary = metricType === "monto";

            return (
                <div className="bg-zinc-950/95 backdrop-blur-xl border border-zinc-700/80 p-4 rounded-2xl shadow-2xl min-w-[220px] space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2 border-b border-zinc-800 pb-2">
                        <span className="font-bold text-white text-sm truncate max-w-[160px]">
                            {data.nombre || data.mesCompleto || data.nombreProducto || "Detalle"}
                        </span>
                        {data.type && (
                            <Chip
                                size="sm"
                                variant="flat"
                                color={data.type === "top" ? "success" : "danger"}
                                classNames={{
                                    base: "h-5 px-1.5",
                                    content: "text-[10px] font-bold uppercase",
                                }}
                            >
                                {data.type === "top" ? `Top #${data.rank}` : `Menor #${data.rank}`}
                            </Chip>
                        )}
                    </div>

                    <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-zinc-400">
                            <span>{isMonetary ? "Facturación Total:" : "Unidades Vendidas:"}</span>
                            <span className="font-extrabold text-white text-sm font-mono">
                                {isMonetary
                                    ? formatPrice(data.totalRecaudado ?? data.total ?? data.valor ?? 0)
                                    : `${(data.cantidadVendida ?? data.cantidad ?? data.valor ?? 0).toLocaleString()} uds`}
                            </span>
                        </div>

                        {data.cantidadVendida !== undefined && data.totalRecaudado !== undefined && (
                            <>
                                <div className="flex items-center justify-between text-zinc-400">
                                    <span>Unidades:</span>
                                    <span className="font-semibold text-lime-400 font-mono">
                                        {data.cantidadVendida.toLocaleString()} uds
                                    </span>
                                </div>
                                <div className="flex items-center justify-between text-zinc-400">
                                    <span>Total S/:</span>
                                    <span className="font-semibold text-teal-300 font-mono">
                                        {formatPrice(data.totalRecaudado)}
                                    </span>
                                </div>
                            </>
                        )}

                        {data.stock !== undefined && (
                            <div className="flex items-center justify-between text-zinc-500 pt-1 border-t border-zinc-800/80">
                                <span>Stock Disponible:</span>
                                <span className="font-mono text-zinc-300 font-medium">{data.stock} uds</span>
                            </div>
                        )}

                        {data.topProduct && (
                            <div className="flex items-center justify-between text-zinc-400 pt-1 border-t border-zinc-800/80">
                                <span>Más vendido del mes:</span>
                                <span className="font-semibold text-lime-400 truncate max-w-[120px]">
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
        <div className="w-full space-y-6">
            {/* HERO HEADER SECTION */}
            <header className="relative overflow-hidden rounded-3xl bg-linear-to-b from-zinc-900 via-zinc-900/90 to-zinc-950 p-6 sm:p-8 border border-zinc-800/80 shadow-2xl">
                {/* Ambient Glows */}
                <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-lime-500/15 blur-3xl" />
                <div className="pointer-events-none absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-teal-500/15 blur-3xl" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="max-w-4xl space-y-3">
                        <div className="inline-flex items-center gap-2 rounded-full bg-lime-500/10 px-3 py-1 border border-lime-500/20 text-xs font-bold text-lime-400">
                            <Icon icon="solar:chart-square-bold-duotone" width={16} />
                            Análisis &amp; Reporte Estadístico Comercial
                        </div>

                        <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white leading-tight">
                            Rendimiento &amp; Ventas de <span className="bg-linear-to-r from-lime-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">Productos</span>
                        </h1>

                        <p className="text-zinc-400 text-xs sm:text-sm max-w-2xl font-normal leading-relaxed">
                            Visualiza y filtra los productos más y menos vendidos del mes o año, analiza la evolución mensual de cada artículo y toma decisiones comerciales basadas en datos reales.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        {/* Selector Rápido de Métrica */}
                        <div className="bg-zinc-950/80 p-1 rounded-2xl border border-zinc-800 flex items-center shadow-inner">
                            <button
                                onClick={() => setMetricType("cantidad")}
                                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${metricType === "cantidad"
                                    ? "bg-lime-500 text-zinc-950 shadow-md shadow-lime-950/40"
                                    : "text-zinc-400 hover:text-white"
                                    }`}
                            >
                                <Icon icon="solar:box-minimalistic-bold-duotone" width={16} />
                                Cantidad (Uds)
                            </button>
                            <button
                                onClick={() => setMetricType("monto")}
                                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${metricType === "monto"
                                    ? "bg-teal-500 text-zinc-950 shadow-md shadow-teal-950/40"
                                    : "text-zinc-400 hover:text-white"
                                    }`}
                            >
                                <Icon icon="solar:wallet-money-bold-duotone" width={16} />
                                Ingresos (S/.)
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* GAPLESS BENTO METRICS GRID (grid-flow-dense) */}
            <section className="grid grid-cols-12 grid-flow-dense gap-4 sm:gap-6">
                {/* Bento Card 1: Total Unidades Vendidas */}
                <div className="col-span-12 sm:col-span-6 lg:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-5 sm:p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-lime-500/40 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Unidades Vendidas</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:box-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                            {kpis.totalUnidades.toLocaleString()} <span className="text-xs text-zinc-500 font-normal">uds</span>
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:calendar-date-bold-duotone" className="text-lime-400" width={15} />
                            <span>Período: {getMonthLabel(selectedMonth)} {selectedYear}</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 2: Ingresos Totales */}
                <div className="col-span-12 sm:col-span-6 lg:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-5 sm:p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-teal-500/40 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-teal-400">Recaudación Total</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:wallet-money-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                            {formatPrice(kpis.totalIngresos)}
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:chart-2-bold-duotone" className="text-teal-400" width={15} />
                            <span>Promedio/ud: {formatPrice(kpis.ticketPromedio)}</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 3: Producto Estrella (#1 Más Vendido) */}
                <div className="col-span-12 sm:col-span-6 lg:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-5 sm:p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-amber-500/40 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1">
                            <Icon icon="solar:crown-star-bold-duotone" width={16} />
                            Producto Estrella
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:medal-ribbons-star-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-lg sm:text-xl font-bold text-white truncate max-w-full" title={kpis.topProduct?.nombre || "Sin ventas"}>
                            {kpis.topProduct ? kpis.topProduct.nombre : "Sin ventas registradas"}
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-2">
                            {kpis.topProduct ? (
                                <>
                                    <span className="font-semibold text-lime-400">{kpis.topProduct.cantidadVendida} uds</span>
                                    <span>•</span>
                                    <span className="font-mono text-zinc-300">{formatPrice(kpis.topProduct.totalRecaudado)}</span>
                                </>
                            ) : (
                                <span>No hay actividad en el período</span>
                            )}
                        </p>
                    </div>
                </div>

                {/* Bento Card 4: Menor Rotación */}
                <div className="col-span-12 sm:col-span-6 lg:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-5 sm:p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-rose-500/40 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-1">
                            <Icon icon="solar:danger-triangle-bold-duotone" width={16} />
                            Menor Rotación
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:sort-from-top-to-bottom-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-lg sm:text-xl font-bold text-white truncate max-w-full" title={kpis.bottomProduct?.nombre || "N/A"}>
                            {kpis.bottomProduct ? kpis.bottomProduct.nombre : "N/A"}
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-2">
                            {kpis.bottomProduct ? (
                                <>
                                    <span className="font-semibold text-rose-400">{kpis.bottomProduct.cantidadVendida} uds</span>
                                    <span>•</span>
                                    <span className="text-zinc-500">Stock: {kpis.bottomProduct.stock}</span>
                                </>
                            ) : (
                                <span>Sin datos</span>
                            )}
                        </p>
                    </div>
                </div>
            </section>

            {/* FILTER TOOLBAR & VIEW CONTROLS */}
            <section className="bg-zinc-900/90 border border-zinc-800 backdrop-blur-xl p-5 sm:p-6 rounded-3xl shadow-2xl space-y-5">
                {/* 1. Header Fila de Modos y Selectores Principales */}
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* View Modes Tabs */}
                    <div className="flex flex-wrap items-center gap-2">
                        <Tabs
                            selectedKey={viewMode}
                            onSelectionChange={(key) => setViewMode(key as any)}
                            variant="solid"
                            classNames={{
                                base: "w-full sm:w-auto",
                                tabList: "bg-zinc-950/90 p-1.5 border border-zinc-800/90 rounded-2xl gap-1.5 shadow-inner",
                                cursor: "bg-linear-to-r from-lime-400 via-lime-300 to-emerald-400 rounded-xl shadow-lg shadow-lime-500/25",
                                tab: "text-xs font-bold h-10 px-4 rounded-xl transition-all duration-200",
                                tabContent: "text-zinc-400 group-hover:text-zinc-200 group-data-[selected=true]:text-zinc-950 group-data-[selected=true]:font-black flex items-center gap-2",
                            }}
                        >
                            <Tab
                                key="top_bottom"
                                title={
                                    <div className="flex items-center gap-2">
                                        <Icon icon="solar:ranking-bold-duotone" width={18} />
                                        <span>Top 5 Más &amp; Menos Vendidos</span>
                                    </div>
                                }
                            />
                            <Tab
                                key="single_product"
                                title={
                                    <div className="flex items-center gap-2">
                                        <Icon icon="solar:chart-square-bold-duotone" width={18} />
                                        <span>Evolución Mensual por Producto</span>
                                    </div>
                                }
                            />
                            <Tab
                                key="monthly_overview"
                                title={
                                    <div className="flex items-center gap-2">
                                        <Icon icon="solar:calendar-minimalistic-bold-duotone" width={18} />
                                        <span>Visión Anual 12 Meses</span>
                                    </div>
                                }
                            />
                        </Tabs>
                    </div>

                    {/* Controles de Año y Producto Específico */}
                    <div className="flex flex-wrap items-center gap-3">
                        {/* Selector de Año */}
                        <div className="w-36">
                            <Select
                                size="sm"
                                label="Año de Análisis"
                                placeholder="Año"
                                selectedKeys={[selectedYear]}
                                items={yearOptions}
                                onChange={(e) => setSelectedYear(e.target.value || selectedYear)}
                                startContent={<Icon icon="solar:calendar-bold-duotone" className="text-lime-400" width={16} />}
                                classNames={{
                                    trigger: "bg-zinc-800/90 hover:bg-zinc-800 border border-zinc-700/80 rounded-2xl h-11",
                                    value: "text-white text-xs font-bold",
                                    label: "text-zinc-400 text-[10px] font-semibold",
                                }}
                                popoverProps={{
                                    classNames: {
                                        content: "dark bg-zinc-950/98 backdrop-blur-2xl border border-zinc-800 text-white shadow-2xl p-1.5 rounded-2xl min-w-[170px]",
                                    },
                                    offset: 6,
                                }}
                                listboxProps={{
                                    itemClasses: {
                                        base: "text-zinc-200 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 data-[selected=true]:bg-lime-500/20 data-[selected=true]:text-lime-400 rounded-xl text-xs font-semibold py-2.5 px-3",
                                    },
                                }}
                            >
                                {(item) => (
                                    <SelectItem key={item.key} textValue={item.label}>
                                        <div className="flex items-center gap-2">
                                            <Icon icon="solar:calendar-date-bold" className="text-lime-400" width={16} />
                                            <span>{item.label}</span>
                                        </div>
                                    </SelectItem>
                                )}
                            </Select>
                        </div>

                        {/* Selector de Producto Específico (si vista es single_product) */}
                        {viewMode === "single_product" && (
                            <div className="w-64">
                                <Select
                                    size="sm"
                                    label="Producto Seleccionado"
                                    placeholder="Seleccionar producto"
                                    selectedKeys={selectedProductId ? [selectedProductId] : []}
                                    items={productOptions}
                                    onChange={(e) => setSelectedProductId(e.target.value)}
                                    startContent={<Icon icon="solar:box-bold-duotone" className="text-cyan-400" width={16} />}
                                    classNames={{
                                        trigger: "bg-zinc-800/90 hover:bg-zinc-800 border border-zinc-700/80 rounded-2xl h-11",
                                        value: "text-white text-xs font-bold truncate",
                                        label: "text-zinc-400 text-[10px] font-semibold",
                                    }}
                                    popoverProps={{
                                        classNames: {
                                            content: "dark bg-zinc-950/98 backdrop-blur-2xl border border-zinc-800 text-white shadow-2xl p-2 rounded-2xl max-h-[320px] overflow-y-auto min-w-[280px]",
                                        },
                                        offset: 6,
                                    }}
                                    listboxProps={{
                                        itemClasses: {
                                            base: "text-zinc-200 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 data-[selected=true]:bg-cyan-500/20 data-[selected=true]:text-cyan-400 rounded-xl text-xs font-medium py-2 px-3",
                                        },
                                    }}
                                >
                                    {(item) => (
                                        <SelectItem key={item.key} textValue={item.label}>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-bold text-white">{item.label}</span>
                                                <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-0.5">
                                                    <span>{item.category}</span>
                                                    <span className="font-mono text-zinc-500">Stock: {item.stock}</span>
                                                </div>
                                            </div>
                                        </SelectItem>
                                    )}
                                </Select>
                            </div>
                        )}
                    </div>
                </div>

                {/* 2. SELECTOR DE MESES MEJORADO (Barra Interactiva con todos los 12 meses + Dropdown Desplegable) */}
                {viewMode === "top_bottom" && (
                    <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                                <Icon icon="solar:calendar-mark-bold-duotone" className="text-lime-400" width={16} />
                                Seleccionar Período de Análisis:
                            </span>

                            <div className="w-52">
                                <Select
                                    size="sm"
                                    aria-label="Selector de Mes desplegable"
                                    selectedKeys={[selectedMonth]}
                                    items={monthOptions}
                                    onChange={(e) => setSelectedMonth(e.target.value || "all")}
                                    startContent={<Icon icon="solar:calendar-bold-duotone" className="text-lime-400" width={15} />}
                                    classNames={{
                                        trigger: "bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/80 rounded-xl h-9",
                                        value: "text-white text-xs font-bold",
                                    }}
                                    popoverProps={{
                                        classNames: {
                                            content: "dark bg-zinc-950/98 backdrop-blur-2xl border border-zinc-800 text-white shadow-2xl p-2 rounded-2xl max-h-[380px] overflow-y-auto min-w-[240px]",
                                        },
                                        offset: 6,
                                    }}
                                    listboxProps={{
                                        itemClasses: {
                                            base: "text-zinc-200 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 data-[selected=true]:bg-lime-500/20 data-[selected=true]:text-lime-400 rounded-xl text-xs font-semibold py-2 px-3",
                                        },
                                    }}
                                >
                                    {(item) => (
                                        <SelectItem key={item.key} textValue={item.label}>
                                            <div className="flex items-center justify-between w-full">
                                                <span className="font-bold">{item.label}</span>
                                                <span className="text-[10px] text-zinc-400 font-mono">{item.sublabel}</span>
                                            </div>
                                        </SelectItem>
                                    )}
                                </Select>
                            </div>
                        </div>

                        {/* Interactive Horizontal Months Strip */}
                        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar">
                            <button
                                onClick={() => setSelectedMonth("all")}
                                className={`shrink-0 px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${selectedMonth === "all"
                                    ? "bg-lime-500 text-zinc-950 shadow-md shadow-lime-950/50 scale-[1.02]"
                                    : "bg-zinc-950/80 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white"
                                    }`}
                            >
                                <Icon icon="solar:calendar-bold-duotone" width={16} />
                                <span>Todo el año</span>
                            </button>

                            {MESES.map((mes) => {
                                const act = monthsActivityMap.get(parseInt(mes.key, 10)) || { units: 0, amount: 0 };
                                const isSelected = selectedMonth === mes.key;
                                const hasSales = act.units > 0;

                                return (
                                    <button
                                        key={mes.key}
                                        onClick={() => setSelectedMonth(mes.key)}
                                        className={`shrink-0 px-3 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 cursor-pointer ${isSelected
                                            ? "bg-linear-to-r from-lime-500 to-teal-500 text-zinc-950 font-extrabold shadow-md shadow-lime-950/40 scale-[1.03]"
                                            : hasSales
                                                ? "bg-zinc-950/80 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 hover:text-white"
                                                : "bg-zinc-950/40 hover:bg-zinc-800/60 border border-zinc-900 text-zinc-500 hover:text-zinc-300"
                                            }`}
                                    >
                                        <span>{mes.name}</span>
                                        {hasSales && (
                                            <span
                                                className={`w-2 h-2 rounded-full ${isSelected ? "bg-zinc-950" : "bg-lime-400"
                                                    }`}
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* 3. SELECTOR DE CATEGORÍAS MEJORADO (Filtro Horizontal con Conteo + Dropdown) */}
                <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
                            <Icon icon="solar:tag-bold-duotone" className="text-teal-400" width={16} />
                            Filtrar por Categoría:
                        </span>

                        <div className="w-52">
                            <Select
                                size="sm"
                                aria-label="Selector de Categoría desplegable"
                                selectedKeys={[selectedCategory]}
                                items={categoryOptions}
                                onChange={(e) => setSelectedCategory(e.target.value || "all")}
                                startContent={<Icon icon="solar:tag-price-bold-duotone" className="text-teal-400" width={15} />}
                                classNames={{
                                    trigger: "bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/80 rounded-xl h-9",
                                    value: "text-white text-xs font-bold",
                                }}
                                popoverProps={{
                                    classNames: {
                                        content: "dark bg-zinc-950/98 backdrop-blur-2xl border border-zinc-800 text-white shadow-2xl p-2 rounded-2xl max-h-[350px] overflow-y-auto min-w-[240px]",
                                    },
                                    offset: 6,
                                }}
                                listboxProps={{
                                    itemClasses: {
                                        base: "text-zinc-200 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 data-[selected=true]:bg-teal-500/20 data-[selected=true]:text-teal-400 rounded-xl text-xs font-semibold py-2 px-3",
                                    },
                                }}
                            >
                                {(item) => (
                                    <SelectItem key={item.key} textValue={item.label}>
                                        <div className="flex items-center justify-between w-full">
                                            <span className="font-bold">{item.label}</span>
                                            <span className="text-[10px] text-zinc-400 font-mono">{item.count} prods</span>
                                        </div>
                                    </SelectItem>
                                )}
                            </Select>
                        </div>
                    </div>

                    {/* Interactive Horizontal Category Pills */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar">
                        {categoryOptions.map((cat) => {
                            const isSelected = selectedCategory === cat.key;
                            return (
                                <button
                                    key={cat.key}
                                    onClick={() => setSelectedCategory(cat.key)}
                                    className={`shrink-0 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${isSelected
                                        ? "bg-teal-500 text-zinc-950 shadow-md shadow-teal-950/40 scale-[1.02]"
                                        : "bg-zinc-950/80 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white"
                                        }`}
                                >
                                    <span>{cat.label}</span>
                                    <span
                                        className={`px-1.5 py-0.2 rounded-md text-[10px] font-mono ${isSelected ? "bg-zinc-950/30 text-zinc-950 font-black" : "bg-zinc-800 text-zinc-400"
                                            }`}
                                    >
                                        {cat.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 4. Sub-filtros para MODO 1: Top 5 / Menos Vendidos */}
                {viewMode === "top_bottom" && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-zinc-800/80">
                        <div className="flex items-center gap-2 bg-zinc-950/90 p-1.5 rounded-2xl border border-zinc-800/90 shadow-inner">
                            <button
                                onClick={() => setTopBottomSubFilter("all")}
                                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${topBottomSubFilter === "all"
                                        ? "bg-zinc-700 text-white shadow-md border border-zinc-500/40"
                                        : "text-zinc-400 hover:text-white"
                                    }`}
                            >
                                Top 5 y Menos Vendidos
                            </button>
                            <button
                                onClick={() => setTopBottomSubFilter("top5")}
                                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${topBottomSubFilter === "top5"
                                        ? "bg-linear-to-r from-lime-400 to-emerald-400 text-zinc-950 shadow-md shadow-lime-500/30"
                                        : "text-zinc-400 hover:text-lime-300"
                                    }`}
                            >
                                <Icon icon="solar:star-bold" width={15} />
                                Solo Top 5 Más Vendidos
                            </button>
                            <button
                                onClick={() => setTopBottomSubFilter("bottom5")}
                                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 cursor-pointer ${topBottomSubFilter === "bottom5"
                                        ? "bg-linear-to-r from-rose-500 to-pink-500 text-white shadow-md shadow-rose-500/30"
                                        : "text-zinc-400 hover:text-rose-300"
                                    }`}
                            >
                                <Icon icon="solar:arrow-down-bold" width={15} />
                                Solo Top 5 Menos Vendidos
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <HeroTooltip content="Alternar orientación de las barras">
                                <Button
                                    size="sm"
                                    variant="flat"
                                    className="bg-zinc-800/90 hover:bg-zinc-800 text-zinc-300 rounded-xl text-xs font-bold border border-zinc-700/60"
                                    startContent={<Icon icon="solar:mirror-left-bold-duotone" width={16} />}
                                    onPress={() =>
                                        setChartOrientation((prev) => (prev === "vertical" ? "horizontal" : "vertical"))
                                    }
                                >
                                    {chartOrientation === "vertical" ? "Barras Verticales" : "Barras Horizontales"}
                                </Button>
                            </HeroTooltip>
                        </div>
                    </div>
                )}
            </section>

            {/* CHART DISPLAY CONTAINER */}
            <section className="bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-5 sm:p-8 rounded-3xl shadow-2xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800/80">
                    <div>
                        <h2 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                            {viewMode === "top_bottom" && (
                                <>
                                    <Icon icon="solar:chart-2-bold-duotone" className="text-lime-400" width={22} />
                                    <span>
                                        {topBottomSubFilter === "top5"
                                            ? "Top 5 Productos Más Vendidos"
                                            : topBottomSubFilter === "bottom5"
                                                ? "Top 5 Productos Menos Vendidos"
                                                : "Comparativa: Top 5 Más Vendidos vs Menos Vendidos"}
                                    </span>
                                </>
                            )}
                            {viewMode === "single_product" && (
                                <>
                                    <Icon icon="solar:calendar-mark-bold-duotone" className="text-cyan-400" width={22} />
                                    <span>
                                        Evolución Mensual:{" "}
                                        <span className="text-lime-400">
                                            {productos.find((p) => p.id === selectedProductId)?.nombre || "Producto"}
                                        </span>{" "}
                                        ({selectedYear})
                                    </span>
                                </>
                            )}
                            {viewMode === "monthly_overview" && (
                                <>
                                    <Icon icon="solar:graph-up-bold-duotone" className="text-teal-400" width={22} />
                                    <span>Volumen de Ventas por Mes ({selectedYear})</span>
                                </>
                            )}
                        </h2>
                        <p className="text-xs text-zinc-400 mt-1">
                            {viewMode === "top_bottom" &&
                                `Período evaluado: ${getMonthLabel(selectedMonth)} del ${selectedYear} • Métrica: ${metricType === "cantidad" ? "Unidades vendidas" : "Ingresos totales (S/.)"
                                }`}
                            {viewMode === "single_product" &&
                                `Total anual: ${selectedProductAnnualTotal.totalQty} uds • Facturación: ${formatPrice(
                                    selectedProductAnnualTotal.totalMonto
                                )} • Mes pico: ${selectedProductAnnualTotal.peakMonth}`}
                            {viewMode === "monthly_overview" &&
                                `Desglose consolidado de los 12 meses del año ${selectedYear}`}
                        </p>
                    </div>

                    {/* Chart Legend / Color Badges */}
                    <div className="flex items-center gap-4 text-xs font-semibold">
                        {viewMode === "top_bottom" && (
                            <>
                                <div className="flex items-center gap-1.5 text-zinc-300">
                                    <span className="w-3 h-3 rounded-md bg-lime-500 shadow-sm shadow-lime-500/50" />
                                    <span>Más Vendidos</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-zinc-300">
                                    <span className="w-3 h-3 rounded-md bg-rose-500 shadow-sm shadow-rose-500/50" />
                                    <span>Menos Vendidos</span>
                                </div>
                            </>
                        )}
                        {viewMode === "single_product" && (
                            <div className="flex items-center gap-1.5 text-zinc-300">
                                <span className="w-3 h-3 rounded-md bg-cyan-400 shadow-sm shadow-cyan-400/50" />
                                <span>{metricType === "cantidad" ? "Unidades / Mes" : "S/. / Mes"}</span>
                            </div>
                        )}
                        {viewMode === "monthly_overview" && (
                            <div className="flex items-center gap-1.5 text-zinc-300">
                                <span className="w-3 h-3 rounded-md bg-teal-400 shadow-sm shadow-teal-400/50" />
                                <span>{metricType === "cantidad" ? "Total Unidades" : "Total Recaudado"}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* RECHARTS RENDER */}
                <div className="w-full min-h-[380px] sm:min-h-[440px] pt-4">
                    {!isMounted ? (
                        <div className="flex items-center justify-center h-[380px] text-zinc-500 text-sm">
                            <Icon icon="solar:refresh-circle-bold-duotone" className="animate-spin mr-2" width={24} />
                            Cargando gráficos estadísticos...
                        </div>
                    ) : viewMode === "top_bottom" && topBottomChartData.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-[380px] gap-3 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-500 border border-zinc-700">
                                <Icon icon="solar:chart-square-bold-duotone" width={28} />
                            </div>
                            <p className="text-zinc-300 font-semibold text-sm">No hay registros de ventas para este período</p>
                            <p className="text-zinc-500 text-xs max-w-sm">
                                Selecciona otro mes, año o categoría para ver el rendimiento de los productos.
                            </p>
                        </div>
                    ) : viewMode === "top_bottom" ? (
                        /* MODO 1: TOP 5 / BOTTOM 5 */
                        chartOrientation === "vertical" ? (
                            <ResponsiveContainer width="100%" height={420}>
                                <BarChart
                                    data={topBottomChartData}
                                    margin={{ top: 20, right: 20, left: 10, bottom: 60 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                    <XAxis
                                        dataKey="displayName"
                                        stroke="#71717a"
                                        tick={{ fill: "#a1a1aa", fontSize: 11 }}
                                        interval={0}
                                        angle={-25}
                                        textAnchor="end"
                                        tickLine={false}
                                        axisLine={{ stroke: "#3f3f46" }}
                                    />
                                    <YAxis
                                        stroke="#71717a"
                                        tick={{ fill: "#a1a1aa", fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={false}
                                        tickFormatter={(val) =>
                                            metricType === "monto" ? `S/${val}` : val.toString()
                                        }
                                    />
                                    <RechartsTooltip content={<CustomRechartsTooltip />} cursor={{ fill: "#27272a40" }} />
                                    <Bar
                                        dataKey="valor"
                                        name={metricType === "cantidad" ? "Cantidad Vendida" : "Total (S/.)"}
                                        radius={[8, 8, 0, 0]}
                                        maxBarSize={55}
                                    >
                                        {topBottomChartData.map((entry, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={entry.type === "top" ? "#84cc16" : "#f43f5e"}
                                                className="transition-opacity hover:opacity-80 cursor-pointer"
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        ) : (
                            /* Horizontal Bar Chart */
                            <ResponsiveContainer width="100%" height={Math.max(topBottomChartData.length * 48, 380)}>
                                <BarChart
                                    data={topBottomChartData}
                                    layout="vertical"
                                    margin={{ top: 10, right: 30, left: 80, bottom: 20 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" horizontal={false} />
                                    <XAxis
                                        type="number"
                                        stroke="#71717a"
                                        tick={{ fill: "#a1a1aa", fontSize: 11 }}
                                        tickLine={false}
                                        axisLine={{ stroke: "#3f3f46" }}
                                        tickFormatter={(val) =>
                                            metricType === "monto" ? `S/${val}` : val.toString()
                                        }
                                    />
                                    <YAxis
                                        type="category"
                                        dataKey="displayName"
                                        stroke="#71717a"
                                        tick={{ fill: "#e4e4e7", fontSize: 12, fontWeight: 500 }}
                                        tickLine={false}
                                        axisLine={false}
                                        width={110}
                                    />
                                    <RechartsTooltip content={<CustomRechartsTooltip />} cursor={{ fill: "#27272a40" }} />
                                    <Bar
                                        dataKey="valor"
                                        radius={[0, 8, 8, 0]}
                                        maxBarSize={30}
                                    >
                                        {topBottomChartData.map((entry, index) => (
                                            <Cell
                                                key={`cell-h-${index}`}
                                                fill={entry.type === "top" ? "#84cc16" : "#f43f5e"}
                                                className="transition-opacity hover:opacity-80 cursor-pointer"
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        )
                    ) : viewMode === "single_product" ? (
                        /* MODO 2: EVOLUCIÓN MENSUAL DEL PRODUCTO */
                        <ResponsiveContainer width="100%" height={420}>
                            <BarChart
                                data={singleProductMonthlyData}
                                margin={{ top: 20, right: 20, left: 10, bottom: 20 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                <XAxis
                                    dataKey="mes"
                                    stroke="#71717a"
                                    tick={{ fill: "#a1a1aa", fontSize: 12 }}
                                    tickLine={false}
                                    axisLine={{ stroke: "#3f3f46" }}
                                />
                                <YAxis
                                    stroke="#71717a"
                                    tick={{ fill: "#a1a1aa", fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(val) =>
                                        metricType === "monto" ? `S/${val}` : val.toString()
                                    }
                                />
                                <RechartsTooltip content={<CustomRechartsTooltip />} cursor={{ fill: "#27272a40" }} />
                                <Bar
                                    dataKey="valor"
                                    name={metricType === "cantidad" ? "Unidades" : "Ingresos (S/.)"}
                                    fill="#22d3ee"
                                    radius={[8, 8, 0, 0]}
                                    maxBarSize={45}
                                >
                                    {singleProductMonthlyData.map((entry, idx) => (
                                        <Cell
                                            key={`cell-m-${idx}`}
                                            fill={entry.valor > 0 ? "#06b6d4" : "#3f3f46"}
                                            className="transition-all hover:brightness-125"
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        /* MODO 3: VISIÓN GLOBAL DE TODOS LOS MESES */
                        <ResponsiveContainer width="100%" height={420}>
                            <BarChart
                                data={allMonthsOverviewData}
                                margin={{ top: 20, right: 20, left: 10, bottom: 20 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                                <XAxis
                                    dataKey="mes"
                                    stroke="#71717a"
                                    tick={{ fill: "#a1a1aa", fontSize: 12 }}
                                    tickLine={false}
                                    axisLine={{ stroke: "#3f3f46" }}
                                />
                                <YAxis
                                    stroke="#71717a"
                                    tick={{ fill: "#a1a1aa", fontSize: 11 }}
                                    tickLine={false}
                                    axisLine={false}
                                    tickFormatter={(val) =>
                                        metricType === "monto" ? `S/${val}` : val.toString()
                                    }
                                />
                                <RechartsTooltip content={<CustomRechartsTooltip />} cursor={{ fill: "#27272a40" }} />
                                <Bar
                                    dataKey="valor"
                                    name={metricType === "cantidad" ? "Total Unidades" : "Total Recaudado (S/.)"}
                                    fill="#14b8a6"
                                    radius={[8, 8, 0, 0]}
                                    maxBarSize={45}
                                >
                                    {allMonthsOverviewData.map((entry, idx) => (
                                        <Cell
                                            key={`cell-all-${idx}`}
                                            fill={entry.valor > 0 ? "#14b8a6" : "#3f3f46"}
                                            className="transition-all hover:brightness-125"
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>
            </section>

            {/* DETAILED RANKING & PERFORMANCE DATA TABLE */}
            <section className="bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-5 sm:p-8 rounded-3xl shadow-2xl space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Icon icon="solar:list-check-bold-duotone" className="text-lime-400" width={22} />
                            <span>Desglose Detallado del Catálogo en el Período</span>
                        </h3>
                        <p className="text-xs text-zinc-400 mt-1">
                            Ranking de rotación comercial, unidades vendidas, ingresos y porcentaje de contribución.
                        </p>
                    </div>

                    <div className="w-full sm:w-72">
                        <Input
                            isClearable
                            size="sm"
                            placeholder="Buscar en la tabla..."
                            value={searchTable}
                            onValueChange={setSearchTable}
                            onClear={() => setSearchTable("")}
                            startContent={<Icon icon="solar:magnifer-linear" className="text-zinc-400" width={16} />}
                            classNames={{
                                inputWrapper: "bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/60 rounded-xl h-10 text-white",
                                input: "text-white text-xs placeholder:text-zinc-500",
                            }}
                        />
                    </div>
                </div>

                {/* Tabla de Productos */}
                <div className="overflow-x-auto rounded-2xl border border-zinc-800">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="bg-zinc-950/80 text-zinc-400 uppercase tracking-wider font-bold border-b border-zinc-800">
                                <th className="py-3.5 px-4 w-14 text-center">#</th>
                                <th className="py-3.5 px-4">Producto</th>
                                <th className="py-3.5 px-4">Categoría</th>
                                <th className="py-3.5 px-4 text-right">Precio Unit.</th>
                                <th className="py-3.5 px-4 text-center">Stock Actual</th>
                                <th className="py-3.5 px-4 text-right">Uds Vendidas</th>
                                <th className="py-3.5 px-4 text-right">Recaudación (S/.)</th>
                                <th className="py-3.5 px-4 w-36 text-center">Contribución</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800/60">
                            {filteredTableProducts.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-10 text-zinc-500">
                                        No se encontraron productos que coincidan con los filtros.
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
                                            className="hover:bg-zinc-800/40 transition-colors duration-150 group"
                                        >
                                            <td className="py-3.5 px-4 text-center font-mono">
                                                {index === 0 && prod.cantidadVendida > 0 ? (
                                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                                                        🥇
                                                    </span>
                                                ) : index === 1 && prod.cantidadVendida > 0 ? (
                                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-400/20 text-slate-300 font-bold border border-slate-400/30">
                                                        🥈
                                                    </span>
                                                ) : index === 2 && prod.cantidadVendida > 0 ? (
                                                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700/20 text-amber-600 font-bold border border-amber-700/30">
                                                        🥉
                                                    </span>
                                                ) : (
                                                    <span className="text-zinc-500">#{index + 1}</span>
                                                )}
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-white text-sm group-hover:text-lime-300 transition-colors">
                                                        {prod.nombre}
                                                    </span>
                                                    {isTopRank && (
                                                        <span className="text-[10px] text-lime-400 font-semibold flex items-center gap-1">
                                                            <Icon icon="solar:star-bold" width={11} /> Top Más Vendido
                                                        </span>
                                                    )}
                                                    {isBottomRank && (
                                                        <span className="text-[10px] text-rose-400 font-medium">
                                                            Baja rotación / Sin ventas
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            <td className="py-3.5 px-4">
                                                <Chip
                                                    size="sm"
                                                    variant="flat"
                                                    classNames={{
                                                        base: "bg-zinc-800/80 border border-zinc-700/60 h-6 px-2",
                                                        content: "text-[11px] text-zinc-300 font-medium",
                                                    }}
                                                >
                                                    {prod.categoriaNombre}
                                                </Chip>
                                            </td>

                                            <td className="py-3.5 px-4 text-right font-mono font-medium text-zinc-300">
                                                {formatPrice(prod.precioVenta)}
                                            </td>

                                            <td className="py-3.5 px-4 text-center">
                                                <span
                                                    className={`font-mono text-xs font-semibold px-2 py-0.5 rounded-md ${prod.stock <= 5
                                                        ? "bg-rose-500/20 text-rose-400 border border-rose-500/30"
                                                        : prod.stock <= 15
                                                            ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                                            : "bg-zinc-800 text-zinc-300"
                                                        }`}
                                                >
                                                    {prod.stock} uds
                                                </span>
                                            </td>

                                            <td className="py-3.5 px-4 text-right">
                                                <span className="font-extrabold text-white font-mono text-sm">
                                                    {prod.cantidadVendida.toLocaleString()}
                                                </span>
                                            </td>

                                            <td className="py-3.5 px-4 text-right font-mono font-extrabold text-lime-400">
                                                {formatPrice(prod.totalRecaudado)}
                                            </td>

                                            <td className="py-3.5 px-4 text-center">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-full bg-zinc-800 rounded-full h-2 overflow-hidden">
                                                        <div
                                                            className={`h-2 rounded-full ${isTopRank ? "bg-lime-500" : "bg-teal-500"
                                                                }`}
                                                            style={{
                                                                width: `${Math.min(
                                                                    (prod.cantidadVendida / maxSalesInTable) * 100,
                                                                    100
                                                                )}%`,
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="text-[10px] text-zinc-400 font-mono w-9 text-right">
                                                        {percentage.toFixed(1)}%
                                                    </span>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}
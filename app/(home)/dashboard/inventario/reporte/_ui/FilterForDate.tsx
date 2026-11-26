'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getReporteFechaAction } from '@/server/actions/inventario/get-reporte-fecha-action';
import { comprasPorFechaSchema } from '@/types/compras-por-fecha-schema';
import { addToast, cn, DatePicker } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { now, ZonedDateTime } from '@internationalized/date';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
    ArrowPathIcon,
    CalendarDaysIcon,
    FunnelIcon,
    MagnifyingGlassIcon,
    ShoppingBagIcon,
} from '@heroicons/react/24/outline';

import TablaReportes from './TablaReportes';
import formatPrice from '@/lib/format-price';

export interface Reporte {
    estado: "pagado" | "pendiente" | null;
    id: string;
    userId: string;
    createdAt: Date | null;
    monto: number;
    cajaId: string;
    numeroComprobante: string;
    isACredito: boolean | null;
    numeroDiasCredito: number | null;
    fechaComprobante: Date | null;
    proveedor: {
        nombre: string;
        direccion: string | null;
        telefono: string | null;
    };
    tipoComprobantePago: {
        nombre: string;
    };
    usuario: {
        id: string;
        name: string;
    };
}

type PresetKey = 'today' | 'yesterday' | 'week' | 'month' | 'month30' | 'custom';

const FilterForDate = () => {
    const [comprasByDate, setComprasByDate] = useState<Reporte[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [activePreset, setActivePreset] = useState<PresetKey>('month30');

    const containerRef = useRef<HTMLDivElement>(null);
    const metricsRef = useRef<HTMLDivElement>(null);
    const hasInitialFetched = useRef(false);

    const form = useForm<z.infer<typeof comprasPorFechaSchema>>({
        resolver: zodResolver(comprasPorFechaSchema),
        defaultValues: {
            fechaInicial: now('America/Lima').add({ days: -30 }),
            fechaFinal: now('America/Lima'),
        },
    });

    const getPresetRange = useCallback((presetKey: Exclude<PresetKey, 'custom'>) => {
        const currentNow = now('America/Lima');
        if (presetKey === 'today') {
            return { start: currentNow, end: currentNow };
        }
        if (presetKey === 'yesterday') {
            const yesterday = currentNow.add({ days: -1 });
            return { start: yesterday, end: yesterday };
        }
        if (presetKey === 'week') {
            return { start: currentNow.add({ days: -7 }), end: currentNow };
        }
        if (presetKey === 'month') {
            return { start: currentNow.set({ day: 1 }), end: currentNow };
        }
        // 'month30'
        return { start: currentNow.add({ days: -30 }), end: currentNow };
    }, []);

    const fetchCompras = useCallback(async (startZoned: ZonedDateTime, endZoned: ZonedDateTime) => {
        setIsLoading(true);
        try {
            const response = await getReporteFechaAction({
                fechaInicial: startZoned.toDate(),
                fechaFinal: endZoned.toDate(),
            });

            if (response.ok && response.data) {
                setComprasByDate(response.data as unknown as Reporte[]);
            } else {
                setComprasByDate([]);
            }
        } catch {
            addToast({
                title: 'Error de consulta',
                description: 'No se pudo obtener el reporte de compras por fecha.',
                color: 'danger',
            });
            setComprasByDate([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Initial load: automatically load last 30 days
    useEffect(() => {
        if (!hasInitialFetched.current) {
            hasInitialFetched.current = true;
            const { start, end } = getPresetRange('month30');
            fetchCompras(start, end);
        }
    }, [fetchCompras, getPresetRange]);

    const applyPreset = (presetKey: Exclude<PresetKey, 'custom'>) => {
        setActivePreset(presetKey);
        const { start, end } = getPresetRange(presetKey);
        form.setValue('fechaInicial', start, { shouldValidate: true });
        form.setValue('fechaFinal', end, { shouldValidate: true });
        fetchCompras(start, end);
    };

    const onSubmit = async (data: z.infer<typeof comprasPorFechaSchema>) => {
        setActivePreset('custom');
        await fetchCompras(data.fechaInicial, data.fechaFinal);
    };

    // Stagger animation for metrics
    useGSAP(() => {
        if (metricsRef.current && comprasByDate.length > 0) {
            gsap.fromTo(
                metricsRef.current.children,
                { opacity: 0, y: 10 },
                { opacity: 1, y: 0, duration: 0.35, stagger: 0.05, ease: 'power2.out' }
            );
        }
    }, [comprasByDate]);

    // Calculate core analytical KPIs
    const stats = useMemo(() => {
        if (!comprasByDate || comprasByDate.length === 0) {
            return {
                totalMonto: 0,
                totalCount: 0,
                creditoCount: 0,
                contadoCount: 0,
                promedioMonto: 0,
                maxCompra: 0,
                maxProveedor: '',
                maxComprobante: '',
            };
        }

        const totalMonto = comprasByDate.reduce((sum, item) => sum + Number(item.monto || 0), 0);
        const totalCount = comprasByDate.length;
        const creditoCount = comprasByDate.filter((item) => item.isACredito).length;
        const contadoCount = totalCount - creditoCount;
        const promedioMonto = totalCount > 0 ? totalMonto / totalCount : 0;

        let maxCompra = 0;
        let maxProveedor = '';
        let maxComprobante = '';
        comprasByDate.forEach((item) => {
            const currentMonto = Number(item.monto || 0);
            if (currentMonto > maxCompra) {
                maxCompra = currentMonto;
                maxProveedor = item.proveedor?.nombre || 'Proveedor Desconocido';
                maxComprobante = item.numeroComprobante || '';
            }
        });

        return {
            totalMonto,
            totalCount,
            creditoCount,
            contadoCount,
            promedioMonto,
            maxCompra,
            maxProveedor,
            maxComprobante,
        };
    }, [comprasByDate]);

    const presets: { label: string; key: Exclude<PresetKey, 'custom'> }[] = [
        { label: 'Hoy', key: 'today' },
        { label: 'Ayer', key: 'yesterday' },
        { label: 'Últimos 7 días', key: 'week' },
        { label: 'Este mes', key: 'month' },
        { label: 'Últimos 30 días', key: 'month30' },
    ];

    const hasCustomRange = activePreset === 'custom';

    return (
        <div ref={containerRef} className="w-full space-y-6 pb-12 font-sans">
            {/* 1. Header: Page Title and Scope (Refined Typography Hierarchy matching porcobrar) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600 mb-1.5">
                        <ShoppingBagIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        <span>Control de Inventario</span>
                        <span className="text-zinc-400">•</span>
                        <span className="text-zinc-900">Historial de Compras</span>
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
                        Reporte de Compras por Fecha
                    </h1>

                    <p className="mt-1.5 text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed">
                        Auditoría y análisis de abastecimiento de mercadería a proveedores con desglose contable, condiciones de pago y control de comprobantes.
                    </p>
                </div>

                {hasCustomRange && (
                    <button
                        type="button"
                        onClick={() => applyPreset('month30')}
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
                    >
                        <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Restablecer periodo (30d)</span>
                    </button>
                )}
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div ref={metricsRef} className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-xl overflow-hidden border border-zinc-200">
                {/* Metric 1: Inversión Total */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-zinc-600 uppercase tracking-wider">Inversión total</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight tabular-nums font-mono"> {/* taste-skill-ignore */}
                            {formatPrice(stats.totalMonto)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600 tabular-nums">
                            <span className="font-semibold text-zinc-900">{stats.contadoCount}</span> al contado
                            {stats.creditoCount > 0 && (
                                <span className="text-amber-700 font-medium ml-1">
                                    • {stats.creditoCount} a crédito
                                </span>
                            )}
                        </p>
                    </div>
                </div>

                {/* Metric 2: Comprobantes Registrados */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-zinc-600 uppercase tracking-wider">Comprobantes</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight tabular-nums font-mono"> {/* taste-skill-ignore */}
                            {stats.totalCount}
                        </span>
                        <span className="text-xs text-zinc-600 font-medium">compras</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600">
                            registradas en el periodo
                        </p>
                    </div>
                </div>

                {/* Metric 3: Costo Promedio */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-zinc-600 uppercase tracking-wider">Ticket promedio</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight tabular-nums font-mono"> {/* taste-skill-ignore */}
                            {formatPrice(stats.promedioMonto)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600">
                            costo medio por comprobante
                        </p>
                    </div>
                </div>

                {/* Metric 4: Compra Mayor */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-zinc-600 uppercase tracking-wider">Compra de mayor valor</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight tabular-nums font-mono"> {/* taste-skill-ignore */}
                            {formatPrice(stats.maxCompra)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600 truncate" title={stats.maxProveedor || 'Sin compras'}>
                            {stats.maxProveedor ? stats.maxProveedor : 'Sin compras registradas'}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Filter & Date Range Selection Bar */}
            <div className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-3 sm:p-4 space-y-3">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    {/* Presets */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[11px] font-semibold text-zinc-600 uppercase tracking-wider mr-1 flex items-center gap-1">
                            <FunnelIcon className="w-3.5 h-3.5 text-zinc-500" /> Periodo:
                        </span>
                        {presets.map((preset) => (
                            <button
                                key={preset.key}
                                type="button"
                                onClick={() => applyPreset(preset.key)}
                                className={cn(
                                    'h-7 px-2.5 rounded-md text-xs transition-colors cursor-pointer border',
                                    activePreset === preset.key
                                        ? 'bg-zinc-900 text-white border-zinc-900 font-semibold'
                                        : 'bg-white text-zinc-700 hover:text-zinc-950 hover:bg-zinc-100 border-zinc-300'
                                )}
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>

                    {/* Date inputs form */}
                    <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-wrap sm:flex-nowrap items-end gap-2.5">
                        <div className="w-full sm:w-48">
                            <Controller
                                control={form.control}
                                name="fechaInicial"
                                render={({ field: { value, onChange } }) => (
                                    <DatePicker
                                        value={value}
                                        onChange={(date) => {
                                            if (!date) return;
                                            const fechaFinal = form.watch('fechaFinal');
                                            if (fechaFinal && date.compare(fechaFinal) > 0) {
                                                addToast({
                                                    title: 'Fecha no válida',
                                                    description: 'La fecha inicial no puede ser posterior a la fecha final',
                                                    color: 'danger',
                                                });
                                                return;
                                            }
                                            setActivePreset('custom');
                                            onChange(date);
                                        }}
                                        name="fechaInicial"
                                        labelPlacement="outside"
                                        label="Desde"
                                        visibleMonths={1}
                                        granularity="day"
                                        size="sm"
                                        disableAnimation={true}
                                        popoverProps={{
                                            disableAnimation: true,
                                            placement: "bottom-start",
                                            shouldFlip: false,
                                            classNames: {
                                                content: "bg-white border border-zinc-200 text-zinc-900 shadow-lg p-0 [&_button]:!text-zinc-900 [&_[data-selected=true]]:!text-white [&_[data-disabled=true]]:!text-zinc-400 [&_[data-unavailable=true]]:!text-zinc-400", // taste-skill-ignore
                                            },
                                        }}
                                        calendarProps={{
                                            className: "bg-white text-zinc-900 border-none",
                                            classNames: {
                                                base: "bg-white text-zinc-900",
                                                headerWrapper: "bg-white text-zinc-900",
                                                header: "text-zinc-950 font-semibold",
                                                title: "!text-zinc-950 font-semibold text-xs",
                                                prevButton: "!text-zinc-600 hover:!text-zinc-950 hover:bg-zinc-100",
                                                nextButton: "!text-zinc-600 hover:!text-zinc-950 hover:bg-zinc-100",
                                                gridHeader: "bg-white text-zinc-600 text-xs",
                                                gridHeaderRow: "text-zinc-600",
                                                gridHeaderCell: "!text-zinc-600 text-[11px]",
                                                gridBody: "text-zinc-900",
                                                cell: "text-zinc-900",
                                                cellButton: "!text-zinc-900 hover:!bg-zinc-100 data-[selected=true]:!bg-zinc-900 data-[selected=true]:!text-white data-[disabled=true]:!text-zinc-400 data-[unavailable=true]:!text-zinc-400",
                                                pickerItem: "!text-zinc-900",
                                            },
                                        }}
                                        classNames={{
                                            base: "!text-zinc-950",
                                            inputWrapper: "!bg-white !border !border-zinc-300 hover:!border-zinc-400 focus-within:!border-zinc-900 rounded-lg !h-8 shadow-none !text-zinc-950 [&_*]:!text-zinc-950 [&_[data-slot=segment]]:!text-zinc-950",
                                            input: "!text-zinc-950 font-mono text-xs [&_*]:!text-zinc-950 [&_[data-slot=segment]]:!text-zinc-950", // taste-skill-ignore
                                            segment: "!text-zinc-950 font-mono text-xs data-[placeholder=true]:!text-zinc-500", // taste-skill-ignore
                                            label: "!text-zinc-600 !text-[10px] font-semibold uppercase tracking-wider",
                                            selectorIcon: "!text-zinc-500 group-data-[hover=true]:!text-zinc-900",
                                            selectorButton: "!text-zinc-500 hover:!text-zinc-900",
                                            popoverContent: "bg-white border border-zinc-200 text-zinc-900 shadow-lg", // taste-skill-ignore
                                            calendar: "bg-white text-zinc-900",
                                        }}
                                    />
                                )}
                            />
                        </div>

                        <div className="w-full sm:w-48">
                            <Controller
                                control={form.control}
                                name="fechaFinal"
                                render={({ field: { value, onChange } }) => (
                                    <DatePicker
                                        value={value}
                                        onChange={(date) => {
                                            if (!date) return;
                                            const fechaInicial = form.watch('fechaInicial');
                                            if (fechaInicial && date.compare(fechaInicial) < 0) {
                                                addToast({
                                                    title: 'Fecha no válida',
                                                    description: 'La fecha final no puede ser anterior a la fecha inicial',
                                                    color: 'danger',
                                                });
                                                return;
                                            }
                                            setActivePreset('custom');
                                            onChange(date);
                                        }}
                                        name="fechaFinal"
                                        labelPlacement="outside"
                                        label="Hasta"
                                        visibleMonths={1}
                                        granularity="day"
                                        size="sm"
                                        disableAnimation={true}
                                        popoverProps={{
                                            disableAnimation: true,
                                            placement: "bottom-start",
                                            shouldFlip: false,
                                            classNames: {
                                                content: "bg-white border border-zinc-200 text-zinc-900 shadow-lg p-0 [&_button]:!text-zinc-900 [&_[data-selected=true]]:!text-white [&_[data-disabled=true]]:!text-zinc-400 [&_[data-unavailable=true]]:!text-zinc-400", // taste-skill-ignore
                                            },
                                        }}
                                        calendarProps={{
                                            className: "bg-white text-zinc-900 border-none",
                                            classNames: {
                                                base: "bg-white text-zinc-900",
                                                headerWrapper: "bg-white text-zinc-900",
                                                header: "text-zinc-950 font-semibold",
                                                title: "!text-zinc-950 font-semibold text-xs",
                                                prevButton: "!text-zinc-600 hover:!text-zinc-950 hover:bg-zinc-100",
                                                nextButton: "!text-zinc-600 hover:!text-zinc-950 hover:bg-zinc-100",
                                                gridHeader: "bg-white text-zinc-600 text-xs",
                                                gridHeaderRow: "text-zinc-600",
                                                gridHeaderCell: "!text-zinc-600 text-[11px]",
                                                gridBody: "text-zinc-900",
                                                cell: "text-zinc-900",
                                                cellButton: "!text-zinc-900 hover:!bg-zinc-100 data-[selected=true]:!bg-zinc-900 data-[selected=true]:!text-white data-[disabled=true]:!text-zinc-400 data-[unavailable=true]:!text-zinc-400",
                                                pickerItem: "!text-zinc-900",
                                            },
                                        }}
                                        classNames={{
                                            base: "!text-zinc-950",
                                            inputWrapper: "!bg-white !border !border-zinc-300 hover:!border-zinc-400 focus-within:!border-zinc-900 rounded-lg !h-8 shadow-none !text-zinc-950 [&_*]:!text-zinc-950 [&_[data-slot=segment]]:!text-zinc-950",
                                            input: "!text-zinc-950 font-mono text-xs [&_*]:!text-zinc-950 [&_[data-slot=segment]]:!text-zinc-950", // taste-skill-ignore
                                            segment: "!text-zinc-950 font-mono text-xs data-[placeholder=true]:!text-zinc-500", // taste-skill-ignore
                                            label: "!text-zinc-600 !text-[10px] font-semibold uppercase tracking-wider",
                                            selectorIcon: "!text-zinc-500 group-data-[hover=true]:!text-zinc-900",
                                            selectorButton: "!text-zinc-500 hover:!text-zinc-900",
                                            popoverContent: "bg-white border border-zinc-200 text-zinc-900 shadow-lg", // taste-skill-ignore
                                            calendar: "bg-white text-zinc-900",
                                        }}
                                    />
                                )}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0"
                        >
                            {isLoading ? (
                                <ArrowPathIcon className="w-3.5 h-3.5 animate-spin text-white" />
                            ) : (
                                <MagnifyingGlassIcon className="w-3.5 h-3.5 stroke-2" />
                            )}
                            <span>Consultar</span>
                        </button>
                    </form>
                </div>
            </div>

            {/* 4. Main Operational Data Table */}
            <TablaReportes
                comprasByDate={comprasByDate}
                isLoading={isLoading}
                onResetPeriod={() => applyPreset('month30')}
            />
        </div>
    );
};

export default FilterForDate;

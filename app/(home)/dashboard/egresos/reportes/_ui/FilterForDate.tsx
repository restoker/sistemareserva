'use client';

import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { now, startOfMonth, endOfMonth } from '@internationalized/date';
import z from 'zod';
import { addToast, DatePicker } from '@heroui/react';
import {
    CalendarDaysIcon,
    FunnelIcon,
    BanknotesIcon,
    ArrowPathIcon,
    DocumentChartBarIcon,
    CalculatorIcon,
    ArrowTrendingUpIcon,
    ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

import TablaEgresos from './TablaEgresos';
import { filterEgresosFechaSchema } from '@/types/filter-egresos-fecha-schema';
import { getEgresosByRangeDateAction } from '@/server/actions/egresos/get-egreso-by-range-date-action';
import formatPrice from '@/lib/format-price';

export interface EgresosResponse {
    id: string;
    motivo: string;
    tipoDocumento: string | null;
    serie: string | null;
    numero: string | null;
    fecha: Date | null;
    descripcion: string;
    monto: number;
    estado: 'activo' | 'anulado' | null;
    createdAt: Date | null;
    createdByUserId: string | null;
    createdByUser: {
        name: string;
    };
}

function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
}

const motivoLabels: Record<string, string> = {
    compras: 'Compras e Insumos',
    servicios: 'Servicios Básicos',
    remuneracion: 'Remuneraciones',
    administrativo: 'Administrativo',
    'caja-fuerte': 'Caja Fuerte',
};

type PresetKey = 'today' | 'yesterday' | 'week' | 'month30' | 'thisMonth' | 'prevMonth';

export default function FilterForDate() {
    const [egresosbyDate, setEgresosbyDate] = useState<EgresosResponse[] | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [activePreset, setActivePreset] = useState<PresetKey | null>('month30');

    const form = useForm<z.infer<typeof filterEgresosFechaSchema>>({
        resolver: zodResolver(filterEgresosFechaSchema),
        defaultValues: {
            fechaInicial: now('America/Lima').add({ days: -30 }),
            fechaFinal: now('America/Lima'),
        },
    });

    const onSubmit = useCallback(async (data: z.infer<typeof filterEgresosFechaSchema>) => {
        setIsLoading(true);
        try {
            const { fechaInicial, fechaFinal } = data;
            const fechaInicialNormalized = (fechaInicial as any).toDate
                ? (fechaInicial as any).toDate()
                : new Date();
            const fechaFinalNormalized = (fechaFinal as any).toDate
                ? (fechaFinal as any).toDate()
                : new Date();

            const response = await getEgresosByRangeDateAction({
                fechaInicial: fechaInicialNormalized,
                fechaFinal: fechaFinalNormalized,
            });

            if (response.ok && response.data) {
                setEgresosbyDate(response.data as EgresosResponse[]);
            } else {
                setEgresosbyDate([]);
            }
        } catch {
            addToast({
                title: 'Error al consultar',
                description: 'Ocurrió un problema al obtener el reporte de egresos.',
                color: 'danger',
            });
            setEgresosbyDate([]);
        } finally {
            setIsLoading(false);
        }
    }, []);

    // Auto-fetch last 30 days on mount so the user never sees an empty void
    useEffect(() => {
        onSubmit(form.getValues());
    }, [onSubmit]);

    const applyPreset = (presetKey: PresetKey) => {
        setActivePreset(presetKey);
        const currentNow = now('America/Lima');

        let start = currentNow;
        let end = currentNow;

        if (presetKey === 'today') {
            start = currentNow;
            end = currentNow;
        } else if (presetKey === 'yesterday') {
            start = currentNow.add({ days: -1 });
            end = currentNow.add({ days: -1 });
        } else if (presetKey === 'week') {
            start = currentNow.add({ days: -7 });
            end = currentNow;
        } else if (presetKey === 'month30') {
            start = currentNow.add({ days: -30 });
            end = currentNow;
        } else if (presetKey === 'thisMonth') {
            start = startOfMonth(currentNow);
            end = currentNow;
        } else if (presetKey === 'prevMonth') {
            const lastMonthDate = currentNow.add({ months: -1 });
            start = startOfMonth(lastMonthDate);
            end = endOfMonth(lastMonthDate);
        }

        form.setValue('fechaInicial', start, { shouldValidate: true });
        form.setValue('fechaFinal', end, { shouldValidate: true });

        // Trigger immediate fetch
        onSubmit({ fechaInicial: start, fechaFinal: end });
    };

    // Calculate metrics
    const stats = useMemo(() => {
        if (!egresosbyDate || egresosbyDate.length === 0) {
            return {
                totalMonto: 0,
                totalCount: 0,
                activosCount: 0,
                anuladosCount: 0,
                promedioMonto: 0,
                maxEgreso: 0,
                maxEgresoDesc: '',
                porMotivo: [] as { motivo: string; label: string; monto: number; porcentaje: number }[],
            };
        }

        const activos = egresosbyDate.filter((item) => item.estado === 'activo');
        const totalMonto = activos.reduce((sum, item) => sum + Number(item.monto || 0), 0);
        const activosCount = activos.length;
        const anuladosCount = egresosbyDate.length - activosCount;
        const promedioMonto = activosCount > 0 ? totalMonto / activosCount : 0;

        let maxEgreso = 0;
        let maxEgresoDesc = '';
        activos.forEach((item) => {
            const m = Number(item.monto || 0);
            if (m > maxEgreso) {
                maxEgreso = m;
                maxEgresoDesc = item.descripcion || motivoLabels[item.motivo] || item.motivo;
            }
        });

        // Distribution by Motivo
        const motivoMap = new Map<string, number>();
        activos.forEach((item) => {
            const key = item.motivo || 'otros';
            const curr = motivoMap.get(key) || 0;
            motivoMap.set(key, curr + Number(item.monto || 0));
        });

        const porMotivo = Array.from(motivoMap.entries())
            .map(([motivo, monto]) => ({
                motivo,
                label: motivoLabels[motivo] || capitalize(motivo),
                monto,
                porcentaje: totalMonto > 0 ? (monto / totalMonto) * 100 : 0,
            }))
            .sort((a, b) => b.monto - a.monto);

        return {
            totalMonto,
            totalCount: egresosbyDate.length,
            activosCount,
            anuladosCount,
            promedioMonto,
            maxEgreso,
            maxEgresoDesc,
            porMotivo,
        };
    }, [egresosbyDate]);

    const presetsList: { label: string; key: PresetKey }[] = [
        { label: 'Hoy', key: 'today' },
        { label: 'Ayer', key: 'yesterday' },
        { label: 'Últimos 7 días', key: 'week' },
        { label: 'Últimos 30 días', key: 'month30' },
        { label: 'Este mes', key: 'thisMonth' },
        { label: 'Mes anterior', key: 'prevMonth' },
    ];

    // Memoized popover, calendar and classnames to prevent re-instantiation and flickering
    const datePickerPopoverProps = useMemo(
        () => ({
            disableAnimation: true,
            placement: 'bottom-start' as const,
            shouldFlip: false,
            className: 'dark',
            classNames: {
                base: 'dark',
                content:
                    'dark bg-zinc-900 border border-zinc-800 text-zinc-100 shadow-xl p-0 [&_button]:!text-zinc-100 [&_[data-selected=true]]:!text-zinc-950 [&_[data-disabled=true]]:!text-zinc-600 [&_[data-unavailable=true]]:!text-zinc-600',
            },
        }),
        []
    );

    const datePickerCalendarProps = useMemo(
        () => ({
            className: 'dark bg-zinc-900 text-zinc-100 border-none',
            classNames: {
                base: 'dark bg-zinc-900 text-zinc-100',
                headerWrapper: 'dark bg-zinc-900 text-zinc-100',
                header: 'text-zinc-100 font-semibold',
                title: '!text-zinc-100 font-semibold text-xs',
                prevButton: '!text-zinc-400 hover:!text-zinc-100 hover:bg-zinc-800',
                nextButton: '!text-zinc-400 hover:!text-zinc-100 hover:bg-zinc-800',
                gridHeader: 'dark bg-zinc-900 text-zinc-400 text-xs',
                gridHeaderRow: 'text-zinc-400',
                gridHeaderCell: '!text-zinc-400 text-[11px]',
                gridBody: 'text-zinc-100',
                cell: 'text-zinc-100',
                cellButton:
                    '!text-zinc-100 hover:!bg-zinc-800 data-[selected=true]:!bg-white data-[selected=true]:!text-zinc-950 data-[disabled=true]:!text-zinc-600 data-[unavailable=true]:!text-zinc-600',
                pickerItem: '!text-zinc-100',
            },
        }),
        []
    );

    const datePickerClassNames = useMemo(
        () => ({
            base: 'dark !text-zinc-100',
            inputWrapper:
                '!bg-zinc-900 !border !border-zinc-800 hover:!border-zinc-700 focus-within:!border-zinc-500 !text-zinc-100 !h-9 !rounded-lg shadow-none [&_*]:!text-zinc-100',
            label: '!text-zinc-300 !font-medium text-xs',
            input: '!text-zinc-100 text-xs font-mono [&_*]:!text-zinc-100',
            segment: '!text-zinc-100 font-mono text-xs data-[placeholder=true]:!text-zinc-500',
            selectorIcon: '!text-zinc-400 group-data-[hover=true]:!text-zinc-200',
            selectorButton: '!text-zinc-400 hover:!text-zinc-200',
            popoverContent: 'dark bg-zinc-900 border border-zinc-800 text-zinc-100 shadow-xl',
            calendar: 'dark bg-zinc-900 text-zinc-100',
        }),
        []
    );

    return (
        <div className="space-y-6">
            {/* 1. Filter Control Panel */}
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 sm:p-5 space-y-4">
                {/* Presets Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                        <FunnelIcon className="w-3.5 h-3.5 text-zinc-400" />
                        <span>Rangos predefinidos:</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {presetsList.map((preset) => {
                            const isSelected = activePreset === preset.key;
                            return (
                                <button
                                    key={preset.key}
                                    type="button"
                                    onClick={() => applyPreset(preset.key)}
                                    className={`h-7 px-2.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                                        isSelected
                                            ? 'bg-zinc-800 border border-zinc-700 text-white shadow-xs'
                                            : 'border border-zinc-800/80 bg-zinc-900/80 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                                    }`}
                                >
                                    {preset.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Datepickers & Submit Form */}
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                >
                    <div className="sm:col-span-5">
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                            Fecha inicial de consulta
                        </label>
                        <Controller
                            control={form.control}
                            name="fechaInicial"
                            render={({ field: { value, onChange }, fieldState: { error } }) => (
                                <DatePicker
                                    value={value}
                                    onChange={(date) => {
                                        if (!date) return;
                                        setActivePreset(null);
                                        const finalVal = form.getValues('fechaFinal');
                                        if (finalVal && date.compare(finalVal) > 0) {
                                            addToast({
                                                title: 'Fecha no válida',
                                                description:
                                                    'La fecha inicial no puede ser posterior a la fecha final',
                                                color: 'danger',
                                            });
                                            return;
                                        }
                                        onChange(date);
                                    }}
                                    name="fechaInicial"
                                    className="dark"
                                    labelPlacement="outside"
                                    aria-label="Fecha inicial de consulta"
                                    visibleMonths={1}
                                    granularity="day"
                                    disableAnimation={true}
                                    popoverProps={datePickerPopoverProps}
                                    calendarProps={datePickerCalendarProps}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                    classNames={datePickerClassNames}
                                />
                            )}
                        />
                    </div>

                    <div className="sm:col-span-5">
                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                            Fecha final de consulta
                        </label>
                        <Controller
                            control={form.control}
                            name="fechaFinal"
                            render={({ field: { value, onChange }, fieldState: { error } }) => (
                                <DatePicker
                                    value={value}
                                    onChange={(date) => {
                                        if (!date) return;
                                        setActivePreset(null);
                                        const initialVal = form.getValues('fechaInicial');
                                        if (initialVal && date.compare(initialVal) < 0) {
                                            addToast({
                                                title: 'Fecha no válida',
                                                description:
                                                    'La fecha final no puede ser anterior a la fecha inicial',
                                                color: 'danger',
                                            });
                                            return;
                                        }
                                        onChange(date);
                                    }}
                                    name="fechaFinal"
                                    className="dark"
                                    labelPlacement="outside"
                                    aria-label="Fecha final de consulta"
                                    visibleMonths={1}
                                    granularity="day"
                                    disableAnimation={true}
                                    popoverProps={datePickerPopoverProps}
                                    calendarProps={datePickerCalendarProps}
                                    isInvalid={!!error}
                                    errorMessage={error?.message}
                                    classNames={datePickerClassNames}
                                />
                            )}
                        />
                    </div>

                    <div className="sm:col-span-2">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-9 px-4 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-xs"
                        >
                            {isLoading ? (
                                <>
                                    <ArrowPathIcon className="w-3.5 h-3.5 animate-spin text-zinc-950" />
                                    <span>Consultando...</span>
                                </>
                            ) : (
                                <span>Consultar</span>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-800/80 rounded-xl overflow-hidden border border-zinc-800/80">
                {/* Metric 1: Lead Answer Figure (Total Desembolsado) */}
                <div className="bg-zinc-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                        Total egresos activos
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.totalMonto)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-400 tabular-nums">
                            <span className="font-semibold text-zinc-200">{stats.activosCount}</span>{' '}
                            {stats.activosCount === 1 ? 'salida activa' : 'salidas activas'}
                            {stats.anuladosCount > 0 && (
                                <span className="text-rose-400 ml-1">
                                    ({stats.anuladosCount} anuladas)
                                </span>
                            )}
                        </p>
                    </div>
                </div>

                {/* Metric 2: Cantidad de Operaciones */}
                <div className="bg-zinc-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                        Operaciones en período
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums font-mono">
                            {stats.totalCount}
                        </span>
                        <span className="text-xs text-zinc-500 font-medium">registros</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-400">
                            total movimientos asentados
                        </p>
                    </div>
                </div>

                {/* Metric 3: Ticket Promedio */}
                <div className="bg-zinc-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                        Desembolso promedio
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.promedioMonto)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-400">
                            media por operación activa
                        </p>
                    </div>
                </div>

                {/* Metric 4: Egreso Máximo */}
                <div className="bg-zinc-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                        Operación pico (máxima)
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.maxEgreso)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-400 truncate" title={stats.maxEgresoDesc}>
                            {stats.maxEgresoDesc || 'Sin egresos en rango'}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Breakdown by Category / Motivo */}
            {stats.porMotivo.length > 0 && (
                <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 sm:p-5 space-y-3">
                    <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
                        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                            Distribución de Gastos por Clasificación
                        </h2>
                        <span className="text-[11px] text-zinc-500 font-mono">
                            {stats.porMotivo.length} rubros con movimientos
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                        {stats.porMotivo.map((cat) => (
                            <div
                                key={cat.motivo}
                                className="p-3 rounded-lg border border-zinc-800/80 bg-zinc-900/60 space-y-2"
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium text-zinc-200">
                                        {cat.label}
                                    </span>
                                    <span className="text-xs font-bold font-mono text-white tabular-nums">
                                        {formatPrice(cat.monto)}
                                    </span>
                                </div>
                                <div className="space-y-1">
                                    <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                                        <div
                                            className="h-full rounded-full bg-zinc-400 transition-all duration-300"
                                            style={{ width: `${Math.min(100, Math.max(3, cat.porcentaje))}%` }}
                                        />
                                    </div>
                                    <div className="flex justify-between text-[10px] text-zinc-500 font-mono">
                                        <span>Participación</span>
                                        <span>{cat.porcentaje.toFixed(1)}%</span>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* 4. Detailed Data Table */}
            <div>
                {isLoading ? (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-12 text-center flex flex-col items-center justify-center space-y-3">
                        <ArrowPathIcon className="w-6 h-6 animate-spin text-zinc-400" />
                        <p className="text-xs text-zinc-400">
                            Cargando reporte de egresos...
                        </p>
                    </div>
                ) : egresosbyDate && egresosbyDate.length > 0 ? (
                    <TablaEgresos egresosData={egresosbyDate} />
                ) : (
                    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-12 text-center flex flex-col items-center justify-center space-y-2">
                        <ExclamationTriangleIcon className="w-8 h-8 text-zinc-500 stroke-1" />
                        <p className="text-sm font-semibold text-zinc-200">
                            No se encontraron egresos en el período seleccionado
                        </p>
                        <p className="text-xs text-zinc-500 max-w-sm">
                            Intenta ampliando el rango de fechas con los accesos rápidos o cambiando los criterios de búsqueda.
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}

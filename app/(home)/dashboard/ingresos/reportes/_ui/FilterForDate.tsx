'use client';

import { addToast, Button, DatePicker, Spinner } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { now } from '@internationalized/date';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import {
    CalendarIcon,
    FunnelIcon,
    MagnifyingGlassIcon,
    ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';

import TablaIngresos from './TablaIngresos';
import { filterIngresosFechaSchema } from '@/types/filter-ingresos-fecha-schema';
import { getIngresosByRangeDateAction } from '@/server/actions/ingreso/get-ingresos-by-range-date-action';
import formatPrice from '@/lib/format-price';

export interface IngresosResponse {
    id: string;
    descripcion: string;
    monto: number;
    estado: 'activo' | 'anulado' | null;
    createdAt: Date | null;
    createdByUserId: string | null;
    tipoPagoId: string;
    createdByUser?: {
        name: string;
    } | null;
    tipoPago?: {
        id: string;
        nombre: string;
    } | null;
}

const FilterForDate = () => {
    const [ingresosbyDate, setIngresosbyDate] = useState<IngresosResponse[] | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const form = useForm<z.infer<typeof filterIngresosFechaSchema>>({
        resolver: zodResolver(filterIngresosFechaSchema),
        defaultValues: {
            fechaInicial: now('America/Lima').add({ days: -1 }),
            fechaFinal: now('America/Lima'),
        },
    });

    const onSubmit = async (data: z.infer<typeof filterIngresosFechaSchema>) => {
        setIsLoading(true);
        try {
            const { fechaInicial, fechaFinal } = data;
            const fechaInicialNormalized = fechaInicial.toDate();
            const fechaFinalNormalized = fechaFinal.toDate();
            const response = await getIngresosByRangeDateAction({
                fechaInicial: fechaInicialNormalized,
                fechaFinal: fechaFinalNormalized,
            });

            if (response.ok && response.data) {
                setIngresosbyDate(response.data as unknown as IngresosResponse[]);
            } else {
                setIngresosbyDate([]);
            }
        } catch {
            addToast({
                title: 'Error de consulta',
                description: 'Ocurrió un problema al obtener el reporte de ingresos.',
                color: 'danger',
            });
            setIngresosbyDate([]);
        } finally {
            setIsLoading(false);
        }
    };

    const applyPreset = (presetKey: 'today' | 'yesterday' | 'week' | 'month30') => {
        const currentNow = now('America/Lima');
        if (presetKey === 'today') {
            form.setValue('fechaInicial', currentNow, { shouldValidate: true });
            form.setValue('fechaFinal', currentNow, { shouldValidate: true });
        } else if (presetKey === 'yesterday') {
            const yesterday = currentNow.add({ days: -1 });
            form.setValue('fechaInicial', yesterday, { shouldValidate: true });
            form.setValue('fechaFinal', yesterday, { shouldValidate: true });
        } else if (presetKey === 'week') {
            const startOfWeek = currentNow.add({ days: -7 });
            form.setValue('fechaInicial', startOfWeek, { shouldValidate: true });
            form.setValue('fechaFinal', currentNow, { shouldValidate: true });
        } else if (presetKey === 'month30') {
            const startOf30Days = currentNow.add({ days: -30 });
            form.setValue('fechaInicial', startOf30Days, { shouldValidate: true });
            form.setValue('fechaFinal', currentNow, { shouldValidate: true });
        }
    };

    // Calculate analytical metrics from query result
    const stats = useMemo(() => {
        if (!ingresosbyDate || ingresosbyDate.length === 0) {
            return {
                totalMonto: 0,
                totalCount: 0,
                activosCount: 0,
                anuladosCount: 0,
                promedioMonto: 0,
                maxIngreso: 0,
                maxIngresoDesc: '',
            };
        }

        const activos = ingresosbyDate.filter((item) => item.estado === 'activo');
        const totalMonto = activos.reduce((sum, item) => sum + Number(item.monto || 0), 0);
        const activosCount = activos.length;
        const anuladosCount = ingresosbyDate.length - activosCount;
        const promedioMonto = activosCount > 0 ? totalMonto / activosCount : 0;

        let maxIngreso = 0;
        let maxIngresoDesc = '';
        activos.forEach((item) => {
            if (Number(item.monto) > maxIngreso) {
                maxIngreso = Number(item.monto);
                maxIngresoDesc = item.descripcion;
            }
        });

        return {
            totalMonto,
            totalCount: ingresosbyDate.length,
            activosCount,
            anuladosCount,
            promedioMonto,
            maxIngreso,
            maxIngresoDesc,
        };
    }, [ingresosbyDate]);

    const presets = [
        { label: 'Hoy', key: 'today' as const },
        { label: 'Ayer', key: 'yesterday' as const },
        { label: 'Últimos 7 días', key: 'week' as const },
        { label: 'Últimos 30 días', key: 'month30' as const },
    ];

    const datePickerPopoverProps = useMemo(() => ({
        disableAnimation: true,
        placement: 'bottom-start' as const,
        shouldFlip: false,
        className: 'dark',
        classNames: {
            base: 'dark',
            content: 'dark bg-zinc-900 border border-zinc-800 text-zinc-100 shadow-xl p-0 [&_button]:!text-zinc-100 [&_[data-selected=true]]:!text-zinc-950 [&_[data-disabled=true]]:!text-zinc-600 [&_[data-unavailable=true]]:!text-zinc-600',
        },
    }), []);

    const datePickerCalendarProps = useMemo(() => ({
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
            cellButton: '!text-zinc-100 hover:!bg-zinc-800 data-[selected=true]:!bg-white data-[selected=true]:!text-zinc-950 data-[disabled=true]:!text-zinc-600 data-[unavailable=true]:!text-zinc-600',
            pickerItem: '!text-zinc-100',
        },
    }), []);

    const datePickerClassNames = useMemo(() => ({
        base: 'dark !text-zinc-100',
        inputWrapper: '!bg-zinc-950 !border !border-zinc-800 hover:!border-zinc-700 focus-within:!border-zinc-500 !text-zinc-100 !h-10 !rounded-lg shadow-none [&_*]:!text-zinc-100',
        label: '!text-zinc-300 !font-medium text-xs',
        input: '!text-zinc-100 text-xs font-mono [&_*]:!text-zinc-100',
        segment: '!text-zinc-100 font-mono text-xs data-[placeholder=true]:!text-zinc-500',
        selectorIcon: '!text-zinc-400 group-data-[hover=true]:!text-zinc-200',
        selectorButton: '!text-zinc-400 hover:!text-zinc-200',
        popoverContent: 'dark bg-zinc-900 border border-zinc-800 text-zinc-100 shadow-xl',
        calendar: 'dark bg-zinc-900 text-zinc-100',
    }), []);

    return (
        <div className="w-full space-y-6">
            {/* Filter Query Card */}
            <div className="rounded-xl bg-zinc-900 border border-zinc-800/80 p-5 sm:p-6 shadow-xs space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
                    <div>
                        <h2 className="text-sm font-semibold text-zinc-100">
                            Parámetros de Consulta
                        </h2>
                        <p className="text-xs text-zinc-400 mt-0.5">
                            Filtra las transacciones registradas entre fechas para consolidar importes.
                        </p>
                    </div>

                    {/* Quick Presets */}
                    <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
                        <span className="text-xs text-zinc-400 mr-1 flex items-center gap-1">
                            <FunnelIcon className="w-3.5 h-3.5 text-zinc-400" />
                            <span>Período:</span>
                        </span>
                        {presets.map((preset) => (
                            <button
                                key={preset.label}
                                type="button"
                                onClick={() => applyPreset(preset.key)}
                                className="px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
                            >
                                {preset.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Filter Form Controls */}
                <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-end">
                    <div className="sm:col-span-5">
                        <Controller
                            control={form.control}
                            name="fechaInicial"
                            render={({ field: { value, onChange }, fieldState: { error } }) => (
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
                                                shouldShowTimeoutProgress: true,
                                            });
                                            return;
                                        }
                                        onChange(date);
                                    }}
                                    name="fechaInicial"
                                    className="dark"
                                    labelPlacement="outside"
                                    label="Fecha inicial"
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
                        <Controller
                            control={form.control}
                            name="fechaFinal"
                            render={({ field: { value, onChange }, fieldState: { error } }) => (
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
                                                shouldShowTimeoutProgress: true,
                                            });
                                            return;
                                        }
                                        onChange(date);
                                    }}
                                    name="fechaFinal"
                                    className="dark"
                                    labelPlacement="outside"
                                    label="Fecha final"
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
                        <Button
                            type="submit"
                            isDisabled={isLoading}
                            className="w-full h-10 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                            {isLoading ? (
                                <Spinner size="sm" color="current" />
                            ) : (
                                <>
                                    <MagnifyingGlassIcon className="w-3.5 h-3.5 stroke-2" />
                                    <span>Consultar</span>
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </div>

            {/* Results Section */}
            <div>
                {ingresosbyDate === null ? (
                    <div className="rounded-xl bg-zinc-900 border border-zinc-800/80 p-10 text-center flex flex-col items-center justify-center space-y-3">
                        <div className="size-10 rounded-lg bg-zinc-800 border border-zinc-700/60 text-zinc-400 flex items-center justify-center">
                            <CalendarIcon className="w-5 h-5" />
                        </div>
                        <div className="max-w-md space-y-1">
                            <h3 className="text-sm font-semibold text-zinc-200">Selecciona un rango de fechas</h3>
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                Elige las fechas de inicio y fin o utiliza uno de los accesos rápidos para cargar el arqueo consolidado.
                            </p>
                        </div>
                    </div>
                ) : ingresosbyDate.length > 0 ? (
                    <div className="space-y-6">
                        {/* Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-800/80 rounded-xl overflow-hidden border border-zinc-800/80">
                            {/* Metric 1: Total Recaudado (Lead Answer Figure) */}
                            <div className="bg-zinc-900/90 p-4 sm:p-5 flex flex-col justify-between">
                                <span className="text-xs font-medium text-zinc-400">
                                    Total recaudado
                                </span>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                                        {formatPrice(stats.totalMonto)}
                                    </span>
                                </div>
                                <div className="mt-3">
                                    <p className="text-xs text-zinc-400 tabular-nums">
                                        <span className="font-semibold text-zinc-200">{stats.activosCount}</span> activos
                                        {stats.anuladosCount > 0 && (
                                            <span className="text-rose-400 font-medium ml-1">
                                                ({stats.anuladosCount} anulados)
                                            </span>
                                        )}
                                    </p>
                                </div>
                            </div>

                            {/* Metric 2: Transacciones */}
                            <div className="bg-zinc-900/90 p-4 sm:p-5 flex flex-col justify-between">
                                <span className="text-xs font-medium text-zinc-400">
                                    Total operaciones
                                </span>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums font-mono">
                                        {stats.totalCount}
                                    </span>
                                    <span className="text-xs text-zinc-400 font-normal">registros</span>
                                </div>
                                <div className="mt-3">
                                    <p className="text-xs text-zinc-400">en el período consultado</p>
                                </div>
                            </div>

                            {/* Metric 3: Monto Promedio */}
                            <div className="bg-zinc-900/90 p-4 sm:p-5 flex flex-col justify-between">
                                <span className="text-xs font-medium text-zinc-400">
                                    Ticket promedio
                                </span>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums font-mono">
                                        {formatPrice(stats.promedioMonto)}
                                    </span>
                                </div>
                                <div className="mt-3">
                                    <p className="text-xs text-zinc-400">media por ingreso activo</p>
                                </div>
                            </div>

                            {/* Metric 4: Ingreso Mayor */}
                            <div className="bg-zinc-900/90 p-4 sm:p-5 flex flex-col justify-between">
                                <span className="text-xs font-medium text-zinc-400">
                                    Pico más alto
                                </span>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-xl sm:text-2xl font-semibold text-zinc-100 tracking-tight tabular-nums font-mono">
                                        {formatPrice(stats.maxIngreso)}
                                    </span>
                                </div>
                                <div className="mt-3">
                                    <p className="text-xs text-zinc-400 truncate" title={stats.maxIngresoDesc}>
                                        {stats.maxIngresoDesc || 'mayor ingreso registrado'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Table Container */}
                        <div className="rounded-xl bg-zinc-900/70 border border-zinc-800/80 p-4 sm:p-5 shadow-xs">
                            <TablaIngresos ingresosData={ingresosbyDate} />
                        </div>
                    </div>
                ) : (
                    <div className="rounded-xl bg-zinc-900 border border-zinc-800/80 p-10 text-center flex flex-col items-center justify-center space-y-3">
                        <div className="size-10 rounded-lg bg-zinc-800 border border-zinc-700/60 text-zinc-400 flex items-center justify-center">
                            <ExclamationTriangleIcon className="w-5 h-5" />
                        </div>
                        <div className="max-w-md space-y-1">
                            <h3 className="text-sm font-semibold text-zinc-200">No se encontraron ingresos</h3>
                            <p className="text-xs text-zinc-400 leading-relaxed">
                                No existen movimientos de ingresos registrados en el rango de fechas seleccionado.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FilterForDate;

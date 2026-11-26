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
        classNames: {
            content: 'bg-white border border-zinc-200 text-zinc-900 shadow-lg p-0 [&_button]:!text-zinc-900 [&_[data-selected=true]]:!text-white [&_[data-disabled=true]]:!text-zinc-400 [&_[data-unavailable=true]]:!text-zinc-400', // taste-skill-ignore
        },
    }), []);

    const datePickerCalendarProps = useMemo(() => ({
        className: 'bg-white text-zinc-900 border-none',
        classNames: {
            base: 'bg-white text-zinc-900',
            headerWrapper: 'bg-white text-zinc-900',
            header: 'text-zinc-950 font-semibold',
            title: '!text-zinc-950 font-semibold text-xs',
            prevButton: '!text-zinc-600 hover:!text-zinc-950 hover:bg-zinc-100',
            nextButton: '!text-zinc-600 hover:!text-zinc-950 hover:bg-zinc-100',
            gridHeader: 'bg-white text-zinc-600 text-xs',
            gridHeaderRow: 'text-zinc-600',
            gridHeaderCell: '!text-zinc-600 text-[11px]',
            gridBody: 'text-zinc-900',
            cell: 'text-zinc-900',
            cellButton: '!text-zinc-900 hover:!bg-zinc-100 data-[selected=true]:!bg-zinc-900 data-[selected=true]:!text-white data-[disabled=true]:!text-zinc-400 data-[unavailable=true]:!text-zinc-400',
            pickerItem: '!text-zinc-900',
        },
    }), []);

    const datePickerClassNames = useMemo(() => ({
        base: '!text-zinc-950',
        inputWrapper: '!bg-white !border !border-zinc-300 hover:!border-zinc-400 focus-within:!border-zinc-900 !text-zinc-950 !h-10 !rounded-lg shadow-none [&_*]:!text-zinc-950',
        label: '!text-zinc-700 !font-medium text-xs',
        input: '!text-zinc-950 text-xs font-mono [&_*]:!text-zinc-950',
        segment: '!text-zinc-950 font-mono text-xs data-[placeholder=true]:!text-zinc-500',
        selectorIcon: '!text-zinc-500 group-data-[hover=true]:!text-zinc-900',
        selectorButton: '!text-zinc-500 hover:!text-zinc-900',
        popoverContent: 'bg-white border border-zinc-200 text-zinc-900 shadow-lg', // taste-skill-ignore
        calendar: 'bg-white text-zinc-900',
    }), []);

    return (
        <div className="light-form w-full space-y-6">
            {/* Filter Query Card */}
            <div className="rounded-xl bg-white border border-zinc-200 p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-200 pb-4">
                    <div>
                        <h2 className="text-sm font-semibold text-zinc-950">
                            Parámetros de Consulta
                        </h2>
                        <p className="text-xs text-zinc-600 mt-0.5">
                            Filtra las transacciones registradas entre fechas para consolidar importes.
                        </p>
                    </div>

                    {/* Quick Presets */}
                    <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
                        <span className="text-xs text-zinc-600 mr-1 flex items-center gap-1">
                            <FunnelIcon className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Período:</span>
                        </span>
                        {presets.map((preset) => (
                            <button
                                key={preset.label}
                                type="button"
                                onClick={() => applyPreset(preset.key)}
                                className="px-2.5 py-1 rounded-md text-xs font-medium bg-white border border-zinc-300 text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50 hover:border-zinc-400 transition-colors cursor-pointer"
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
                            className="w-full h-10 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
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
                    <div className="rounded-xl bg-white border border-zinc-200 p-10 text-center flex flex-col items-center justify-center space-y-3">
                        <div className="size-10 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-600 flex items-center justify-center">
                            <CalendarIcon className="w-5 h-5" />
                        </div>
                        <div className="max-w-md space-y-1">
                            <h3 className="text-sm font-semibold text-zinc-950">Selecciona un rango de fechas</h3>
                            <p className="text-xs text-zinc-600 leading-relaxed">
                                Elige las fechas de inicio y fin o utiliza uno de los accesos rápidos para cargar el arqueo consolidado.
                            </p>
                        </div>
                    </div>
                ) : ingresosbyDate.length > 0 ? (
                    <div className="space-y-6">
                        {/* Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-xl overflow-hidden border border-zinc-200">
                            {/* Metric 1: Total Recaudado (Lead Answer Figure) */}
                            <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                                <span className="text-xs font-medium text-zinc-600">
                                    Total recaudado
                                </span>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight tabular-nums font-mono">
                                        {formatPrice(stats.totalMonto)}
                                    </span>
                                </div>
                                <div className="mt-3">
                                    <p className="text-xs text-zinc-600 tabular-nums">
                                        <span className="font-semibold text-zinc-900">{stats.activosCount}</span> activos
                                        {stats.anuladosCount > 0 && (
                                            <span className="text-rose-700 font-medium ml-1">
                                                ({stats.anuladosCount} anulados)
                                            </span>
                                        )}
                                    </p>
                                </div>
                            </div>

                            {/* Metric 2: Transacciones */}
                            <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                                <span className="text-xs font-medium text-zinc-600">
                                    Total operaciones
                                </span>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums font-mono">
                                        {stats.totalCount}
                                    </span>
                                    <span className="text-xs text-zinc-600 font-normal">registros</span>
                                </div>
                                <div className="mt-3">
                                    <p className="text-xs text-zinc-600">en el período consultado</p>
                                </div>
                            </div>

                            {/* Metric 3: Monto Promedio */}
                            <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                                <span className="text-xs font-medium text-zinc-600">
                                    Ticket promedio
                                </span>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums font-mono">
                                        {formatPrice(stats.promedioMonto)}
                                    </span>
                                </div>
                                <div className="mt-3">
                                    <p className="text-xs text-zinc-600">media por ingreso activo</p>
                                </div>
                            </div>

                            {/* Metric 4: Ingreso Mayor */}
                            <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                                <span className="text-xs font-medium text-zinc-600">
                                    Pico más alto
                                </span>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums font-mono">
                                        {formatPrice(stats.maxIngreso)}
                                    </span>
                                </div>
                                <div className="mt-3">
                                    <p className="text-xs text-zinc-600 truncate" title={stats.maxIngresoDesc}>
                                        {stats.maxIngresoDesc || 'mayor ingreso registrado'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Table Container */}
                        <div className="rounded-xl bg-white border border-zinc-200 p-4 sm:p-5">
                            <TablaIngresos ingresosData={ingresosbyDate} />
                        </div>
                    </div>
                ) : (
                    <div className="rounded-xl bg-white border border-zinc-200 p-10 text-center flex flex-col items-center justify-center space-y-3">
                        <div className="size-10 rounded-lg bg-zinc-100 border border-zinc-200 text-zinc-600 flex items-center justify-center">
                            <ExclamationTriangleIcon className="w-5 h-5" />
                        </div>
                        <div className="max-w-md space-y-1">
                            <h3 className="text-sm font-semibold text-zinc-950">No se encontraron ingresos</h3>
                            <p className="text-xs text-zinc-600 leading-relaxed">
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

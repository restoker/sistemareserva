'use client';

import { addToast, Button, DatePicker, Spinner } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { now } from '@internationalized/date';
import { useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
    CalendarIcon,
    FunnelIcon,
    BanknotesIcon,
    DocumentChartBarIcon,
    CalculatorIcon,
    ArrowTrendingUpIcon,
    SparklesIcon,
    MagnifyingGlassIcon,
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

const FilterForDate = () => {
    const [egresosbyDate, setEgresosbyDate] = useState<EgresosResponse[] | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const metricsRef = useRef<HTMLDivElement>(null);
    const tableContainerRef = useRef<HTMLDivElement>(null);

    const form = useForm<z.infer<typeof filterEgresosFechaSchema>>({
        resolver: zodResolver(filterEgresosFechaSchema),
        defaultValues: {
            fechaInicial: now('America/Lima').add({ days: -1 }),
            fechaFinal: now('America/Lima').add({ days: 1 }),
        },
    });

    // GSAP entrance animation for the control panel
    useGSAP(() => {
        if (containerRef.current) {
            gsap.fromTo(
                containerRef.current,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }
            );
        }
    }, []);

    // GSAP animation on metrics and table when egresos change
    useGSAP(() => {
        if (egresosbyDate && egresosbyDate.length > 0) {
            if (metricsRef.current) {
                gsap.fromTo(
                    metricsRef.current.children,
                    { opacity: 0, y: 25, scale: 0.96 },
                    { opacity: 1, y: 0, scale: 1, duration: 0.5, stagger: 0.08, ease: 'power2.out' }
                );
            }
            if (tableContainerRef.current) {
                gsap.fromTo(
                    tableContainerRef.current,
                    { opacity: 0, y: 30 },
                    { opacity: 1, y: 0, duration: 0.6, delay: 0.2, ease: 'power3.out' }
                );
            }
        }
    }, [egresosbyDate]);

    const onSubmit = async (data: z.infer<typeof filterEgresosFechaSchema>) => {
        setIsLoading(true);
        try {
            const { fechaInicial, fechaFinal } = data;
            const fechaInicialNormalized = fechaInicial.toDate();
            const fechaFinalNormalized = fechaFinal.toDate();
            const response = await getEgresosByRangeDateAction({
                fechaInicial: fechaInicialNormalized,
                fechaFinal: fechaFinalNormalized,
            });
            if (response.ok) {
                setEgresosbyDate(response.data as EgresosResponse[]);
            } else {
                setEgresosbyDate([]);
            }
        } catch {
            addToast({
                title: 'Error al consultar',
                description: 'Ocurrio un problema al obtener la lista de egresos',
                color: 'danger',
            });
            setEgresosbyDate([]);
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

    // Calculate analytical metrics from returned egresos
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
            if (Number(item.monto) > maxEgreso) {
                maxEgreso = Number(item.monto);
                maxEgresoDesc = item.descripcion;
            }
        });

        return {
            totalMonto,
            totalCount: egresosbyDate.length,
            activosCount,
            anuladosCount,
            promedioMonto,
            maxEgreso,
            maxEgresoDesc,
        };
    }, [egresosbyDate]);

    const presets = [
        { label: 'Hoy', key: 'today' as const },
        { label: 'Ayer', key: 'yesterday' as const },
        { label: 'Últimos 7 días', key: 'week' as const },
        { label: 'Últimos 30 días', key: 'month30' as const },
    ];

    return (
        <div ref={containerRef} className="w-full max-w-6xl mx-auto space-y-8 overflow-x-hidden">
            {/* Filter Glass Header Panel */}
            <div className="relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800/80 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
                <div className="absolute -top-24 -left-24 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/60 pb-6">
                        <div>
                            <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs tracking-wider uppercase mb-1">
                                <SparklesIcon className="w-4 h-4" />
                                <span>Módulo de Reportes</span>
                            </div>
                            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
                                Consulta & Análisis de Egresos
                            </h2>
                            <p className="text-zinc-400 text-sm mt-1">
                                Filtra por rango de fechas y analiza métricas operativas en tiempo real.
                            </p>
                        </div>

                        {/* Quick Presets */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-zinc-400 mr-1 flex items-center gap-1">
                                <FunnelIcon className="w-3.5 h-3.5 text-amber-400" /> Accesos Rápidos:
                            </span>
                            {presets.map((preset) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => applyPreset(preset.key)}
                                    className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-zinc-800/80 text-zinc-300 hover:text-white hover:bg-zinc-700/80 border border-zinc-700/50 hover:border-amber-500/40 transition-all duration-200 cursor-pointer active:scale-95"
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Filter Form Controls */}
                    <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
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
                                                    classNames: {
                                                        description: 'font-bold',
                                                        title: 'font-bold uppercase',
                                                    },
                                                });
                                                return;
                                            }
                                            onChange(date);
                                        }}
                                        name="fechaInicial"
                                        className="dark"
                                        labelPlacement="outside"
                                        label="Fecha Inicial"
                                        visibleMonths={1}
                                        granularity="day"
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                        classNames={{
                                            inputWrapper: '!bg-zinc-800/90 !border !border-zinc-700/80 hover:!border-amber-500/50 !text-white !h-14 !rounded-2xl shadow-inner [&_*]:!text-white',
                                            label: '!text-zinc-300 !font-semibold text-xs uppercase tracking-wider',
                                            input: '!text-white font-semibold [&_*]:!text-white',
                                            selectorIcon: '!text-amber-400',
                                            selectorButton: '!text-amber-400',
                                        }}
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
                                                    classNames: {
                                                        description: 'font-bold',
                                                        title: 'font-bold uppercase',
                                                    },
                                                });
                                                return;
                                            }
                                            onChange(date);
                                        }}
                                        name="fechaFinal"
                                        className="dark"
                                        labelPlacement="outside"
                                        label="Fecha Final"
                                        visibleMonths={1}
                                        granularity="day"
                                        isInvalid={!!error}
                                        errorMessage={error?.message}
                                        classNames={{
                                            inputWrapper: '!bg-zinc-800/90 !border !border-zinc-700/80 hover:!border-amber-500/50 !text-white !h-14 !rounded-2xl shadow-inner [&_*]:!text-white',
                                            label: '!text-zinc-300 !font-semibold text-xs uppercase tracking-wider',
                                            input: '!text-white font-semibold [&_*]:!text-white',
                                            selectorIcon: '!text-amber-400',
                                            selectorButton: '!text-amber-400',
                                        }}
                                    />
                                )}
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <Button
                                type="submit"
                                isDisabled={isLoading}
                                className="w-full h-14 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-zinc-950 font-extrabold hover:brightness-110 shadow-lg shadow-amber-500/20 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
                            >
                                {isLoading ? (
                                    <Spinner size="sm" color="current" />
                                ) : (
                                    <>
                                        <MagnifyingGlassIcon className="w-5 h-5 stroke-[2.5]" />
                                        <span>Consultar</span>
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Results Section */}
            <div>
                {egresosbyDate === null ? (
                    <div className="relative overflow-hidden rounded-3xl bg-zinc-900/60 border border-zinc-800/80 p-12 text-center flex flex-col items-center justify-center space-y-4 backdrop-blur-sm">
                        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center shadow-lg shadow-amber-500/5">
                            <CalendarIcon className="w-8 h-8" />
                        </div>
                        <div className="max-w-md space-y-1">
                            <h3 className="text-lg font-bold text-white">Selecciona un rango de fechas</h3>
                            <p className="text-sm text-zinc-400">
                                Elige las fechas inicial y final o utiliza un acceso rápido arriba para generar el reporte detallado de egresos.
                            </p>
                        </div>
                    </div>
                ) : egresosbyDate.length > 0 ? (
                    <div className="space-y-6">
                        {/* Gapless Bento Grid Metrics */}
                        <div ref={metricsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 grid-flow-dense">
                            {/* Metric 1 */}
                            <div className="group relative overflow-hidden rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-5 hover:border-amber-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-amber-500/5">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Total Egreso</span>
                                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                                        <BanknotesIcon className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                                        {formatPrice(stats.totalMonto)}
                                    </div>
                                    <div className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
                                        <span className="text-emerald-400 font-semibold">{stats.activosCount} activos</span>
                                        {stats.anuladosCount > 0 && (
                                            <span className="text-rose-400 font-semibold">({stats.anuladosCount} anulados)</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Metric 2 */}
                            <div className="group relative overflow-hidden rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-5 hover:border-amber-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-amber-500/5">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Transacciones</span>
                                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                                        <DocumentChartBarIcon className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                                        {stats.totalCount}{' '}
                                        <span className="text-sm font-normal text-zinc-400">registros</span>
                                    </div>
                                    <p className="text-xs text-zinc-400 mt-1">Total de egresos registrados</p>
                                </div>
                            </div>

                            {/* Metric 3 */}
                            <div className="group relative overflow-hidden rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-5 hover:border-amber-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-amber-500/5">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Monto Promedio</span>
                                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                                        <CalculatorIcon className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                                        {formatPrice(stats.promedioMonto)}
                                    </div>
                                    <p className="text-xs text-zinc-400 mt-1">Promedio por egreso activo</p>
                                </div>
                            </div>

                            {/* Metric 4 */}
                            <div className="group relative overflow-hidden rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-5 hover:border-amber-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-amber-500/5">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Egreso Mayor</span>
                                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 group-hover:scale-110 transition-transform duration-300">
                                        <ArrowTrendingUpIcon className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                                        {formatPrice(stats.maxEgreso)}
                                    </div>
                                    <p className="text-xs text-zinc-400 mt-1 truncate" title={stats.maxEgresoDesc}>
                                        {stats.maxEgresoDesc || 'Operación pico'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Table Glass Container */}
                        <div
                            ref={tableContainerRef}
                            className="rounded-3xl bg-zinc-900/90 border border-zinc-800/80 p-4 md:p-6 backdrop-blur-xl shadow-2xl"
                        >
                            <TablaEgresos egresosData={egresosbyDate} />
                        </div>
                    </div>
                ) : (
                    <div className="relative overflow-hidden rounded-3xl bg-zinc-900/60 border border-zinc-800/80 p-12 text-center flex flex-col items-center justify-center space-y-4 backdrop-blur-sm">
                        <div className="w-16 h-16 rounded-2xl bg-zinc-800 text-zinc-400 border border-zinc-700 flex items-center justify-center">
                            <ExclamationTriangleIcon className="w-8 h-8" />
                        </div>
                        <div className="max-w-md space-y-1">
                            <h3 className="text-lg font-bold text-white">No se encontraron egresos</h3>
                            <p className="text-sm text-zinc-400">
                                No existen movimientos de egreso registrados en el rango de fechas seleccionado.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FilterForDate;
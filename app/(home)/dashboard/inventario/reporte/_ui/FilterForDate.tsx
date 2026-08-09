'use client';

import { useMemo, useRef, useState } from 'react';
import { getReporteFechaAction } from '@/server/actions/inventario/get-reporte-fecha-action';
import { comprasPorFechaSchema } from '@/types/compras-por-fecha-schema';
import { addToast, Button, DatePicker, Spinner } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { now } from '@internationalized/date';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
    CalendarIcon,
    FunnelIcon,
    BanknotesIcon,
    // DocumentChartBarIcon,
    CalculatorIcon,
    ArrowTrendingUpIcon,
    SparklesIcon,
    MagnifyingGlassIcon,
    ExclamationTriangleIcon,
    ShoppingBagIcon,
    // TruckIcon,
    // CreditCardIcon,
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

const FilterForDate = () => {
    const [comprasByDate, setComprasByDate] = useState<Reporte[] | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const metricsRef = useRef<HTMLDivElement>(null);
    const tableContainerRef = useRef<HTMLDivElement>(null);

    const form = useForm<z.infer<typeof comprasPorFechaSchema>>({
        resolver: zodResolver(comprasPorFechaSchema),
        defaultValues: {
            fechaInicial: now('America/Lima').add({ days: -1 }),
            fechaFinal: now('America/Lima'),
        },
    });

    // Entrance animation for main container
    useGSAP(() => {
        if (containerRef.current) {
            gsap.fromTo(
                containerRef.current,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }
            );
        }
    }, []);

    // Stagger animation for metrics and table container upon query completion
    useGSAP(() => {
        if (comprasByDate && comprasByDate.length > 0) {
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
    }, [comprasByDate]);

    const onSubmit = async (data: z.infer<typeof comprasPorFechaSchema>) => {
        setIsLoading(true);
        try {
            const { fechaInicial, fechaFinal } = data;
            const fechaInicialNormalized = fechaInicial.toDate();
            const fechaFinalNormalized = fechaFinal.toDate();
            const response = await getReporteFechaAction({
                fechaInicial: fechaInicialNormalized,
                fechaFinal: fechaFinalNormalized,
            });
            if (response.ok && response.data) {
                setComprasByDate(response.data as unknown as Reporte[]);
            } else {
                setComprasByDate([]);
            }
        } catch {
            addToast({
                title: 'Error de consulta',
                description: 'Ocurrió un problema al obtener las compras por fecha',
                color: 'danger',
            });
            setComprasByDate([]);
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

    // Calculate analytical key performance metrics from query results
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

    const presets = [
        { label: 'Hoy', key: 'today' as const },
        { label: 'Ayer', key: 'yesterday' as const },
        { label: 'Últimos 7 días', key: 'week' as const },
        { label: 'Últimos 30 días', key: 'month30' as const },
    ];

    return (
        <div ref={containerRef} className="w-full max-w-6xl mx-auto space-y-8 overflow-x-hidden">
            {/* Editorial Glass Hero & Filter Panel */}
            <div className="relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800/80 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
                <div className="absolute -top-24 -left-24 w-72 h-72 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 space-y-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/60 pb-6">
                        <div>
                            <div className="flex items-center gap-2 text-lime-400 font-semibold text-xs tracking-wider uppercase mb-1">
                                <SparklesIcon className="w-4 h-4" />
                                <span>Reporte de Inventario</span>
                            </div>
                            <h1 className="text-2xl md:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
                                Compras de Productos por Fecha
                            </h1>
                            <p className="text-zinc-400 text-sm mt-1 max-w-2xl">
                                Consulta y analiza la inversión en abastecimiento de mercadería con desglose analítico.
                            </p>
                        </div>

                        {/* Quick Presets Bar */}
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-zinc-400 mr-1 flex items-center gap-1">
                                <FunnelIcon className="w-3.5 h-3.5 text-lime-400" /> Accesos Rápidos:
                            </span>
                            {presets.map((preset) => (
                                <button
                                    key={preset.label}
                                    type="button"
                                    onClick={() => applyPreset(preset.key)}
                                    className="px-3.5 py-1.5 rounded-xl text-xs font-medium bg-zinc-800/80 text-zinc-300 hover:text-white hover:bg-zinc-700/80 border border-zinc-700/50 hover:border-lime-500/40 transition-all duration-200 cursor-pointer active:scale-95"
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Form Controls */}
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
                                            inputWrapper: '!bg-zinc-800/90 !border !border-zinc-700/80 hover:!border-lime-500/50 !text-white !h-14 !rounded-2xl shadow-inner [&_*]:!text-white',
                                            label: '!text-zinc-300 !font-semibold text-xs uppercase tracking-wider',
                                            input: '!text-white font-semibold [&_*]:!text-white',
                                            selectorIcon: '!text-lime-400',
                                            selectorButton: '!text-lime-400',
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
                                            inputWrapper: '!bg-zinc-800/90 !border !border-zinc-700/80 hover:!border-lime-500/50 !text-white !h-14 !rounded-2xl shadow-inner [&_*]:!text-white',
                                            label: '!text-zinc-300 !font-semibold text-xs uppercase tracking-wider',
                                            input: '!text-white font-semibold [&_*]:!text-white',
                                            selectorIcon: '!text-lime-400',
                                            selectorButton: '!text-lime-400',
                                        }}
                                    />
                                )}
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <Button
                                type="submit"
                                isDisabled={isLoading}
                                className="w-full h-14 rounded-2xl bg-linear-to-r from-lime-400 via-emerald-500 to-teal-500 text-zinc-950 font-extrabold hover:brightness-110 shadow-lg shadow-lime-500/20 active:scale-95 transition-all duration-200 flex items-center justify-center gap-2"
                            >
                                {isLoading ? (
                                    <Spinner size="sm" color="current" />
                                ) : (
                                    <>
                                        <MagnifyingGlassIcon className="w-5 h-5 stroke-[2.5]" />
                                        <span>Buscar</span>
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>

            {/* Results Section */}
            <div>
                {comprasByDate === null ? (
                    <div className="relative overflow-hidden rounded-3xl bg-zinc-900/60 border border-zinc-800/80 p-12 text-center flex flex-col items-center justify-center space-y-4 backdrop-blur-sm">
                        <div className="w-16 h-16 rounded-2xl bg-lime-500/10 text-lime-400 border border-lime-500/20 flex items-center justify-center shadow-lg shadow-lime-500/5">
                            <CalendarIcon className="w-8 h-8" />
                        </div>
                        <div className="max-w-md space-y-1">
                            <h3 className="text-lg font-bold text-white">Selecciona un rango de fechas</h3>
                            <p className="text-sm text-zinc-400">
                                Selecciona la fecha inicial y final para generar el reporte analítico de compras e inventario.
                            </p>
                        </div>
                    </div>
                ) : comprasByDate.length > 0 ? (
                    <div className="space-y-6">
                        {/* Gapless Bento Grid Metrics */}
                        <div ref={metricsRef} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 grid-flow-dense">
                            {/* Card 1: Total Inversión */}
                            <div className="group relative overflow-hidden rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-5 hover:border-lime-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-lime-500/5">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Inversión Total</span>
                                    <div className="p-2.5 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20 group-hover:scale-110 transition-transform duration-300">
                                        <BanknotesIcon className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight font-mono">
                                        {formatPrice(stats.totalMonto)}
                                    </div>
                                    <div className="text-xs text-zinc-400 mt-1 flex items-center gap-1.5">
                                        <span className="text-emerald-400 font-semibold">{stats.contadoCount} al contado</span>
                                        {stats.creditoCount > 0 && (
                                            <span className="text-amber-400 font-semibold">({stats.creditoCount} a crédito)</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Card 2: Total Compras */}
                            <div className="group relative overflow-hidden rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-5 hover:border-lime-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-lime-500/5">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Total Compras</span>
                                    <div className="p-2.5 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20 group-hover:scale-110 transition-transform duration-300">
                                        <ShoppingBagIcon className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight">
                                        {stats.totalCount}{' '}
                                        <span className="text-sm font-normal text-zinc-400">comprobantes</span>
                                    </div>
                                    <p className="text-xs text-zinc-400 mt-1">Registrados en el periodo</p>
                                </div>
                            </div>

                            {/* Card 3: Monto Promedio */}
                            <div className="group relative overflow-hidden rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-5 hover:border-lime-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-lime-500/5">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Costo Promedio</span>
                                    <div className="p-2.5 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20 group-hover:scale-110 transition-transform duration-300">
                                        <CalculatorIcon className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight font-mono">
                                        {formatPrice(stats.promedioMonto)}
                                    </div>
                                    <p className="text-xs text-zinc-400 mt-1">Promedio por comprobante</p>
                                </div>
                            </div>

                            {/* Card 4: Compra Mayor */}
                            <div className="group relative overflow-hidden rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-5 hover:border-lime-500/50 transition-all duration-500 hover:shadow-xl hover:shadow-lime-500/5">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Compra Mayor</span>
                                    <div className="p-2.5 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20 group-hover:scale-110 transition-transform duration-300">
                                        <ArrowTrendingUpIcon className="w-5 h-5" />
                                    </div>
                                </div>
                                <div className="mt-4">
                                    <div className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight font-mono">
                                        {formatPrice(stats.maxCompra)}
                                    </div>
                                    <p className="text-xs text-zinc-400 mt-1 truncate" title={stats.maxProveedor}>
                                        {stats.maxProveedor || 'Pico máximo'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Table Glass Container */}
                        <div
                            ref={tableContainerRef}
                            className="rounded-3xl bg-zinc-900/90 border border-zinc-800/80 p-4 md:p-6 backdrop-blur-xl shadow-2xl"
                        >
                            <TablaReportes comprasByDate={comprasByDate} />
                        </div>
                    </div>
                ) : (
                    <div className="relative overflow-hidden rounded-3xl bg-zinc-900/60 border border-zinc-800/80 p-12 text-center flex flex-col items-center justify-center space-y-4 backdrop-blur-sm">
                        <div className="w-16 h-16 rounded-2xl bg-zinc-800 text-zinc-400 border border-zinc-700 flex items-center justify-center">
                            <ExclamationTriangleIcon className="w-8 h-8" />
                        </div>
                        <div className="max-w-md space-y-1">
                            <h3 className="text-lg font-bold text-white">No se encontraron compras</h3>
                            <p className="text-sm text-zinc-400">
                                No existen compras de productos registradas en el rango de fechas seleccionado.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default FilterForDate;
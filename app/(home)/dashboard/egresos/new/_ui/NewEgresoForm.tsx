'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import z from 'zod';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { getLocalTimeZone } from '@internationalized/date';
import { addToast, DatePicker } from '@heroui/react';
import {
    ArrowLeftIcon,
    PlusIcon,
    ExclamationCircleIcon,
    CheckCircleIcon,
    BanknotesIcon,
    DocumentTextIcon,
    HashtagIcon,
    CalendarIcon,
    ShoppingBagIcon,
    WrenchScrewdriverIcon,
    UserGroupIcon,
    ShieldCheckIcon,
    ExclamationTriangleIcon,
    ArrowPathIcon,
    ReceiptRefundIcon,
    BuildingOffice2Icon,
} from '@heroicons/react/24/outline';

import { crearEgresoAction } from '@/server/actions/egresos/crear-egreso-action';
import { crearEgresoSchema } from '@/types/crear-egreso-schema';
import formatPrice from '@/lib/format-price';

interface CajaAbiertaInfo {
    id: string;
    fechaApertura: Date | null;
    montoApertura: number;
    usuarioNombre: string;
}

interface NewEgresoFormProps {
    cajaAbierta?: CajaAbiertaInfo | null;
}

const motivosConfig = [
    {
        id: 'compras',
        label: 'Compras e Insumos',
        description: 'Víveres, aseo, reposición de habitaciones',
        icon: ShoppingBagIcon,
    },
    {
        id: 'servicios',
        label: 'Servicios Básicos / Terceros',
        description: 'Luz, agua, internet, técnicos y mantenimientos',
        icon: WrenchScrewdriverIcon,
    },
    {
        id: 'remuneracion',
        label: 'Remuneraciones / Personal',
        description: 'Adelanto de sueldos, jornales y pagos',
        icon: UserGroupIcon,
    },
    {
        id: 'administrativo',
        label: 'Gastos Administrativos',
        description: 'Papelería, trámites notariales, movilidad',
        icon: DocumentTextIcon,
    },
    {
        id: 'caja-fuerte',
        label: 'Traslado a Caja Fuerte',
        description: 'Resguardo de excedente o remesas internas',
        icon: ShieldCheckIcon,
    },
] as const;

const tiposComprobanteConfig = [
    { id: '', label: 'Sin comprobante', description: 'Gasto directo interno de caja' },
    { id: 'boleta', label: 'Boleta de Venta', description: 'Comprobante tributario persona' },
    { id: 'factura', label: 'Factura Electrónica', description: 'Sustento tributario con RUC' },
    { id: 'ticket', label: 'Ticket / Vale', description: 'Ticket de máquina o POS' },
    { id: 'recivo-honorario', label: 'Recibo por Honorarios', description: 'Servicios independientes' },
];

const quickAmounts = [10, 20, 50, 100, 200];

export default function NewEgresoForm({ cajaAbierta }: NewEgresoFormProps) {
    const router = useRouter();

    const form = useForm<z.infer<typeof crearEgresoSchema>>({
        resolver: zodResolver(crearEgresoSchema),
        defaultValues: {
            id: undefined,
            motivo: 'compras',
            tipo: '',
            serie: '',
            numero: '',
            fecha: undefined,
            monto: 0,
            descripcion: '',
            estado: 'activo',
            fechaBoleta: undefined,
        },
    });

    const watchedMotivo = form.watch('motivo');
    const watchedTipo = form.watch('tipo');
    const watchedMonto = form.watch('monto');
    const watchedSerie = form.watch('serie');
    const watchedNumero = form.watch('numero');
    const watchedDescripcion = form.watch('descripcion');
    const watchedFechaBoleta = form.watch('fechaBoleta');

    const isComprobanteSelected = Boolean(watchedTipo && watchedTipo !== '');

    const selectedMotivoObj = useMemo(() => {
        return (
            motivosConfig.find((m) => m.id === watchedMotivo) || motivosConfig[0]
        );
    }, [watchedMotivo]);

    const selectedTipoObj = useMemo(() => {
        return (
            tiposComprobanteConfig.find((t) => t.id === watchedTipo) ||
            tiposComprobanteConfig[0]
        );
    }, [watchedTipo]);

    const { execute, status } = useAction(crearEgresoAction, {
        onSuccess: ({ data }) => {
            if (data?.ok) {
                addToast({
                    title: 'Egreso Registrado',
                    description:
                        data.msg ||
                        `Se asentó el egreso por ${formatPrice(watchedMonto || 0)} correctamente.`,
                    color: 'success',
                });
                router.push('/dashboard/egresos');
            } else {
                addToast({
                    title: 'Error de Registro',
                    description: data?.msg || 'No se pudo registrar el egreso en caja.',
                    color: 'danger',
                });
            }
        },
        onError: () => {
            addToast({
                title: 'Error de Sistema',
                description: 'Ocurrió un error inesperado al procesar la solicitud.',
                color: 'danger',
            });
        },
    });

    const onSubmit = (data: z.infer<typeof crearEgresoSchema>) => {
        if (!data.monto || data.monto <= 0) {
            form.setError('monto', {
                type: 'manual',
                message: 'Ingrese un monto mayor a S/ 0.00',
            });
            return;
        }

        if (data.fechaBoleta && typeof (data.fechaBoleta as any).toDate === 'function') {
            data.fecha = (data.fechaBoleta as any).toDate(getLocalTimeZone());
        } else if (!data.fecha) {
            data.fecha = new Date();
        }

        // Clean document data if no document is selected
        if (!data.tipo || data.tipo === '') {
            data.tipo = undefined;
            data.serie = undefined;
            data.numero = undefined;
            data.fechaBoleta = undefined;
        }

        execute(data);
    };

    const addAmount = (increment: number) => {
        const current = Number(form.getValues('monto')) || 0;
        const next = Number((current + increment).toFixed(2));
        form.setValue('monto', next, { shouldValidate: true });
    };

    const clearAmount = () => {
        form.setValue('monto', 0, { shouldValidate: true });
    };

    return (
        <div className="space-y-6 pb-12">
            {/* Header: Page Context & Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/egresos')}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors mb-2.5 cursor-pointer"
                    >
                        <ArrowLeftIcon className="w-3.5 h-3.5" />
                        <span>Volver al control de egresos</span>
                    </button>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
                        Nuevo Egreso de Caja
                    </h1>
                    <p className="mt-1 text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed">
                        Registro contable y autorización de salida de dinero en efectivo del turno de caja activo.
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                    <Link
                        href="/dashboard/egresos"
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                    >
                        <span>Cancelar</span>
                    </Link>
                </div>
            </div>

            {/* Turno de Caja Status Strip */}
            {cajaAbierta ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl border border-zinc-200 bg-zinc-50">
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="size-2 rounded-full bg-emerald-600 shrink-0" />
                        <div className="flex flex-col min-w-0">
                            <span className="text-xs font-semibold text-zinc-950 truncate">
                                Turno de Caja Activo • Recepción
                            </span>
                            <span className="text-[11px] text-zinc-600 truncate">
                                Responsable: {cajaAbierta.usuarioNombre} • Apertura:{' '}
                                {cajaAbierta.fechaApertura
                                    ? format(new Date(cajaAbierta.fechaApertura), "dd/MM/yyyy HH:mm", {
                                        locale: es,
                                    })
                                    : 'Hoy'}
                            </span>
                        </div>
                    </div>
                    <div className="text-right shrink-0">
                        <span className="text-[11px] text-zinc-600 uppercase tracking-wider block">
                            Fondo inicial
                        </span>
                        <span className="text-xs font-mono font-semibold text-zinc-900"> {/* taste-skill-ignore */}
                            {formatPrice(cajaAbierta.montoApertura || 0)}
                        </span>
                    </div>
                </div>
            ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-amber-200 bg-amber-50 text-amber-900">
                    <div className="flex items-start gap-3">
                        <ExclamationTriangleIcon className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                        <div>
                            <p className="text-xs font-semibold text-amber-950">
                                No se detecta un turno de caja abierto en recepción
                            </p>
                            <p className="text-[11px] text-amber-800 mt-0.5">
                                Para asentar salidas de efectivo contables, debe haber un turno de caja aperturado.
                            </p>
                        </div>
                    </div>
                    <Link
                        href="/dashboard/caja"
                        className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors shrink-0"
                    >
                        <span>Aperturar Caja</span>
                    </Link>
                </div>
            )}

            {/* Main Form & Live Voucher Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left Column: Form Fields (7 cols on lg, 8 cols on xl) */}
                <div className="lg:col-span-7 xl:col-span-8 space-y-6">
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        {/* Section 1: Desembolso y Clasificación Contable */}
                        <div className="p-5 sm:p-6 rounded-xl border border-zinc-200 bg-white space-y-5">
                            <div className="border-b border-zinc-200 pb-3 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <BanknotesIcon className="w-4 h-4 text-zinc-500" />
                                    <h2 className="text-xs font-semibold text-zinc-900">
                                        Importe y Motivo del Gasto
                                    </h2>
                                </div>
                                <span className="text-[11px] text-zinc-600 font-mono"> {/* taste-skill-ignore */}
                                    Campos obligatorios *
                                </span>
                            </div>

                            {/* Monto Input & Presets */}
                            <div className="space-y-2.5">
                                <label
                                    htmlFor="monto"
                                    className="block text-xs font-medium text-zinc-800"
                                >
                                    Monto a desembolsar (Soles) <span className="text-rose-700">*</span>
                                </label>
                                <Controller
                                    control={form.control}
                                    name="monto"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="space-y-2">
                                            <div className="relative">
                                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                                                    <span className="text-zinc-500 font-mono font-medium text-lg"> {/* taste-skill-ignore */}
                                                        S/
                                                    </span>
                                                </div>
                                                <input
                                                    id="monto"
                                                    type="number"
                                                    step="0.01"
                                                    min="0.01"
                                                    placeholder="0.00"
                                                    value={value === 0 ? '' : value}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        onChange(val === '' ? 0 : Number(val));
                                                    }}
                                                    className="w-full h-13 pl-12 pr-4 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-2xl font-bold font-mono text-zinc-950 placeholder:text-zinc-500 focus:outline-hidden transition-colors tabular-nums" // taste-skill-ignore
                                                />
                                            </div>

                                            {/* Quick Increment Buttons */}
                                            <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                                <span className="text-[11px] text-zinc-600 mr-1">
                                                    Accesos rápidos:
                                                </span>
                                                {quickAmounts.map((amt) => (
                                                    <button
                                                        key={amt}
                                                        type="button"
                                                        onClick={() => addAmount(amt)}
                                                        className="h-7 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-[11px] font-mono text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer" // taste-skill-ignore
                                                    >
                                                        +S/ {amt}
                                                    </button>
                                                ))}
                                                {Number(value) > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={clearAmount}
                                                        className="h-7 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-rose-50 hover:border-rose-200 text-[11px] text-zinc-600 hover:text-rose-700 transition-colors cursor-pointer ml-auto"
                                                    >
                                                        Reiniciar
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                />
                                {form.formState.errors.monto && (
                                    <p className="text-xs text-rose-700 flex items-center gap-1 mt-1">
                                        <ExclamationCircleIcon className="w-3.5 h-3.5 shrink-0" />
                                        <span>{form.formState.errors.monto.message}</span>
                                    </p>
                                )}
                            </div>

                            {/* Motivo Selector Cards */}
                            <div className="space-y-2 pt-2">
                                <label className="block text-xs font-medium text-zinc-800">
                                    Clasificación contable <span className="text-rose-700">*</span>
                                </label>
                                <Controller
                                    control={form.control}
                                    name="motivo"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                                            {motivosConfig.map((item) => {
                                                const isSelected = value === item.id;
                                                const IconComponent = item.icon;
                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => onChange(item.id)}
                                                        className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex flex-col justify-between ${isSelected
                                                                ? 'border-zinc-900 bg-zinc-50 text-zinc-950'
                                                                : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:bg-zinc-50/50'
                                                            }`}
                                                    >
                                                        <div className="flex items-center justify-between mb-1">
                                                            <IconComponent
                                                                className={`w-4 h-4 ${isSelected
                                                                        ? 'text-zinc-950'
                                                                        : 'text-zinc-500'
                                                                    }`}
                                                            />
                                                            {isSelected && (
                                                                <span className="size-1.5 rounded-full bg-emerald-600" />
                                                            )}
                                                        </div>
                                                        <div>
                                                            <div className="text-xs font-semibold leading-tight">
                                                                {item.label}
                                                            </div>
                                                            <div className="text-[11px] text-zinc-600 mt-0.5 leading-snug line-clamp-1">
                                                                {item.description}
                                                            </div>
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                />
                                {form.formState.errors.motivo && (
                                    <p className="text-xs text-rose-700 flex items-center gap-1 mt-1">
                                        <ExclamationCircleIcon className="w-3.5 h-3.5 shrink-0" />
                                        <span>{form.formState.errors.motivo.message}</span>
                                    </p>
                                )}
                            </div>

                            {/* Descripción Textarea */}
                            <div className="space-y-1.5 pt-1">
                                <div className="flex items-center justify-between">
                                    <label
                                        htmlFor="descripcion"
                                        className="block text-xs font-medium text-zinc-800"
                                    >
                                        Concepto o justificación detallada{' '}
                                        <span className="text-rose-700">*</span>
                                    </label>
                                    <span className="text-[11px] text-zinc-600">
                                        {(watchedDescripcion || '').length} caracteres
                                    </span>
                                </div>
                                <Controller
                                    control={form.control}
                                    name="descripcion"
                                    render={({ field: { value, onChange } }) => (
                                        <textarea
                                            id="descripcion"
                                            rows={3}
                                            placeholder="Detalle el concepto de la compra o pago (ej: Pago por reposición de 2 cajas de bombillas LED y jabones de tocador para recepción)..."
                                            value={value || ''}
                                            onChange={(e) => onChange(e.target.value)}
                                            className="w-full p-3 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-950 placeholder:text-zinc-500 focus:outline-hidden transition-colors resize-none leading-relaxed"
                                        />
                                    )}
                                />
                                {form.formState.errors.descripcion && (
                                    <p className="text-xs text-rose-700 flex items-center gap-1 mt-1">
                                        <ExclamationCircleIcon className="w-3.5 h-3.5 shrink-0" />
                                        <span>{form.formState.errors.descripcion.message}</span>
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Section 2: Comprobante de Pago y Sustento Tributario */}
                        <div className="p-5 sm:p-6 rounded-xl border border-zinc-200 bg-white space-y-5">
                            <div className="border-b border-zinc-200 pb-3 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <DocumentTextIcon className="w-4 h-4 text-zinc-500" />
                                    <h2 className="text-xs font-semibold text-zinc-900">
                                        Sustento y Comprobante de Pago
                                    </h2>
                                </div>
                                <span className="text-[11px] text-zinc-600 font-mono"> {/* taste-skill-ignore */}
                                    Opcional
                                </span>
                            </div>

                            {/* Tipo Comprobante Segmented Control */}
                            <div className="space-y-2">
                                <label className="block text-xs font-medium text-zinc-800">
                                    Tipo de documento de sustento
                                </label>
                                <Controller
                                    control={form.control}
                                    name="tipo"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2">
                                            {tiposComprobanteConfig.map((item) => {
                                                const isSelected = (value || '') === item.id;
                                                return (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => {
                                                            onChange(item.id);
                                                            if (item.id === '') {
                                                                form.setValue('serie', '');
                                                                form.setValue('numero', '');
                                                                form.setValue('fechaBoleta', undefined);
                                                            }
                                                        }}
                                                        className={`h-9 px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center justify-center text-center truncate ${isSelected
                                                                ? 'border-zinc-900 bg-zinc-900 text-white font-semibold'
                                                                : 'border-zinc-300 bg-white text-zinc-700 hover:text-zinc-950 hover:border-zinc-400 hover:bg-zinc-50'
                                                            }`}
                                                        title={item.description}
                                                    >
                                                        <span className="truncate">{item.label}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                />
                            </div>

                            {/* Secondary document details: Serie, Número, Fecha */}
                            {isComprobanteSelected ? (
                                <div className="p-4 rounded-lg bg-zinc-50 border border-zinc-200 space-y-4">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        {/* Serie */}
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="serie"
                                                className="block text-xs font-medium text-zinc-800"
                                            >
                                                Serie
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="serie"
                                                    type="text"
                                                    placeholder="Ej: F001 / B001"
                                                    value={watchedSerie || ''}
                                                    onChange={(e) =>
                                                        form.setValue('serie', e.target.value.toUpperCase())
                                                    }
                                                    className="w-full h-9 px-3 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs font-mono uppercase text-zinc-950 placeholder:text-zinc-500 focus:outline-hidden transition-colors" // taste-skill-ignore
                                                />
                                            </div>
                                        </div>

                                        {/* Número */}
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="numero"
                                                className="block text-xs font-medium text-zinc-800"
                                            >
                                                Número correlativo
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="numero"
                                                    type="text"
                                                    placeholder="Ej: 0004521"
                                                    value={watchedNumero || ''}
                                                    onChange={(e) =>
                                                        form.setValue('numero', e.target.value)
                                                    }
                                                    className="w-full h-9 px-3 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs font-mono text-zinc-950 placeholder:text-zinc-500 focus:outline-hidden transition-colors" // taste-skill-ignore
                                                />
                                            </div>
                                        </div>

                                        {/* Fecha del comprobante */}
                                        <div className="space-y-1.5">
                                            <label className="block text-xs font-medium text-zinc-800">
                                                Fecha de emisión
                                            </label>
                                            <Controller
                                                control={form.control}
                                                name="fechaBoleta"
                                                render={({ field: { value, onChange } }) => (
                                                    <DatePicker
                                                        value={value ?? null}
                                                        onChange={onChange}
                                                        variant="bordered"
                                                        aria-label="Fecha del comprobante"
                                                        popoverProps={{
                                                            classNames: {
                                                                content: 'bg-white border border-zinc-200 text-zinc-900 shadow-lg p-0 [&_button]:!text-zinc-900 [&_[data-selected=true]]:!text-white [&_[data-disabled=true]]:!text-zinc-400 [&_[data-unavailable=true]]:!text-zinc-400', // taste-skill-ignore
                                                            },
                                                        }}
                                                        calendarProps={{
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
                                                        }}
                                                        classNames={{
                                                            base: 'w-full !text-zinc-950',
                                                            inputWrapper:
                                                                '!bg-white !border !border-zinc-300 hover:!border-zinc-400 focus-within:!border-zinc-900 h-9 rounded-lg !text-zinc-950 text-xs shadow-none [&_*]:!text-zinc-950',
                                                            input: '!text-zinc-950 text-xs',
                                                            segment: '!text-zinc-950 text-xs data-[placeholder=true]:!text-zinc-500',
                                                            selectorIcon: '!text-zinc-500 group-data-[hover=true]:!text-zinc-900',
                                                            selectorButton: '!text-zinc-500 hover:!text-zinc-900',
                                                            popoverContent: 'bg-white border border-zinc-200 text-zinc-900 shadow-lg', // taste-skill-ignore
                                                            calendar: 'bg-white text-zinc-900',
                                                        }}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </div>
                                    <p className="text-[11px] text-zinc-600">
                                        Los datos tributarios se asociarán al registro contable para auditoría fiscal.
                                    </p>
                                </div>
                            ) : (
                                <div className="p-3 rounded-lg border border-dashed border-zinc-300 bg-zinc-50/60 text-[11px] text-zinc-600 flex items-center gap-2">
                                    <ReceiptRefundIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                                    <span>
                                        Gasto menor o salida interna sin comprobante tributario. Se emitirá únicamente el voucher de egreso de caja.
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Action Bar */}
                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => router.push('/dashboard/egresos')}
                                className="h-9 px-4 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={status === 'executing' || !cajaAbierta}
                                className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {status === 'executing' ? (
                                    <>
                                        <ArrowPathIcon className="w-3.5 h-3.5 animate-spin text-white" />
                                        <span>Registrando salida...</span>
                                    </>
                                ) : (
                                    <>
                                        <PlusIcon className="w-3.5 h-3.5 stroke-2 text-white" />
                                        <span>Registrar Egreso</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Right Column: Live Voucher & Receipt Preview (5 cols on lg, 4 cols on xl) */}
                <div className="lg:col-span-5 xl:col-span-4 sticky top-4 space-y-4">
                    {/* The Voucher Card */}
                    <div className="rounded-xl border border-zinc-200 bg-white p-5 font-mono text-xs relative overflow-hidden"> {/* taste-skill-ignore */}
                        {/* Hotel Header */}
                        <div className="text-center pb-3 border-b border-dashed border-zinc-300 space-y-0.5">
                            <div className="text-[10px] text-zinc-600 tracking-wider uppercase">
                                Hotel Sol del Oriente
                            </div>
                            <div className="text-xs font-bold text-zinc-950 uppercase tracking-tight">
                                Voucher de Egreso de Caja
                            </div>
                            <div className="text-[10px] text-zinc-600">
                                Comprobante Contable de Salida
                            </div>
                        </div>

                        {/* Metadata Strip */}
                        <div className="py-3 border-b border-dashed border-zinc-300 space-y-1.5 text-[11px]">
                            <div className="flex items-center justify-between text-zinc-600">
                                <span>Fecha / Hora:</span>
                                <span className="text-zinc-950">
                                    {format(new Date(), 'dd/MM/yyyy HH:mm', { locale: es })}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-zinc-600">
                                <span>Turno Operativo:</span>
                                <span className="text-zinc-950 truncate max-w-[170px]">
                                    {cajaAbierta?.usuarioNombre || 'Turno Activo'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-zinc-600">
                                <span>Caja Origen:</span>
                                <span className="text-zinc-950 truncate max-w-[170px]">
                                    {cajaAbierta
                                        ? `Caja #${cajaAbierta.id.slice(0, 8)}`
                                        : 'Sin apertura'}
                                </span>
                            </div>
                        </div>

                        {/* Amount Display */}
                        <div className="py-4 text-center border-b border-dashed border-zinc-300 bg-zinc-50 -mx-5 px-5 my-1">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600 block">
                                Total a Desembolsar
                            </span>
                            <div className="text-2xl sm:text-3xl font-extrabold text-zinc-950 mt-1 tabular-nums font-mono tracking-tight"> {/* taste-skill-ignore */}
                                {formatPrice(watchedMonto || 0)}
                            </div>
                        </div>

                        {/* Concept & Classification Breakdown */}
                        <div className="py-3 border-b border-dashed border-zinc-300 space-y-2 text-[11px]">
                            <div>
                                <span className="text-zinc-600 block text-[10px] uppercase">
                                    Clasificación:
                                </span>
                                <span className="font-semibold text-zinc-950 font-sans">
                                    {selectedMotivoObj.label}
                                </span>
                            </div>

                            <div>
                                <span className="text-zinc-600 block text-[10px] uppercase">
                                    Sustento:
                                </span>
                                <span className="text-zinc-800 font-sans">
                                    {isComprobanteSelected ? (
                                        <>
                                            {selectedTipoObj.label}
                                            {watchedSerie || watchedNumero ? (
                                                <span className="font-mono text-zinc-950 ml-1"> {/* taste-skill-ignore */}
                                                    ({watchedSerie || '---'}-{watchedNumero || '---'})
                                                </span>
                                            ) : null}
                                        </>
                                    ) : (
                                        'Gasto interno sin comprobante tributario'
                                    )}
                                </span>
                            </div>

                            <div>
                                <span className="text-zinc-600 block text-[10px] uppercase">
                                    Concepto / Glosa:
                                </span>
                                <p className="text-zinc-800 font-sans text-xs mt-0.5 leading-relaxed wrap-break-words line-clamp-3">
                                    {watchedDescripcion || (
                                        <span className="italic text-zinc-500">
                                            (Sin descripción ingresada aún)
                                        </span>
                                    )}
                                </p>
                            </div>
                        </div>

                        {/* Signatures for receipt vouchers */}
                        <div className="pt-6 pb-2 grid grid-cols-2 gap-4 text-center text-[10px] text-zinc-700">
                            <div>
                                <div className="border-t border-zinc-300 pt-1">
                                    Entregado por
                                </div>
                                <div className="text-[9px] text-zinc-600 truncate mt-0.5">
                                    Cajero en turno
                                </div>
                            </div>
                            <div>
                                <div className="border-t border-zinc-300 pt-1">
                                    Recibido por
                                </div>
                                <div className="text-[9px] text-zinc-600 truncate mt-0.5">
                                    Beneficiario
                                </div>
                            </div>
                        </div>

                        {/* Security Footer */}
                        <div className="mt-3 pt-2 border-t border-zinc-200 text-[9px] text-zinc-600 text-center leading-tight">
                            * Desembolso inmediato con descuento automático del efectivo en caja.
                        </div>
                    </div>

                    {/* Operational Advice Note */}
                    <div className="p-3.5 rounded-lg border border-zinc-200 bg-zinc-50 text-[11px] text-zinc-600 space-y-1">
                        <div className="font-semibold text-zinc-900 flex items-center gap-1.5">
                            <BuildingOffice2Icon className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
                            <span>Protocolo de Caja Chica</span>
                        </div>
                        <p className="leading-relaxed">
                            Todo desembolso mayor a S/ 50.00 requiere comprobante físico adjunto para el arqueo de cierre de turno.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

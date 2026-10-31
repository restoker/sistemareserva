'use client';

import React from 'react';
import { TipoPago } from '@/interfaces';
import { crearOtrosIngresoAction } from '@/server/actions/ingreso/crear-otros-ingresos-action';
import { crearIngresoSchema } from '@/types/crear-ingreso-schema';
import {
    BanknotesIcon,
    CreditCardIcon,
    CheckCircleIcon,
    ExclamationCircleIcon,
    CalendarIcon,
    ShieldCheckIcon,
    ReceiptPercentIcon,
} from '@heroicons/react/24/outline';
import { addToast, Button, cn } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import formatPrice from '@/lib/format-price';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

interface NewIngresoFormProps {
    tiposPago: TipoPago[];
}

const NewIngresoForm = ({ tiposPago }: NewIngresoFormProps) => {
    const router = useRouter();

    const form = useForm<z.infer<typeof crearIngresoSchema>>({
        resolver: zodResolver(crearIngresoSchema),
        defaultValues: {
            id: undefined,
            monto: 0,
            tipoPagoId: '',
            descripcion: '',
        },
    });

    const watchedMonto = form.watch('monto');
    const watchedTipoPagoId = form.watch('tipoPagoId');
    const watchedDescripcion = form.watch('descripcion');

    const selectedTipoPago = tiposPago.find((t) => t.id === watchedTipoPagoId);

    const { execute, status } = useAction(crearOtrosIngresoAction, {
        onSuccess: ({ data }) => {
            if (data?.ok) {
                addToast({
                    title: 'Ingreso Creado',
                    description: data.msg,
                    color: 'success',
                });
                router.push('/dashboard/ingresos');
            } else {
                addToast({
                    title: 'Error al Registrar',
                    description: data?.msg || 'No se pudo completar el registro.',
                    color: 'danger',
                });
            }
        },
        onError: () => {
            addToast({
                title: 'Error de Red',
                description: 'Hubo un problema al procesar el ingreso contable.',
                color: 'danger',
            });
        },
    });

    const onSubmit = (data: z.infer<typeof crearIngresoSchema>) => {
        execute(data);
    };

    const isExecuting = status === 'executing';

    return (
        <div className="w-full">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Form Controls Section (7 cols) */}
                <div className="lg:col-span-7 space-y-6">
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="p-5 sm:p-6 rounded-xl bg-zinc-900 border border-zinc-800/80 shadow-xs space-y-5">
                            <div className="border-b border-zinc-800/80 pb-3">
                                <h2 className="text-sm font-semibold text-zinc-100">
                                    Detalle de la Operación
                                </h2>
                                <p className="text-xs text-zinc-400 mt-0.5">
                                    Ingresa el importe, selecciona la vía de pago y describe el origen del ingreso.
                                </p>
                            </div>

                            {/* Monto Input */}
                            <Controller
                                control={form.control}
                                name="monto"
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-1.5">
                                        <label htmlFor="monto" className="block text-xs font-medium text-zinc-300">
                                            Monto recibido (S/) <span className="text-rose-400">*</span>
                                        </label>
                                        <div className="relative flex items-center">
                                            <span className="pointer-events-none absolute left-3.5 text-sm font-semibold text-zinc-400 font-mono">
                                                S/
                                            </span>
                                            <input
                                                id="monto"
                                                type="number"
                                                step="0.01"
                                                placeholder="0.00"
                                                value={value || ''}
                                                onChange={(e) => onChange(Number(e.target.value))}
                                                className="w-full h-11 pl-10 pr-4 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-zinc-500 rounded-lg text-lg font-semibold tabular-nums font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-hidden transition-colors"
                                            />
                                        </div>
                                        {form.formState.errors.monto && (
                                            <p className="flex items-center gap-1 text-xs text-rose-400 mt-1">
                                                <ExclamationCircleIcon className="w-3.5 h-3.5 shrink-0" />
                                                <span>{form.formState.errors.monto.message}</span>
                                            </p>
                                        )}
                                    </div>
                                )}
                            />

                            {/* Tipo de Pago Selector */}
                            <Controller
                                control={form.control}
                                name="tipoPagoId"
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-1.5">
                                        <label className="block text-xs font-medium text-zinc-300">
                                            Método de pago <span className="text-rose-400">*</span>
                                        </label>

                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-0.5">
                                            {tiposPago.map((tipo) => {
                                                const isSelected = value === tipo.id;
                                                return (
                                                    <button
                                                        key={tipo.id}
                                                        type="button"
                                                        onClick={() => onChange(tipo.id)}
                                                        className={cn(
                                                            'flex items-center gap-2.5 p-2.5 rounded-lg border text-xs font-medium transition-colors text-left cursor-pointer',
                                                            isSelected
                                                                ? 'bg-zinc-800 border-zinc-500 text-white shadow-xs'
                                                                : 'bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                                                        )}
                                                    >
                                                        <div
                                                            className={cn(
                                                                'p-1.5 rounded-md shrink-0',
                                                                isSelected
                                                                    ? 'bg-zinc-700 text-zinc-100'
                                                                    : 'bg-zinc-900 text-zinc-500'
                                                            )}
                                                        >
                                                            {tipo.nombre.toLowerCase().includes('tarjeta') ? (
                                                                <CreditCardIcon className="w-4 h-4" />
                                                            ) : (
                                                                <BanknotesIcon className="w-4 h-4" />
                                                            )}
                                                        </div>
                                                        <span className="truncate">{tipo.nombre}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        {form.formState.errors.tipoPagoId && (
                                            <p className="flex items-center gap-1 text-xs text-rose-400 mt-1">
                                                <ExclamationCircleIcon className="w-3.5 h-3.5 shrink-0" />
                                                <span>Selecciona un método de pago válido</span>
                                            </p>
                                        )}
                                    </div>
                                )}
                            />

                            {/* Descripción Textarea */}
                            <Controller
                                control={form.control}
                                name="descripcion"
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-1.5">
                                        <label htmlFor="descripcion" className="block text-xs font-medium text-zinc-300">
                                            Descripción del concepto <span className="text-rose-400">*</span>
                                        </label>
                                        <textarea
                                            id="descripcion"
                                            rows={3}
                                            value={value || ''}
                                            onChange={onChange}
                                            placeholder="Detalla el motivo u origen del dinero (ej: Consumo extraordinario, cobro de servicios, remanente...)"
                                            className="w-full p-3 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-zinc-500 rounded-lg text-xs text-zinc-100 placeholder:text-zinc-600 leading-relaxed focus:outline-hidden transition-colors resize-y"
                                        />
                                        {form.formState.errors.descripcion && (
                                            <p className="flex items-center gap-1 text-xs text-rose-400 mt-1">
                                                <ExclamationCircleIcon className="w-3.5 h-3.5 shrink-0" />
                                                <span>{form.formState.errors.descripcion.message}</span>
                                            </p>
                                        )}
                                    </div>
                                )}
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end gap-2.5 pt-1">
                            <Link
                                href="/dashboard/ingresos"
                                className="inline-flex items-center justify-center h-9 px-4 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                            >
                                Cancelar
                            </Link>
                            <Button
                                type="submit"
                                isLoading={isExecuting}
                                className="h-9 px-4 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                                startContent={!isExecuting && <CheckCircleIcon className="w-3.5 h-3.5 stroke-2" />}
                            >
                                Registrar Ingreso
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Live Receipt Voucher Preview (5 cols) */}
                <div className="lg:col-span-5">
                    <div className="sticky top-6 rounded-xl bg-zinc-900 border border-zinc-800/80 p-5 sm:p-6 shadow-xs space-y-5">
                        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                            <div className="flex items-center gap-2 text-zinc-200 text-xs font-semibold">
                                <ReceiptPercentIcon className="w-4 h-4 text-zinc-400" />
                                <span>Comprobante Preliminar</span>
                            </div>
                            <span className="text-[11px] font-medium text-zinc-400 px-2 py-0.5 rounded-md bg-zinc-950 border border-zinc-800">
                                En preparación
                            </span>
                        </div>

                        {/* Amount Display */}
                        <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800 text-center space-y-1">
                            <span className="text-[11px] font-medium text-zinc-400">
                                Monto a registrar en caja
                            </span>
                            <div className="text-3xl font-bold tracking-tight text-white tabular-nums font-mono">
                                {formatPrice(Number(watchedMonto) || 0)}
                            </div>
                            <div className="text-[11px] text-zinc-500">
                                Moneda: Soles (PEN)
                            </div>
                        </div>

                        {/* Audit Details */}
                        <div className="space-y-3 text-xs">
                            <div className="flex items-center justify-between py-1.5 border-b border-zinc-800/60">
                                <span className="text-zinc-400">Método de Pago</span>
                                <span className="font-medium text-zinc-200 flex items-center gap-1.5">
                                    <CreditCardIcon className="w-3.5 h-3.5 text-zinc-400" />
                                    {selectedTipoPago ? selectedTipoPago.nombre : 'Sin seleccionar'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between py-1.5 border-b border-zinc-800/60">
                                <span className="text-zinc-400">Fecha de Registro</span>
                                <span className="font-mono text-zinc-300 flex items-center gap-1">
                                    <CalendarIcon className="w-3.5 h-3.5 text-zinc-500" />
                                    {format(new Date(), 'dd MMM yyyy, HH:mm', { locale: es })}
                                </span>
                            </div>

                            <div className="space-y-1.5 pt-1">
                                <span className="text-zinc-400 block">Concepto / Glosa</span>
                                <div className="p-2.5 rounded-md bg-zinc-950 border border-zinc-800/70 text-zinc-300 text-xs leading-relaxed min-h-[56px] break-words">
                                    {watchedDescripcion ? (
                                        <span>{watchedDescripcion}</span>
                                    ) : (
                                        <span className="text-zinc-600 italic">Sin descripción ingresada aún...</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Security Notice */}
                        <div className="pt-1">
                            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-zinc-950/70 border border-zinc-800/80 text-[11px] text-zinc-400 leading-relaxed">
                                <ShieldCheckIcon className="w-4 h-4 shrink-0 text-zinc-400 mt-0.5" />
                                <span>Esta operación se asentará en el arqueo de caja con trazabilidad contable y fecha de emisión.</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewIngresoForm;

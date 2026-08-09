'use client';

import React, { useRef } from 'react';
import { TipoPago } from '@/interfaces';
import { crearOtrosIngresoAction } from '@/server/actions/ingreso/crear-otros-ingresos-action';
import { crearIngresoSchema } from '@/types/crear-ingreso-schema';
import {
    BanknotesIcon,
    CreditCardIcon,
    DocumentTextIcon,
    CheckCircleIcon,
    ExclamationCircleIcon,
    CalendarIcon,
    ArrowPathIcon,
    ShieldCheckIcon,
    ReceiptPercentIcon,
} from '@heroicons/react/24/outline';
import { addToast, Textarea, Button } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { useRouter } from 'next/navigation';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-PE', {
        style: 'currency',
        currency: 'PEN',
        minimumFractionDigits: 2,
    }).format(amount || 0);
};

const NewIngresoForm = ({ tiposPago }: { tiposPago: TipoPago[] }) => {
    const router = useRouter();
    const containerRef = useRef<HTMLDivElement>(null);

    const form = useForm<z.infer<typeof crearIngresoSchema>>({
        resolver: zodResolver(crearIngresoSchema),
        defaultValues: {
            id: undefined,
            monto: 0,
            tipoPagoId: '',
            descripcion: '',
        },
    });

    // Watch values for dynamic live preview
    const watchedMonto = form.watch('monto');
    const watchedTipoPagoId = form.watch('tipoPagoId');
    const watchedDescripcion = form.watch('descripcion');

    const selectedTipoPago = tiposPago.find((t) => t.id === watchedTipoPagoId);

    const { execute, status } = useAction(crearOtrosIngresoAction, {
        onSuccess: ({ data }) => {
            if (data.ok) {
                addToast({
                    title: 'Ingreso Creado',
                    description: data.msg,
                    color: 'success',
                });
                router.push('/dashboard/ingresos');
            } else {
                addToast({
                    title: 'Error al Registrar',
                    description: data.msg,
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

    // GSAP Entrance Animations
    useGSAP(
        () => {
            if (!containerRef.current) return;

            gsap.fromTo(
                '.form-section',
                { opacity: 0, x: -20 },
                { opacity: 1, x: 0, duration: 0.5, ease: 'power3.out' }
            );

            gsap.fromTo(
                '.preview-card',
                { opacity: 0, x: 20, scale: 0.96 },
                { opacity: 1, x: 0, scale: 1, duration: 0.6, delay: 0.15, ease: 'power3.out' }
            );
        },
        { scope: containerRef }
    );

    const onSubmit = (data: z.infer<typeof crearIngresoSchema>) => {
        execute(data);
    };

    const isExecuting = status === 'executing';

    return (
        <div ref={containerRef} className="w-full relative">
            {/* Loading Overlay */}
            {isExecuting && (
                <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-md">
                    <div className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl flex flex-col items-center gap-3">
                        <ArrowPathIcon className="w-10 h-10 text-lime-400 animate-spin" />
                        <span className="text-sm font-semibold text-zinc-200">Procesando ingreso en caja...</span>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Form Controls Section (7 cols) */}
                <div className="form-section lg:col-span-7 space-y-6">
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                        <div className="p-6 md:p-8 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-xl space-y-6">
                            <div className="border-b border-zinc-800/80 pb-4">
                                <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2">
                                    <DocumentTextIcon className="w-5 h-5 text-lime-400" />
                                    <span>Información de la Transacción</span>
                                </h2>
                                <p className="text-xs text-zinc-400 mt-1">
                                    Completa los campos para formalizar la entrada monetaria.
                                </p>
                            </div>

                            {/* Monto Input */}
                            <Controller
                                control={form.control}
                                name="monto"
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-2">
                                        <label htmlFor="monto" className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                                            Monto Recibido (S/) <span className="text-rose-400">*</span>
                                        </label>
                                        <div className="relative flex items-center">
                                            <span className="absolute left-4 font-mono font-bold text-lime-400 text-lg">
                                                S/
                                            </span>
                                            <input
                                                id="monto"
                                                type="number"
                                                step="0.01"
                                                placeholder="0.00"
                                                value={value || ''}
                                                onChange={(e) => onChange(Number(e.target.value))}
                                                className="w-full pl-12 pr-4 py-3.5 bg-zinc-950/70 border border-zinc-800 rounded-2xl text-xl font-bold font-mono text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-all shadow-inner"
                                            />
                                        </div>
                                        {form.formState.errors.monto && (
                                            <p className="flex items-center gap-1 text-xs text-rose-400 mt-1">
                                                <ExclamationCircleIcon className="w-4 h-4" />
                                                <span>{form.formState.errors.monto.message}</span>
                                            </p>
                                        )}
                                    </div>
                                )}
                            />

                            {/* Tipo de Pago Section */}
                            <Controller
                                control={form.control}
                                name="tipoPagoId"
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-2">
                                        <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider">
                                            Método de Pago <span className="text-rose-400">*</span>
                                        </label>

                                        {/* Visual Selection Pills */}
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                                            {tiposPago.map((tipo) => {
                                                const isSelected = value === tipo.id;
                                                return (
                                                    <button
                                                        key={tipo.id}
                                                        type="button"
                                                        onClick={() => onChange(tipo.id)}
                                                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-xs font-semibold transition-all duration-200 text-left ${isSelected
                                                                ? 'bg-lime-500/10 border-lime-500 text-lime-300 shadow-[0_0_15px_rgba(132,204,22,0.15)]'
                                                                : 'bg-zinc-950/50 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                                                            }`}
                                                    >
                                                        <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-lime-500/20 text-lime-400' : 'bg-zinc-900 text-zinc-500'}`}>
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
                                                <ExclamationCircleIcon className="w-4 h-4" />
                                                <span>Selecciona un tipo de pago válido</span>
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
                                    <div className="space-y-2">
                                        <Textarea
                                            value={value || ''}
                                            onValueChange={onChange}
                                            label="DESCRIPCIÓN DEL INGRESO"
                                            labelPlacement="outside"
                                            placeholder="Detalla el motivo u origen de este dinero (ej: Pago de servicios adicionales, remanente de caja...)"
                                            variant="bordered"
                                            minRows={3}
                                            classNames={{
                                                label: "!text-zinc-300 text-xs font-semibold uppercase tracking-wider mb-1",
                                                inputWrapper: "bg-zinc-950/70 border-zinc-800 hover:border-lime-500/50 focus-within:!border-lime-500 rounded-2xl p-3 transition-colors",
                                                input: "text-zinc-100 text-sm placeholder:text-zinc-600 leading-relaxed",
                                                clearButton: "text-zinc-400 hover:text-rose-400",
                                            }}
                                            isClearable
                                        />
                                        {form.formState.errors.descripcion && (
                                            <p className="flex items-center gap-1 text-xs text-rose-400 mt-1">
                                                <ExclamationCircleIcon className="w-4 h-4" />
                                                <span>{form.formState.errors.descripcion.message}</span>
                                            </p>
                                        )}
                                    </div>
                                )}
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="flex items-center justify-end gap-3 pt-2">
                            <Button
                                type="button"
                                variant="bordered"
                                className="border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all h-12 px-6 rounded-xl text-xs font-bold"
                                onPress={() => router.push('/dashboard/ingresos')}
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                isLoading={isExecuting}
                                className="bg-linear-to-r from-lime-400 via-emerald-500 to-teal-500 text-zinc-950 font-bold shadow-lg shadow-lime-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all h-12 px-8 rounded-xl text-xs"
                                startContent={!isExecuting && <CheckCircleIcon className="w-4 h-4 stroke-2" />}
                            >
                                Registrar Ingreso
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Live Receipt Preview Voucher Card (5 cols) */}
                <div className="preview-card lg:col-span-5">
                    <div className="sticky top-6 rounded-3xl bg-zinc-900/90 border border-zinc-800/80 backdrop-blur-xl p-6 md:p-7 shadow-2xl space-y-6 overflow-hidden">
                        {/* Decorative background glow */}
                        <div className="absolute top-0 right-0 w-48 h-48 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />

                        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
                            <div className="flex items-center gap-2">
                                <ReceiptPercentIcon className="w-5 h-5 text-lime-400" />
                                <span className="text-xs font-bold tracking-wider uppercase text-zinc-300">
                                    Resumen de Comprobante
                                </span>
                            </div>
                            <span className="text-[10px] font-mono font-bold uppercase bg-lime-500/10 text-lime-400 px-2.5 py-1 rounded-full border border-lime-500/20">
                                Vista Previa
                            </span>
                        </div>

                        {/* Amount Hero Box */}
                        <div className="p-5 rounded-2xl bg-zinc-950/80 border border-zinc-800 text-center space-y-1 relative overflow-hidden">
                            <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                                Monto Total del Ingreso
                            </span>
                            <div className="text-3xl md:text-4xl font-extrabold font-mono text-lime-400 tracking-tight pt-1">
                                {formatCurrency(watchedMonto)}
                            </div>
                            <div className="text-[10px] text-zinc-500 font-mono">
                                Moneda Oficial PE (Nuevos Soles)
                            </div>
                        </div>

                        {/* Detail Rows */}
                        <div className="space-y-4 text-xs">
                            <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
                                <span className="text-zinc-400">Método Elegido:</span>
                                <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
                                    <CreditCardIcon className="w-3.5 h-3.5 text-lime-400" />
                                    {selectedTipoPago ? selectedTipoPago.nombre : 'No seleccionado'}
                                </span>
                            </div>

                            <div className="flex items-center justify-between py-2 border-b border-zinc-800/50">
                                <span className="text-zinc-400">Fecha de Registro:</span>
                                <span className="font-mono text-zinc-300 flex items-center gap-1">
                                    <CalendarIcon className="w-3.5 h-3.5 text-zinc-500" />
                                    {new Date().toLocaleDateString('es-PE')}
                                </span>
                            </div>

                            <div className="space-y-1.5 py-2">
                                <span className="text-zinc-400 block">Detalle u Observación:</span>
                                <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/60 text-zinc-300 text-xs italic min-h-[60px] leading-relaxed">
                                    {watchedDescripcion || 'Sin detalle ingresado aún...'}
                                </div>
                            </div>
                        </div>

                        {/* Security Footer Notice */}
                        <div className="pt-2">
                            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-[11px] text-emerald-300/90">
                                <ShieldCheckIcon className="w-4 h-4 shrink-0 text-emerald-400" />
                                <span>Esta operación quedará auditada inmediatamente en los registros de caja.</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewIngresoForm;
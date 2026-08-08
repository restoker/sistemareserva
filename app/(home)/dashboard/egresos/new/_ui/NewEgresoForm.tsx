'use client';

import { crearEgresoAction } from '@/server/actions/egresos/crear-egreso-action';
import { crearEgresoSchema } from '@/types/crear-egreso-schema';
import {
    ChevronDownIcon,
    BanknotesIcon,
    DocumentTextIcon,
    HashtagIcon,
    CalendarIcon,
    TagIcon,
    ArrowLeftIcon,
    PlusIcon,
    ExclamationCircleIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';
import { addToast, DatePicker, Textarea, Button } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { Controller, useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import z from 'zod';

const tipoComprovante = {
    ticket: "Ticket",
    boleta: "Boleta",
    factura: "Factura",
    "recivo-honorario": "Recibo por honorario"
};

const motivo = {
    compras: "Compras",
    servicios: "Servicios",
    remuneracion: "Remuneración",
    administrativo: "Administrativo",
    "caja-fuerte": "Caja fuerte"
};

const NewEgresoForm = () => {
    const router = useRouter();
    const form = useForm<z.infer<typeof crearEgresoSchema>>({
        resolver: zodResolver(crearEgresoSchema),
        defaultValues: {
            id: undefined,
            motivo: undefined,
            tipo: '',
            serie: '',
            numero: '',
            fecha: undefined,
            monto: 0,
            descripcion: '',
            estado: "activo",
            fechaBoleta: undefined,
        }
    });

    const tipoValue = form.watch('tipo');
    const isComprobanteSelected = Boolean(tipoValue && tipoValue !== '');

    const { execute, status } = useAction(crearEgresoAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: "Egreso Registrado",
                        description: data.msg || "El egreso se creó correctamente en caja.",
                        color: "success",
                    });
                    router.push('/dashboard/egresos');
                } else {
                    addToast({
                        title: "Error de Registro",
                        description: data.msg || "No se pudo registrar el egreso.",
                        color: "danger",
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: "Error de Sistema",
                description: "Ocurrió un error inesperado al procesar la solicitud.",
                color: "danger",
            });
        }
    });

    const onSubmit = (data: z.infer<typeof crearEgresoSchema>) => {
        if (data.fechaBoleta) {
            data.fecha = data.fechaBoleta.toDate();
        }
        execute(data);
    };

    return (
        <div className="w-full max-w-4xl mx-auto py-6 px-4">
            {/* Loading Overlay */}
            {status === 'executing' && (
                <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-2xl animate-fade-in">
                    <div className="p-4 rounded-3xl bg-zinc-900/90 border border-zinc-800/90 shadow-2xl flex flex-col items-center gap-4 text-center">
                        <div className="relative flex size-12 items-center justify-center">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-8 w-8 bg-lime-500/20 border border-lime-500/40" />
                        </div>
                        <div>
                            <p className="text-zinc-100 font-semibold text-sm">Procesando egreso...</p>
                            <p className="text-zinc-500 text-xs mt-0.5">Guardando transacción contable en el sistema</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Back Button & Page Header */}
            <div className="mb-8">
                <button
                    type="button"
                    onClick={() => router.push('/dashboard/egresos')}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors mb-4 group cursor-pointer"
                >
                    <ArrowLeftIcon className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span>Volver a Egresos</span>
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-semibold tracking-widest uppercase bg-lime-500/10 text-lime-400 border border-lime-500/20 mb-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
                            Registro Financiero
                        </div>
                        <h1 className="text-3xl font-extrabold tracking-tight text-zinc-100">
                            Nuevo Egreso de Caja
                        </h1>
                        <p className="text-xs text-zinc-400 mt-1">
                            Complete la información para registrar una nueva salida de caja en el sistema.
                        </p>
                    </div>
                </div>
            </div>

            {/* High-End Double-Bezel Form Container */}
            <div className="p-2 sm:p-3 rounded-4xl bg-zinc-900/40 border border-zinc-800/80 shadow-2xl backdrop-blur-2xl">
                <div className="p-6 sm:p-10 rounded-[calc(2rem-0.75rem)] bg-zinc-950/90 border border-zinc-800/90 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                        {/* Section 1: Información Básica del Gasto */}
                        <div className="space-y-6">
                            <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3">
                                <TagIcon className="w-4 h-4 text-lime-400" />
                                <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                    Información Principal
                                </h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Motivo Dropdown */}
                                <Controller
                                    control={form.control}
                                    name="motivo"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="space-y-2">
                                            <label htmlFor="motivo" className="block text-xs font-semibold text-zinc-300">
                                                Motivo del Egreso <span className="text-lime-400">*</span>
                                            </label>
                                            <div className="relative">
                                                <select
                                                    id="motivo"
                                                    value={value || ''}
                                                    onChange={onChange}
                                                    className="w-full appearance-none rounded-xl bg-zinc-900/90 border border-zinc-800 px-4 py-3 text-xs text-zinc-100 placeholder-zinc-500 focus:border-lime-500/80 focus:ring-1 focus:ring-lime-500/40 focus:outline-none transition-all cursor-pointer"
                                                >
                                                    <option value="" className="bg-zinc-900 text-zinc-400">
                                                        Seleccione el motivo de salida...
                                                    </option>
                                                    {Object.entries(motivo).map(([key, val]) => (
                                                        <option key={key} value={key} className="bg-zinc-900 text-zinc-200">
                                                            {val}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                            </div>
                                            {form.formState.errors.motivo && (
                                                <p className="text-xs text-rose-400 mt-1 flex items-center gap-1">
                                                    <ExclamationCircleIcon className="w-3.5 h-3.5" />
                                                    {form.formState.errors.motivo.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />

                                {/* Monto Input */}
                                <Controller
                                    control={form.control}
                                    name="monto"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="space-y-2">
                                            <label htmlFor="monto" className="block text-xs font-semibold text-zinc-300">
                                                Monto (S/) <span className="text-lime-400">*</span>
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="monto"
                                                    type="number"
                                                    step={0.01}
                                                    placeholder="0.00"
                                                    value={value || ''}
                                                    onChange={(e) => onChange(Number(e.target.value))}
                                                    className="w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-4 py-3 pl-10 text-xs font-mono font-bold text-lime-400 placeholder-zinc-600 focus:border-lime-500/80 focus:ring-1 focus:ring-lime-500/40 focus:outline-none transition-all"
                                                />
                                                <BanknotesIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                            </div>
                                            {form.formState.errors.monto && (
                                                <p className="text-xs text-rose-400 mt-1 flex items-center gap-1">
                                                    <ExclamationCircleIcon className="w-3.5 h-3.5" />
                                                    {form.formState.errors.monto.message}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Section 2: Datos del Comprobante */}
                        <div className="space-y-6 pt-4">
                            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                                <div className="flex items-center gap-2">
                                    <DocumentTextIcon className="w-4 h-4 text-indigo-400" />
                                    <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                        Comprobante de Pago
                                    </h2>
                                </div>
                                <span className="text-[11px] text-zinc-500 font-medium">Opcional</span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Tipo Comprobante */}
                                <Controller
                                    control={form.control}
                                    name="tipo"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="space-y-2">
                                            <label htmlFor="tipo" className="block text-xs font-semibold text-zinc-300">
                                                Tipo de Comprobante
                                            </label>
                                            <div className="relative">
                                                <select
                                                    id="tipo"
                                                    value={value || ''}
                                                    onChange={onChange}
                                                    className="w-full appearance-none rounded-xl bg-zinc-900/90 border border-zinc-800 px-4 py-3 text-xs text-zinc-100 placeholder-zinc-500 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/40 focus:outline-none transition-all cursor-pointer"
                                                >
                                                    <option value="" className="bg-zinc-900 text-zinc-400">
                                                        Sin comprobante / Seleccionar...
                                                    </option>
                                                    {Object.entries(tipoComprovante).map(([key, val]) => (
                                                        <option key={key} value={val} className="bg-zinc-900 text-zinc-200">
                                                            {val}
                                                        </option>
                                                    ))}
                                                </select>
                                                <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                            </div>
                                        </div>
                                    )}
                                />

                                {/* Serie */}
                                <Controller
                                    control={form.control}
                                    name="serie"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="space-y-2">
                                            <label htmlFor="serie" className="block text-xs font-semibold text-zinc-300">
                                                Serie Comprobante
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="serie"
                                                    type="text"
                                                    placeholder="Ej: F001"
                                                    disabled={!isComprobanteSelected}
                                                    value={value || ''}
                                                    onChange={(e) => onChange(e.target.value)}
                                                    className={`w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-4 py-3 pl-10 text-xs font-mono text-zinc-200 placeholder-zinc-600 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/40 focus:outline-none transition-all ${!isComprobanteSelected ? 'opacity-40 cursor-not-allowed' : ''
                                                        }`}
                                                />
                                                <HashtagIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                            </div>
                                        </div>
                                    )}
                                />

                                {/* Número */}
                                <Controller
                                    control={form.control}
                                    name="numero"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="space-y-2">
                                            <label htmlFor="numero" className="block text-xs font-semibold text-zinc-300">
                                                Número Comprobante
                                            </label>
                                            <div className="relative">
                                                <input
                                                    id="numero"
                                                    type="text"
                                                    placeholder="Ej: 000123"
                                                    disabled={!isComprobanteSelected}
                                                    value={value || ''}
                                                    onChange={(e) => onChange(e.target.value)}
                                                    className={`w-full rounded-xl bg-zinc-900/90 border border-zinc-800 px-4 py-3 pl-10 text-xs font-mono text-zinc-200 placeholder-zinc-600 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/40 focus:outline-none transition-all ${!isComprobanteSelected ? 'opacity-40 cursor-not-allowed' : ''
                                                        }`}
                                                />
                                                <HashtagIcon className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                                            </div>
                                        </div>
                                    )}
                                />
                            </div>

                            {/* Fecha de Boleta / Comprobante */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                                <Controller
                                    control={form.control}
                                    name="fechaBoleta"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="space-y-2">
                                            <DatePicker
                                                isDisabled={!isComprobanteSelected}
                                                value={value ?? null}
                                                onChange={onChange}
                                                variant="bordered"
                                                label="Fecha del Comprobante"
                                                labelPlacement="outside"
                                                classNames={{
                                                    base: "w-full",
                                                    inputWrapper: "bg-zinc-900/90 border-zinc-800 hover:border-zinc-700 h-[46px] rounded-xl text-zinc-200 text-xs",
                                                    label: "!text-xs !font-semibold !text-zinc-300",
                                                }}
                                            />
                                        </div>
                                    )}
                                />
                            </div>
                        </div>

                        {/* Section 3: Descripción Detallada */}
                        <div className="space-y-4 pt-4 border-t border-zinc-800/80">
                            <Controller
                                control={form.control}
                                name="descripcion"
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-2">
                                        <Textarea
                                            label="Descripción / Justificación del Gasto"
                                            labelPlacement="outside"
                                            placeholder="Detalle los conceptos del gasto registrado..."
                                            variant="bordered"
                                            isRequired
                                            minRows={3}
                                            classNames={{
                                                label: "!text-xs !font-semibold !text-zinc-300",
                                                inputWrapper: "bg-zinc-900/90 border-zinc-800 hover:border-lime-500/40 focus-within:!border-lime-500/80 rounded-xl",
                                                input: "text-zinc-200 text-xs leading-relaxed placeholder:text-zinc-600",
                                                clearButton: "text-rose-400",
                                            }}
                                            value={value || ''}
                                            onValueChange={onChange}
                                        />
                                        {form.formState.errors.descripcion && (
                                            <p className="text-xs text-rose-400 mt-1 flex items-center gap-1">
                                                <ExclamationCircleIcon className="w-3.5 h-3.5" />
                                                {form.formState.errors.descripcion.message}
                                            </p>
                                        )}
                                    </div>
                                )}
                            />
                        </div>

                        {/* Section 4: Action Footer Buttons */}
                        <div className="pt-6 border-t border-zinc-800/80 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => router.push('/dashboard/egresos')}
                                className="px-5 py-2.5 rounded-full bg-zinc-900/80 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800/90 transition-all text-xs font-semibold cursor-pointer"
                            >
                                Cancelar
                            </button>

                            {/* Nested CTA & Island Button Architecture */}
                            <button
                                type="submit"
                                disabled={status === 'executing'}
                                className="group relative inline-flex items-center justify-center gap-3 px-6 py-3 rounded-full bg-linear-to-r from-lime-400 to-teal-500 text-zinc-950 font-bold text-xs shadow-lg shadow-lime-500/20 hover:shadow-lime-500/30 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span>Crear Egreso</span>
                                <span className="w-6 h-6 rounded-full bg-zinc-950/20 flex items-center justify-center group-hover:translate-x-0.5 transition-transform">
                                    <PlusIcon className="w-3.5 h-3.5 stroke-3 text-zinc-950" />
                                </span>
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default NewEgresoForm;
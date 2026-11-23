'use client';

import React, { useState } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { m, AnimatePresence } from 'framer-motion';
import { addToast, cn } from '@heroui/react';
import { getRucBusiness } from '@/server/actions/get-info-reservante';
import {
    ArrowPathIcon,
    BuildingOffice2Icon,
    DocumentTextIcon,
    MagnifyingGlassIcon,
} from '@heroicons/react/24/outline';

export default function RucForm() {
    const {
        control,
        watch,
        setValue,
        formState: { errors },
    } = useFormContext();
    const [searching, setSearching] = useState(false);

    const incluyeRuc = watch('incluyeRuc') ?? false;
    const rucValue = watch('ruc') ?? '';

    const handleSearchRuc = async () => {
        if (!rucValue || rucValue.trim().length !== 11) {
            addToast({
                title: 'Atención',
                description: 'El RUC debe tener 11 dígitos numéricos',
                color: 'warning',
            });
            return;
        }

        setSearching(true);
        try {
            const response = await getRucBusiness(rucValue.trim());
            if (response && response.ok && response.data) {
                setValue('razonSocial', response.data.name || '', { shouldValidate: true });
                setValue('direccionFiscal', response.data.address || '', { shouldValidate: true });
                addToast({
                    title: 'Éxito',
                    description: 'Datos de la empresa obtenidos correctamente de SUNAT',
                    color: 'success',
                });
            } else {
                addToast({
                    title: 'Error',
                    description: response?.msg || 'No se pudo encontrar el RUC ingresado',
                    color: 'danger',
                });
            }
        } catch {
            addToast({
                title: 'Error',
                description: 'Ocurrió un error al consultar SUNAT',
                color: 'danger',
            });
        } finally {
            setSearching(false);
        }
    };

    const inputClass =
        'h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-colors';

    return (
        <div
            data-ui="checkin-ruc-form"
            className="w-full max-w-4xl mx-auto rounded-lg border border-zinc-200 bg-white text-zinc-950 text-left overflow-hidden"
        >
            {/* Header */}
            <header className="border-b border-zinc-200 bg-zinc-50/70 px-5 py-4 sm:px-6">
                <div className="flex flex-col gap-1">
                    <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
                        Facturación con RUC
                    </h2>
                    <p className="text-sm text-zinc-600 leading-relaxed">
                        Indique si requiere emitir un comprobante con RUC de empresa o continuar con emisión a persona natural.
                    </p>
                </div>
            </header>

            <div className="p-5 sm:p-6 space-y-6">
                {/* Selection Cards */}
                <Controller
                    name="incluyeRuc"
                    control={control}
                    render={({ field: { value, onChange } }) => (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Option 1: No */}
                            <button
                                type="button"
                                aria-pressed={!value}
                                onClick={() => onChange(false)}
                                className={cn(
                                    'flex flex-col justify-between rounded-md border p-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900',
                                    !value
                                        ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900'
                                        : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/50'
                                )}
                            >
                                <div className="flex items-start justify-between gap-3 w-full">
                                    <div className="flex items-start gap-2.5">
                                        <DocumentTextIcon
                                            className="size-5 text-zinc-600 shrink-0 mt-0.5"
                                            aria-hidden="true"
                                        />
                                        <div>
                                            <span className="block text-sm font-semibold text-zinc-950">
                                                Sin RUC (persona natural)
                                            </span>
                                            <span className="block text-xs text-zinc-600 mt-0.5">
                                                Ticket de venta o boleta simple
                                            </span>
                                        </div>
                                    </div>
                                    <span
                                        className={cn(
                                            'size-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5',
                                            !value ? 'border-zinc-900 bg-zinc-900' : 'border-zinc-300 bg-white'
                                        )}
                                        aria-hidden="true"
                                    >
                                        {!value && <span className="size-1.5 rounded-full bg-white" />}
                                    </span>
                                </div>
                                <p className="mt-3 text-xs text-zinc-600 leading-relaxed">
                                    No se requerirán datos fiscales adicionales. Podrá elegir el comprobante en el paso final.
                                </p>
                            </button>

                            {/* Option 2: Sí */}
                            <button
                                type="button"
                                aria-pressed={Boolean(value)}
                                onClick={() => onChange(true)}
                                className={cn(
                                    'flex flex-col justify-between rounded-md border p-4 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900',
                                    value
                                        ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900'
                                        : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/50'
                                )}
                            >
                                <div className="flex items-start justify-between gap-3 w-full">
                                    <div className="flex items-start gap-2.5">
                                        <BuildingOffice2Icon
                                            className="size-5 text-zinc-600 shrink-0 mt-0.5"
                                            aria-hidden="true"
                                        />
                                        <div>
                                            <span className="block text-sm font-semibold text-zinc-950">
                                                Sí, agregar RUC
                                            </span>
                                            <span className="block text-xs text-zinc-600 mt-0.5">
                                                Factura con datos fiscales SUNAT
                                            </span>
                                        </div>
                                    </div>
                                    <span
                                        className={cn(
                                            'size-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5',
                                            value ? 'border-zinc-900 bg-zinc-900' : 'border-zinc-300 bg-white'
                                        )}
                                        aria-hidden="true"
                                    >
                                        {value && <span className="size-1.5 rounded-full bg-white" />}
                                    </span>
                                </div>
                                <p className="mt-3 text-xs text-zinc-600 leading-relaxed">
                                    Complete el RUC de 11 dígitos y la razón social de la empresa para facturación electrónica.
                                </p>
                            </button>
                        </div>
                    )}
                />

                {/* Form Section when 'Sí' */}
                <AnimatePresence mode="wait">
                    {incluyeRuc && (
                        <m.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            className="overflow-hidden"
                        >
                            <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-5 space-y-4">
                                <div className="flex items-center gap-2 pb-3 border-b border-zinc-200">
                                    <BuildingOffice2Icon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                    <h3 className="text-sm font-semibold text-zinc-950">
                                        Datos fiscales de la empresa
                                    </h3>
                                </div>

                                {/* RUC Field with Joined SUNAT Search */}
                                <div>
                                    <label htmlFor="ruc-input" className="block text-sm font-medium text-zinc-800 mb-2">
                                        Número de RUC (11 dígitos) <span className="text-rose-700">*</span>
                                    </label>
                                    <div className="flex items-stretch">
                                        <Controller
                                            name="ruc"
                                            control={control}
                                            render={({ field }) => (
                                                <input
                                                    {...field}
                                                    id="ruc-input"
                                                    type="text"
                                                    inputMode="numeric"
                                                    maxLength={11}
                                                    placeholder="20XXXXXXXXX"
                                                    className="h-10 flex-1 min-w-0 rounded-l-md border border-r-0 border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:z-10 focus:outline-none transition-colors tabular-nums"
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleSearchRuc();
                                                        }
                                                    }}
                                                />
                                            )}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleSearchRuc}
                                            disabled={searching}
                                            className="h-10 inline-flex items-center justify-center gap-1.5 rounded-r-md border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 px-4 text-xs font-medium text-zinc-900 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
                                        >
                                            {searching ? (
                                                <ArrowPathIcon className="size-4 animate-spin text-zinc-700" aria-hidden="true" />
                                            ) : (
                                                <MagnifyingGlassIcon className="size-4 text-zinc-600" aria-hidden="true" />
                                            )}
                                            <span>{searching ? 'Consultando...' : 'Consultar SUNAT'}</span>
                                        </button>
                                    </div>
                                    {errors.ruc?.message && (
                                        <p className="text-xs text-rose-700 mt-1.5">{String(errors.ruc.message)}</p>
                                    )}
                                </div>

                                {/* Razón Social */}
                                <div>
                                    <label
                                        htmlFor="razon-social-input"
                                        className="block text-sm font-medium text-zinc-800 mb-2"
                                    >
                                        Razón social <span className="text-rose-700">*</span>
                                    </label>
                                    <Controller
                                        name="razonSocial"
                                        control={control}
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                id="razon-social-input"
                                                type="text"
                                                placeholder="Nombre o razón social de la empresa"
                                                className={inputClass}
                                            />
                                        )}
                                    />
                                    {errors.razonSocial?.message && (
                                        <p className="text-xs text-rose-700 mt-1.5">
                                            {String(errors.razonSocial.message)}
                                        </p>
                                    )}
                                </div>

                                {/* Dirección Fiscal */}
                                <div>
                                    <label
                                        htmlFor="direccion-fiscal-input"
                                        className="block text-sm font-medium text-zinc-800 mb-2"
                                    >
                                        Dirección fiscal <span className="text-zinc-500 font-normal">(opcional)</span>
                                    </label>
                                    <Controller
                                        name="direccionFiscal"
                                        control={control}
                                        render={({ field }) => (
                                            <input
                                                {...field}
                                                id="direccion-fiscal-input"
                                                type="text"
                                                placeholder="Ej: Av. Tullumayo N° 872, Cusco"
                                                className={inputClass}
                                            />
                                        )}
                                    />
                                </div>
                            </div>
                        </m.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}

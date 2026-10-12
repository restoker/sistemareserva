'use client';

import React, { useState } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Icon } from '@iconify/react';
import { m, AnimatePresence } from 'framer-motion';
import { addToast } from '@heroui/react';
import { getRucBusiness } from '@/server/actions/get-info-reservante';

export default function RucForm() {
    const { control, watch, setValue, formState: { errors } } = useFormContext();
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
        } catch (error) {
            addToast({
                title: 'Error',
                description: 'Ocurrió un error al consultar SUNAT',
                color: 'danger',
            });
        } finally {
            setSearching(false);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6 text-left py-2">
            {/* Header Badge & Title */}
            <div className="flex flex-col items-center text-center space-y-2">
                <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary dark:border-primary/30 dark:bg-primary/20">
                    <Icon icon="solar:bill-list-bold-duotone" className="w-4 h-4" />
                    <span>FACTURACIÓN ELECTRÓNICA</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    ¿Desea solicitar Factura con RUC?
                </h2>
                <p className="text-sm text-slate-600 dark:text-zinc-400 max-w-md">
                    Seleccione si requiere comprobante fiscal con RUC para este hospedaje o si prefiere continuar con Boleta de venta simple.
                </p>
            </div>

            {/* Radio Selection Cards */}
            <Controller
                name="incluyeRuc"
                control={control}
                render={({ field: { value, onChange } }) => (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                        {/* Option 1: No (Boleta Simple) */}
                        <div
                            onClick={() => {
                                onChange(false);
                            }}
                            className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border p-5 transition-all duration-300 ${
                                !value
                                    ? 'border-primary bg-primary/5 shadow-md shadow-primary/10 dark:border-primary dark:bg-primary/10'
                                    : 'border-slate-200/80 bg-white/70 hover:border-slate-300 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:hover:border-zinc-700'
                            }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                                        !value
                                            ? 'bg-primary text-white dark:bg-primary dark:text-slate-950'
                                            : 'bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400'
                                    }`}>
                                        <Icon icon="solar:document-text-bold-duotone" className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 dark:text-white text-base">
                                            No, Boleta Simple
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                                            Emisión a persona natural
                                        </p>
                                    </div>
                                </div>
                                <div className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                                    !value
                                        ? 'border-primary bg-primary text-white'
                                        : 'border-slate-300 dark:border-zinc-700'
                                }`}>
                                    {!value && <div className="h-2 w-2 rounded-full bg-white dark:bg-slate-950" />}
                                </div>
                            </div>
                            <p className="mt-3 text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                                No se requerirán datos adicionales de empresa. Se habilitará el paso final de pago inmediatamente.
                            </p>
                        </div>

                        {/* Option 2: Sí (Factura RUC) */}
                        <div
                            onClick={() => {
                                onChange(true);
                            }}
                            className={`group relative flex cursor-pointer flex-col justify-between rounded-2xl border p-5 transition-all duration-300 ${
                                value
                                    ? 'border-primary bg-primary/5 shadow-md shadow-primary/10 dark:border-primary dark:bg-primary/10'
                                    : 'border-slate-200/80 bg-white/70 hover:border-slate-300 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:hover:border-zinc-700'
                            }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${
                                        value
                                            ? 'bg-primary text-white dark:bg-primary dark:text-slate-950'
                                            : 'bg-slate-100 text-slate-500 dark:bg-zinc-800 dark:text-zinc-400'
                                    }`}>
                                        <Icon icon="solar:buildings-2-bold-duotone" className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-slate-900 dark:text-white text-base">
                                            Sí, agregar RUC
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-zinc-400 mt-0.5">
                                            Factura con datos fiscales
                                        </p>
                                    </div>
                                </div>
                                <div className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all ${
                                    value
                                        ? 'border-primary bg-primary text-white'
                                        : 'border-slate-300 dark:border-zinc-700'
                                }`}>
                                    {value && <div className="h-2 w-2 rounded-full bg-white dark:bg-slate-950" />}
                                </div>
                            </div>
                            <p className="mt-3 text-xs text-slate-500 dark:text-zinc-400 leading-relaxed">
                                Complete el RUC y razón social de la empresa para la generación del comprobante fiscal SUNAT.
                            </p>
                        </div>
                    </div>
                )}
            />

            {/* Form Section (Animated on 'Sí') */}
            <AnimatePresence mode="wait">
                {incluyeRuc && (
                    <m.div
                        initial={{ opacity: 0, height: 0, y: -10 }}
                        animate={{ opacity: 1, height: 'auto', y: 0 }}
                        exit={{ opacity: 0, height: 0, y: -10 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <div className="mt-4 rounded-3xl border border-slate-200/80 bg-white/80 p-6 shadow-lg backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-950/80 space-y-5">
                            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-zinc-800">
                                <Icon icon="solar:verified-check-bold" className="w-5 h-5 text-primary" />
                                <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                                    Datos de la Empresa / RUC
                                </h4>
                            </div>

                            {/* RUC Field with Search */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                                    Número de RUC <span className="text-rose-500">*</span>
                                </label>
                                <div className="flex gap-2">
                                    <Controller
                                        name="ruc"
                                        control={control}
                                        render={({ field }) => (
                                            <div className="relative flex-1">
                                                <input
                                                    {...field}
                                                    type="text"
                                                    maxLength={11}
                                                    placeholder="Ingrese 11 dígitos del RUC"
                                                    className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500"
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleSearchRuc();
                                                        }
                                                    }}
                                                />
                                            </div>
                                        )}
                                    />
                                    <button
                                        type="button"
                                        onClick={handleSearchRuc}
                                        disabled={searching}
                                        className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-90 disabled:opacity-50 dark:text-slate-950 transition-all cursor-pointer"
                                    >
                                        {searching ? (
                                            <Icon icon="solar:spinner-bold" className="w-4 h-4 animate-spin" />
                                        ) : (
                                            <Icon icon="solar:magnifer-linear" className="w-4 h-4" />
                                        )}
                                        <span>{searching ? 'Buscando...' : 'Buscar SUNAT'}</span>
                                    </button>
                                </div>
                                {errors.ruc?.message && (
                                    <p className="text-xs text-rose-500 mt-1">{String(errors.ruc.message)}</p>
                                )}
                            </div>

                            {/* Razón Social */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                                    Razón Social <span className="text-rose-500">*</span>
                                </label>
                                <Controller
                                    name="razonSocial"
                                    control={control}
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            type="text"
                                            placeholder="Nombre o Razón Social de la empresa"
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500"
                                        />
                                    )}
                                />
                                {errors.razonSocial?.message && (
                                    <p className="text-xs text-rose-500 mt-1">{String(errors.razonSocial.message)}</p>
                                )}
                            </div>

                            {/* Dirección Fiscal */}
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-zinc-300 mb-1.5">
                                    Dirección Fiscal <span className="text-slate-400 font-normal">(Opcional)</span>
                                </label>
                                <Controller
                                    name="direccionFiscal"
                                    control={control}
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            type="text"
                                            placeholder="Ej: Av. Tullumayo N° 872, Cusco"
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white dark:placeholder:text-zinc-500"
                                        />
                                    )}
                                />
                            </div>
                        </div>
                    </m.div>
                )}
            </AnimatePresence>
        </div>
    );
}
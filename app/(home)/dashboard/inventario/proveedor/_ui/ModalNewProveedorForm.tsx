'use client';

import z from 'zod';
import {
    Dialog,
    DialogBackdrop,
    DialogPanel,
    DialogTitle,
} from '@headlessui/react';
import { XMarkIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { addToast, cn } from '@heroui/react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { nuevoProveedorSchema } from '@/types/crear-provedor-schema';
import { TipoDocumento } from '@/interfaces';
import { agregarProveedorAction } from '@/server/actions/inventario/agregar-proveedor-action';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getProveedorAction } from '@/server/actions/inventario/get-proveedor-action';

interface IProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    tipoDocumentos: TipoDocumento[];
    theme?: 'dark' | 'light';
}

const EMPTY_VALUES: z.infer<typeof nuevoProveedorSchema> = {
    id: '',
    nombre: '',
    direccion: '',
    numeroDocumento: '',
    telefono: '',
    email: '',
    tipoDocumentoId: '',
    razonSocial: '',
};

const ModalNewProveedorForm = ({ isOpen, onOpenChange, tipoDocumentos }: IProps) => {
    const [loadingEdit, setLoadingEdit] = useState(false);

    const params = useSearchParams();
    const editMode = params.get('id');
    const router = useRouter();

    const form = useForm<z.infer<typeof nuevoProveedorSchema>>({
        mode: 'onBlur',
        resolver: zodResolver(nuevoProveedorSchema),
        defaultValues: EMPTY_VALUES,
    });

    const { execute, status } = useAction(agregarProveedorAction, {
        onSuccess: () => {
            addToast({
                title: editMode ? 'Proveedor actualizado' : 'Proveedor registrado',
                description: editMode
                    ? 'Los datos del proveedor fueron modificados correctamente.'
                    : 'El nuevo proveedor se agregó al catálogo de compras.',
                color: 'success',
            });
            form.reset(EMPTY_VALUES);
            onOpenChange(false);
            if (editMode) {
                router.replace('/dashboard/inventario/proveedor');
            }
            router.refresh();
        },
        onError: () => {
            addToast({
                title: 'Error de registro',
                description: 'No se pudo procesar el proveedor. Revisa los datos ingresados.',
                color: 'danger',
            });
        },
    });

    useEffect(() => {
        let isCancelled = false;
        if (editMode && isOpen) {
            Promise.resolve()
                .then(() => {
                    if (!isCancelled) setLoadingEdit(true);
                    return getProveedorAction(editMode);
                })
                .then(({ ok, data: proveedor, msg }) => {
                    if (isCancelled) return;
                    setLoadingEdit(false);
                    if (!ok) {
                        addToast({
                            title: 'Error',
                            description: msg,
                            color: 'danger',
                        });
                        router.push('/dashboard/inventario/proveedor');
                        return;
                    }
                    if (proveedor) {
                        form.reset({
                            nombre: proveedor.nombre,
                            direccion: proveedor.direccion ?? '',
                            numeroDocumento: proveedor.numeroDocumento ?? '',
                            tipoDocumentoId: proveedor.tipoDocumentoId ?? '',
                            telefono: proveedor.telefono ?? '',
                            email: proveedor.email ?? '',
                            razonSocial: proveedor.razonSocial ?? '',
                            id: editMode,
                        });
                    }
                });
        } else if (!editMode && isOpen) {
            form.reset(EMPTY_VALUES);
        }

        return () => {
            isCancelled = true;
        };
    }, [editMode, isOpen, form, router]);

    const isSubmitting = status === 'executing';
    const isBusy = isSubmitting || loadingEdit;

    const handleClose = () => {
        if (isSubmitting) return;
        form.reset(EMPTY_VALUES);
        onOpenChange(false);
        if (editMode) {
            router.replace('/dashboard/inventario/proveedor');
        }
    };

    const onSubmit = (data: z.infer<typeof nuevoProveedorSchema>) => {
        execute(data);
    };

    const inputClass = (hasError?: boolean) =>
        cn(
            'h-10 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors',
            hasError
                ? 'border-rose-500 focus:border-rose-600 focus:ring-rose-600'
                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
        );

    return (
        <Dialog open={isOpen} onClose={handleClose} className="relative z-50">
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-zinc-950/40 transition-opacity duration-200 ease-out data-closed:opacity-0"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                <DialogPanel
                    transition
                    className="light-form relative w-full max-w-2xl transform overflow-hidden rounded-lg border border-zinc-200 bg-white text-zinc-950 shadow-lg transition-[opacity,transform] duration-200 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                >
                    <div className="px-5 py-4 sm:px-6 border-b border-zinc-200 flex items-start justify-between gap-4">
                        <div className="min-w-0">
                            <DialogTitle as="h2" className="text-base font-semibold text-zinc-950">
                                {editMode ? 'Editar proveedor' : 'Registrar nuevo proveedor'}
                            </DialogTitle>
                            <p className="text-xs text-zinc-600 mt-0.5">
                                Completa la información comercial y tributaria para el catálogo de compras.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={isSubmitting}
                            aria-label="Cerrar diálogo"
                            className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer shrink-0"
                        >
                            <XMarkIcon className="size-4" aria-hidden="true" />
                        </button>
                    </div>

                    <form onSubmit={form.handleSubmit(onSubmit)}>
                        <div className="p-5 sm:p-6 space-y-4">
                            {loadingEdit ? (
                                <div className="py-10 flex flex-col items-center justify-center gap-2.5 text-xs text-zinc-600">
                                    <span
                                        aria-hidden="true"
                                        className="size-6 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin"
                                    />
                                    <span>Cargando ficha del proveedor...</span>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Nombre Comercial */}
                                    <div className="sm:col-span-2">
                                        <label
                                            htmlFor="prov-nombre"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Nombre comercial / proveedor
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="nombre"
                                            render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                                <>
                                                    <input
                                                        ref={ref}
                                                        id="prov-nombre"
                                                        name="nombre"
                                                        type="text"
                                                        value={value}
                                                        onChange={onChange}
                                                        onBlur={onBlur}
                                                        placeholder="Ej. Distribuidora Central S.A.C."
                                                        aria-invalid={Boolean(error)}
                                                        className={inputClass(Boolean(error))}
                                                    />
                                                    {error && (
                                                        <p className="mt-1.5 text-xs text-rose-700">
                                                            {error.message}
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        />
                                    </div>

                                    {/* Tipo de Documento */}
                                    <div>
                                        <label
                                            htmlFor="prov-tipo-doc"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Tipo de documento
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="tipoDocumentoId"
                                            render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                                <>
                                                    <div className="relative">
                                                        <select
                                                            ref={ref}
                                                            id="prov-tipo-doc"
                                                            name="tipoDocumentoId"
                                                            value={value}
                                                            onChange={onChange}
                                                            onBlur={onBlur}
                                                            aria-invalid={Boolean(error)}
                                                            className={cn(
                                                                inputClass(Boolean(error)),
                                                                'appearance-none pr-9 cursor-pointer'
                                                            )}
                                                        >
                                                            <option value="" disabled>
                                                                Seleccione tipo
                                                            </option>
                                                            {(tipoDocumentos || []).map((doc) => (
                                                                <option key={doc.id} value={doc.id}>
                                                                    {doc.nombre}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <ChevronDownIcon
                                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                                                            aria-hidden="true"
                                                        />
                                                    </div>
                                                    {error && (
                                                        <p className="mt-1.5 text-xs text-rose-700">
                                                            {error.message}
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        />
                                    </div>

                                    {/* Número de Documento */}
                                    <div>
                                        <label
                                            htmlFor="prov-num-doc"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Número de documento / RUC
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="numeroDocumento"
                                            render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
                                                <>
                                                    <input
                                                        ref={ref}
                                                        id="prov-num-doc"
                                                        name="numeroDocumento"
                                                        type="text"
                                                        value={value}
                                                        onChange={onChange}
                                                        onBlur={onBlur}
                                                        placeholder="Ej. 20601234567"
                                                        aria-invalid={Boolean(error)}
                                                        className={cn(inputClass(Boolean(error)), 'tabular-nums')}
                                                    />
                                                    {error && (
                                                        <p className="mt-1.5 text-xs text-rose-700">
                                                            {error.message}
                                                        </p>
                                                    )}
                                                </>
                                            )}
                                        />
                                    </div>

                                    {/* Razón Social */}
                                    <div className="sm:col-span-2">
                                        <label
                                            htmlFor="prov-razon"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Razón social (opcional)
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="razonSocial"
                                            render={({ field: { value, onChange, onBlur, ref } }) => (
                                                <input
                                                    ref={ref}
                                                    id="prov-razon"
                                                    name="razonSocial"
                                                    type="text"
                                                    value={value ?? ''}
                                                    onChange={onChange}
                                                    onBlur={onBlur}
                                                    placeholder="Ej. Distribuidora Central de Alimentos y Bebidas S.A.C."
                                                    className={inputClass()}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Teléfono */}
                                    <div>
                                        <label
                                            htmlFor="prov-tel"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Teléfono de contacto
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="telefono"
                                            render={({ field: { value, onChange, onBlur, ref } }) => (
                                                <input
                                                    ref={ref}
                                                    id="prov-tel"
                                                    name="telefono"
                                                    type="text"
                                                    value={value ?? ''}
                                                    onChange={onChange}
                                                    onBlur={onBlur}
                                                    placeholder="Ej. +51 987 654 321"
                                                    className={cn(inputClass(), 'tabular-nums')}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Email */}
                                    <div>
                                        <label
                                            htmlFor="prov-email"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Correo electrónico
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="email"
                                            render={({ field: { value, onChange, onBlur, ref } }) => (
                                                <input
                                                    ref={ref}
                                                    id="prov-email"
                                                    name="email"
                                                    type="email"
                                                    value={value ?? ''}
                                                    onChange={onChange}
                                                    onBlur={onBlur}
                                                    placeholder="ventas@proveedor.com"
                                                    className={inputClass()}
                                                />
                                            )}
                                        />
                                    </div>

                                    {/* Dirección */}
                                    <div className="sm:col-span-2">
                                        <label
                                            htmlFor="prov-dir"
                                            className="block text-sm font-medium text-zinc-800 mb-1.5"
                                        >
                                            Dirección fiscal / almacén
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="direccion"
                                            render={({ field: { value, onChange, onBlur, ref } }) => (
                                                <input
                                                    ref={ref}
                                                    id="prov-dir"
                                                    name="direccion"
                                                    type="text"
                                                    value={value ?? ''}
                                                    onChange={onChange}
                                                    onBlur={onBlur}
                                                    placeholder="Ej. Av. Industrial 450, Lima"
                                                    className={inputClass()}
                                                />
                                            )}
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="px-5 py-4 sm:px-6 border-t border-zinc-200 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 bg-white">
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={isSubmitting}
                                className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3.5 text-sm font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                disabled={isBusy}
                                className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-zinc-900 hover:bg-zinc-800 disabled:opacity-60 px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:cursor-not-allowed"
                            >
                                {isSubmitting && (
                                    <span
                                        aria-hidden="true"
                                        className="size-3.5 rounded-full border-2 border-zinc-400 border-t-white animate-spin"
                                    />
                                )}
                                <span>
                                    {isSubmitting
                                        ? 'Guardando...'
                                        : editMode
                                          ? 'Actualizar proveedor'
                                          : 'Guardar proveedor'}
                                </span>
                            </button>
                        </div>
                    </form>
                </DialogPanel>
            </div>
        </Dialog>
    );
};

export default ModalNewProveedorForm;

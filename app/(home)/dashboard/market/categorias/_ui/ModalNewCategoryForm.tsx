'use client';

import { useEffect, useState, useCallback } from 'react';
import z from 'zod';
import { agregarCategoriaSchema } from '@/types/agregar-categoria-schema';
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Input,
    addToast,
    Switch,
} from '@heroui/react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { agregarCategoriaProductAction } from '@/server/actions/productos/agregar-categoria-action';
import { getCategoriaAction } from '@/server/actions/productos/get-categoria-action';
import { useRouter, useSearchParams } from 'next/navigation';

interface ModalNewCategoryFormProps {
    isOpen: boolean;
    onOpenChange: (isOpen: boolean) => void;
    onClose: () => void;
}

const ModalNewCategoryForm = ({ isOpen, onOpenChange, onClose }: ModalNewCategoryFormProps) => {
    const [loading, setLoading] = useState(false);
    const searchParams = useSearchParams();
    const editMode = searchParams.get('id');
    const router = useRouter();

    const form = useForm<z.infer<typeof agregarCategoriaSchema>>({
        mode: 'all',
        resolver: zodResolver(agregarCategoriaSchema),
        defaultValues: {
            nombre: '',
            id: '',
            activo: true,
        },
    });

    const resetFormState = useCallback(() => {
        form.reset({
            nombre: '',
            id: '',
            activo: true,
        });
    }, [form]);

    const { execute, status } = useAction(agregarCategoriaProductAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: editMode ? 'Categoría actualizada' : 'Categoría creada',
                        description: data.msg,
                        color: 'success',
                    });
                    resetFormState();
                    onClose();
                    router.refresh();
                    if (editMode) {
                        router.push('/dashboard/market/categorias');
                    }
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error del servidor',
                description: 'No se pudo procesar la categoría. Intente nuevamente.',
                color: 'danger',
            });
        },
    });

    useEffect(() => {
        if (!isOpen) return;

        if (!editMode) {
            resetFormState();
            return;
        }

        let isMounted = true;
        const loadCategory = async () => {
            setLoading(true);
            const { ok, data: categoria, msg } = await getCategoriaAction(editMode);
            if (!isMounted) return;
            setLoading(false);

            if (!ok) {
                addToast({
                    title: 'Error',
                    description: msg || 'No se pudo cargar la información de la categoría',
                    timeout: 2500,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                    color: 'danger',
                });
                router.push('/dashboard/market/categorias');
                return;
            }

            if (categoria) {
                form.setValue('nombre', categoria.nombre);
                form.setValue('activo', categoria.activo ?? true);
                form.setValue('id', editMode);
            }
        };

        loadCategory();
        return () => {
            isMounted = false;
        };
    }, [editMode, isOpen, form, router, resetFormState]);

    const onSubmit = (data: z.infer<typeof agregarCategoriaSchema>) => {
        execute(data);
    };

    const isSubmitting = status === 'executing' || loading;

    return (
        <Modal
            data-ui="modal"
            isDismissable={!isSubmitting}
            backdrop="opaque"
            isOpen={isOpen}
            placement="center"
            onOpenChange={onOpenChange}
            classNames={{
                backdrop: 'bg-zinc-950/40',
                base: 'bg-white border border-zinc-200 text-zinc-950 shadow-lg rounded-lg max-w-lg', // taste-skill-ignore
                header: 'border-b border-zinc-200 px-6 py-4',
                body: 'px-6 py-5 space-y-4',
                footer: 'border-t border-zinc-200 px-6 py-3.5',
                closeButton: 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-950',
            }}
        >
            <ModalContent>
                {(modalClose) => (
                    <>
                        <ModalHeader className="flex flex-col gap-0.5">
                            <h2 className="text-base sm:text-lg font-semibold text-zinc-950 tracking-tight">
                                {editMode ? 'Editar categoría' : 'Nueva categoría'}
                            </h2>
                            <p className="text-xs text-zinc-600 font-normal">
                                {editMode
                                    ? 'Actualiza el nombre y la visibilidad de esta categoría en el catálogo.'
                                    : 'Define una categoría para organizar los productos del market.'}
                            </p>
                        </ModalHeader>

                        <form onSubmit={form.handleSubmit(onSubmit)} className="light-form">
                            <ModalBody>
                                {loading ? (
                                    <div className="space-y-4 py-2" aria-busy="true">
                                        <div className="space-y-2">
                                            <div className="h-3.5 w-36 rounded bg-zinc-200" />
                                            <div className="h-10 w-full rounded-md bg-zinc-100 border border-zinc-200" />
                                        </div>
                                        <div className="h-16 w-full rounded-lg bg-zinc-100 border border-zinc-200" />
                                    </div>
                                ) : (
                                    <>
                                        {/* Nombre Field */}
                                        <div className="space-y-1.5">
                                            <label
                                                htmlFor="nombre-categoria"
                                                className="block text-xs font-medium text-zinc-700"
                                            >
                                                Nombre de la categoría{' '}
                                                <span className="text-[#c4242a]">*</span>
                                            </label>
                                            <Controller
                                                control={form.control}
                                                name="nombre"
                                                render={({ field: { onChange, value } }) => (
                                                    <Input
                                                        id="nombre-categoria"
                                                        value={value}
                                                        onChange={onChange}
                                                        autoFocus
                                                        placeholder="Ej. Bebidas, Snacks, Souvenirs, Limpieza..."
                                                        variant="bordered"
                                                        aria-describedby={
                                                            form.formState.errors.nombre
                                                                ? 'nombre-error'
                                                                : undefined
                                                        }
                                                        classNames={{
                                                            inputWrapper:
                                                                'bg-white border-zinc-300 hover:border-zinc-400 focus-within:!border-zinc-900 rounded-md shadow-none transition-colors h-10',
                                                            input: 'text-zinc-950 placeholder:text-zinc-500 text-sm',
                                                        }}
                                                        isInvalid={Boolean(
                                                            form.formState.errors.nombre
                                                        )}
                                                    />
                                                )}
                                            />
                                            {form.formState.errors.nombre && (
                                                <p
                                                    id="nombre-error"
                                                    className="text-[#c4242a] text-xs mt-1"
                                                >
                                                    {form.formState.errors.nombre.message}
                                                </p>
                                            )}
                                        </div>

                                        {/* Activo Switch */}
                                        <div className="pt-1">
                                            <Controller
                                                control={form.control}
                                                name="activo"
                                                render={({ field: { onChange, value } }) => (
                                                    <div className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-zinc-50 border border-zinc-200">
                                                        <div className="flex flex-col gap-0.5">
                                                            <span className="text-xs font-medium text-zinc-900">
                                                                Estado operativo
                                                            </span>
                                                            <span className="text-xs text-zinc-600">
                                                                {Boolean(value)
                                                                    ? 'Visible en la gestión y asignación de productos.'
                                                                    : 'Pausada; no aparecerá como opción activa para nuevos productos.'}
                                                            </span>
                                                        </div>
                                                        <Switch
                                                            isSelected={Boolean(value)}
                                                            onValueChange={onChange}
                                                            color="success"
                                                            size="sm"
                                                            aria-label="Estado activo de la categoría"
                                                        />
                                                    </div>
                                                )}
                                            />
                                        </div>
                                    </>
                                )}
                            </ModalBody>

                            <ModalFooter className="gap-2">
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() => {
                                        if (editMode) {
                                            resetFormState();
                                            router.push('/dashboard/market/categorias');
                                        }
                                        modalClose();
                                    }}
                                    className="h-9 px-3.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white" />
                                            <span>Guardando...</span>
                                        </>
                                    ) : (
                                        <span>
                                            {editMode ? 'Guardar cambios' : 'Crear categoría'}
                                        </span>
                                    )}
                                </button>
                            </ModalFooter>
                        </form>
                    </>
                )}
            </ModalContent>
        </Modal>
    );
};

export default ModalNewCategoryForm;

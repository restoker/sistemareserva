'use client';

import { useEffect, useState, useCallback } from "react";
import z from "zod";
import { agregarCategoriaSchema } from "@/types/agregar-categoria-schema";
import {
    TagIcon,
    ClipboardDocumentCheckIcon,
} from "@heroicons/react/24/outline";
import {
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    Button,
    Input,
    addToast,
    Switch,
} from "@heroui/react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAction } from "next-safe-action/hooks";
import { agregarCategoriaProductAction } from "@/server/actions/productos/agregar-categoria-action";
import { getCategoriaAction } from "@/server/actions/productos/get-categoria-action";
import { useRouter, useSearchParams } from "next/navigation";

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
        mode: "all",
        resolver: zodResolver(agregarCategoriaSchema),
        defaultValues: {
            nombre: "",
            id: '',
            activo: true,
        },
    });

    const resetFormState = useCallback(() => {
        form.reset({
            nombre: "",
            id: '',
            activo: true,
        });
    }, [form]);

    const { execute, status } = useAction(agregarCategoriaProductAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: editMode ? "Categoría actualizada" : "Categoría creada",
                        description: data.msg,
                        color: "success",
                    });
                    resetFormState();
                    onClose();
                    router.refresh();
                    if (editMode) {
                        router.push('/dashboard/market/categorias');
                    }
                } else {
                    addToast({
                        title: "Error",
                        description: data.msg,
                        color: "danger",
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: "Error del servidor",
                description: "No se pudo procesar la categoría. Intente nuevamente.",
                color: "danger",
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
            backdrop="blur"
            isOpen={isOpen}
            placement="center"
            onOpenChange={onOpenChange}
            classNames={{
                base: "bg-stone-900 border border-stone-800 text-stone-100 shadow-2xl rounded-2xl max-w-lg",
                header: "border-b border-stone-800/80 px-6 py-4",
                body: "px-6 py-5 space-y-4",
                footer: "border-t border-stone-800/80 px-6 py-3.5",
                closeButton: "hover:bg-stone-800 text-stone-400 hover:text-stone-100",
            }}
        >
            <ModalContent>
                {(modalClose) => (
                    <>
                        <ModalHeader className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-stone-800 border border-stone-700/60 text-stone-300">
                                <TagIcon className="w-5 h-5" />
                            </div>
                            <div className="flex flex-col">
                                <div className="flex items-center gap-2">
                                    <h2 className="text-base sm:text-lg font-bold text-stone-100 tracking-tight">
                                        {editMode ? 'Editar Categoría' : 'Nueva Categoría'}
                                    </h2>
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-800 text-stone-300 border border-stone-700">
                                        {editMode ? 'Edición' : 'Creación'}
                                    </span>
                                </div>
                                <p className="text-xs text-stone-400 font-normal">
                                    {editMode
                                        ? 'Modifica el nombre y la visibilidad de esta clasificación.'
                                        : 'Define una nueva categoría para organizar productos en el catálogo.'}
                                </p>
                            </div>
                        </ModalHeader>

                        <form onSubmit={form.handleSubmit(onSubmit)}>
                            <ModalBody>
                                {loading ? (
                                    <div className="flex items-center justify-center py-8">
                                        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-stone-300" />
                                    </div>
                                ) : (
                                    <>
                                        {/* Nombre Field */}
                                        <div className="space-y-1.5">
                                            <label htmlFor="nombre-categoria" className="text-xs font-semibold text-stone-300">
                                                Nombre de la Categoría <span className="text-rose-400">*</span>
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
                                                        endContent={
                                                            <ClipboardDocumentCheckIcon
                                                                className="text-stone-500 pointer-events-none shrink-0 w-5 h-5"
                                                            />
                                                        }
                                                        placeholder="Ej. Bebidas, Snacks, Souvenirs, Limpieza..."
                                                        variant="bordered"
                                                        aria-describedby="nombre-error"
                                                        classNames={{
                                                            inputWrapper:
                                                                "bg-stone-950/60 border-stone-800 hover:border-stone-700 focus-within:!border-stone-600 rounded-xl transition-colors",
                                                            input: "text-stone-100 placeholder:text-stone-500 text-sm font-medium",
                                                        }}
                                                        isInvalid={Boolean(form.formState.errors.nombre)}
                                                    />
                                                )}
                                            />
                                            {form.formState.errors.nombre && (
                                                <p id="nombre-error" className="text-rose-400 text-xs mt-1">
                                                    {form.formState.errors.nombre.message}
                                                </p>
                                            )}
                                        </div>

                                        {/* Activo Switch */}
                                        <div className="pt-2">
                                            <Controller
                                                control={form.control}
                                                name="activo"
                                                render={({ field: { onChange, value } }) => (
                                                    <div className="flex items-center justify-between p-3.5 rounded-xl bg-stone-950/40 border border-stone-800">
                                                        <div className="flex flex-col pr-3">
                                                            <span className="text-xs font-semibold text-stone-200">
                                                                Estado Operativo
                                                            </span>
                                                            <span className="text-[11px] text-stone-400">
                                                                {Boolean(value)
                                                                    ? 'Visible en la gestión y asignación de productos.'
                                                                    : 'Pausada, no se mostrará como opción activa para nuevos productos.'}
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

                            <ModalFooter>
                                <Button
                                    type="button"
                                    variant="flat"
                                    className="text-xs font-medium text-stone-400 hover:text-stone-200 bg-stone-800/60 hover:bg-stone-800 rounded-xl"
                                    onPress={() => {
                                        if (editMode) {
                                            resetFormState();
                                            router.push('/dashboard/market/categorias');
                                        }
                                        modalClose();
                                    }}
                                >
                                    Cancelar
                                </Button>
                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="inline-flex items-center justify-center gap-1.5 bg-stone-100 hover:bg-white text-stone-900 font-semibold text-xs px-4 py-2.5 rounded-xl cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-stone-900" />
                                            <span>Guardando...</span>
                                        </>
                                    ) : (
                                        <span>{editMode ? 'Guardar cambios' : 'Crear categoría'}</span>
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

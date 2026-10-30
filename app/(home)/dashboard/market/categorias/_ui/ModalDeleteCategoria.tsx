"use client";

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { useAction } from 'next-safe-action/hooks';
import { addToast } from '@heroui/react';
import { categoryStore } from "@/store/categoryStore";
import { useRouter } from "next/navigation";
import { eliminarCategoriaction } from "@/server/actions/productos/eliminar-categoria-action";

const ModalDeleteCategoria = () => {
    const { open, handleOpen, clearCategoryId, categoryId } = categoryStore();
    const router = useRouter();

    const { execute, status } = useAction(eliminarCategoriaction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Éxito',
                        description: data.msg || 'Categoría eliminada correctamente',
                        color: 'success',
                    });
                    handleOpen(false);
                    clearCategoryId();
                    router.refresh();
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg || 'No se pudo eliminar la categoría',
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Error al procesar la eliminación de la categoría',
                color: 'danger',
            });
        },
    });

    const handleDelete = () => {
        if (!categoryId) {
            addToast({
                title: 'Error',
                description: 'No se encontró el identificador de la categoría',
                color: 'danger',
            });
            return;
        }
        execute({ id: categoryId });
    };

    const isExecuting = status === 'executing';

    return (
        <Dialog open={open} onClose={() => !isExecuting && handleOpen(false)} className="relative z-50">
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity data-closed:opacity-0 data-enter:duration-200 data-leave:duration-150"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
                    <DialogPanel
                        transition
                        className="relative transform overflow-hidden rounded-xl bg-stone-900 border border-stone-800 p-5 sm:p-6 text-left shadow-2xl transition-all data-closed:scale-95 data-closed:opacity-0 data-enter:duration-200 data-leave:duration-150 sm:my-8 sm:w-full sm:max-w-md"
                    >
                        <div className="flex items-start gap-4">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-rose-950/60 border border-rose-800/60 text-rose-400">
                                <ExclamationTriangleIcon aria-hidden="true" className="size-5" />
                            </div>
                            <div className="space-y-1.5 flex-1">
                                <DialogTitle as="h3" className="text-base font-bold text-stone-100 tracking-tight">
                                    Eliminar categoría
                                </DialogTitle>
                                <p className="text-xs text-stone-400 leading-relaxed">
                                    ¿Estás seguro de que deseas eliminar esta categoría? Esta acción retirará la clasificación y afectará a los productos vinculados en el catálogo.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                            <button
                                type="button"
                                disabled={isExecuting}
                                onClick={() => {
                                    handleOpen(false);
                                    clearCategoryId();
                                }}
                                className="h-9 px-3.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                disabled={isExecuting}
                                onClick={handleDelete}
                                className="h-9 px-3.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
                            >
                                {isExecuting ? (
                                    <>
                                        <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white" />
                                        <span>Eliminando...</span>
                                    </>
                                ) : (
                                    <span>Confirmar eliminación</span>
                                )}
                            </button>
                        </div>
                    </DialogPanel>
                </div>
            </div>
        </Dialog>
    );
};

export default ModalDeleteCategoria;

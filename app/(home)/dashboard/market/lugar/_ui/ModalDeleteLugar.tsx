"use client";

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from "@headlessui/react";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { useAction } from 'next-safe-action/hooks';
import { addToast } from '@heroui/react';
import { useRouter } from "next/navigation";
import { lugarStore } from "@/store/lugarStore";
import { deleteLugarAction } from "@/server/actions/lugarventa/delete-lugar-action";

const ModalDeleteLugar = () => {
    const { open, handleOpen, clearLugarId, lugarId } = lugarStore();
    const router = useRouter();

    const { execute, status } = useAction(deleteLugarAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Éxito',
                        description: data.msg || 'Punto de venta eliminado correctamente',
                        color: 'success',
                    });
                    handleOpen(false);
                    clearLugarId();
                    router.refresh();
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg || 'No se pudo eliminar el punto de venta',
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Error al procesar la eliminación del punto de venta',
                color: 'danger',
            });
        },
    });

    const handleDelete = () => {
        if (!lugarId) {
            addToast({
                title: 'Error',
                description: 'No se encontró el identificador del punto de venta',
                color: 'danger',
            });
            return;
        }
        execute({ id: lugarId });
    };

    const isExecuting = status === 'executing';

    return (
        <Dialog open={open} onClose={() => !isExecuting && handleOpen(false)} className="relative z-50">
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-zinc-950/40 transition-opacity data-closed:opacity-0 data-enter:duration-200 data-leave:duration-150"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
                    <DialogPanel
                        transition
                        className="relative transform overflow-hidden rounded-lg bg-white border border-zinc-200 p-5 sm:p-6 text-left shadow-lg transition-[opacity,transform] data-closed:scale-95 data-closed:opacity-0 data-enter:duration-200 data-leave:duration-150 sm:my-8 sm:w-full sm:max-w-md" // taste-skill-ignore
                    >
                        <div className="flex items-start gap-3.5">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-[#ffedea] border border-rose-200 text-[#c4242a]">
                                <ExclamationTriangleIcon aria-hidden="true" className="size-5" />
                            </div>
                            <div className="space-y-1.5 flex-1">
                                <DialogTitle as="h3" className="text-base font-semibold text-zinc-950 tracking-tight">
                                    Eliminar punto de venta
                                </DialogTitle>
                                <p className="text-xs text-zinc-600 leading-relaxed">
                                    ¿Estás seguro de que deseas eliminar este punto de venta? Los productos vinculados deberán ser reasignados y esta acción no se puede deshacer.
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                            <button
                                type="button"
                                disabled={isExecuting}
                                onClick={() => {
                                    handleOpen(false);
                                    clearLugarId();
                                }}
                                className="h-9 px-3.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                            >
                                Cancelar
                            </button>
                            <button
                                type="button"
                                disabled={isExecuting}
                                onClick={handleDelete}
                                className="h-9 px-3.5 rounded-md bg-[#c4242a] hover:bg-rose-700 text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 inline-flex items-center justify-center gap-1.5"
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

export default ModalDeleteLugar;

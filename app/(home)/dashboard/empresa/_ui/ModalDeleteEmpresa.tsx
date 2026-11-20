'use client';

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { empresaStore } from '@/store/empresaStore';
import { addToast } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import { deleteEmpresaAction } from '@/server/actions/empresa/delete-empresa-action';

const ModalDeleteEmpresa = () => {
    const { open, handleOpen, clearEmpresaId, empresaId } = empresaStore();
    const { execute, status } = useAction(deleteEmpresaAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Éxito',
                        description: data.msg || 'Empresa eliminada correctamente.',
                        color: 'success',
                    });
                    handleOpen(false);
                    clearEmpresaId();
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg || 'No se pudo eliminar la empresa.',
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Ocurrió un error al intentar eliminar la empresa.',
                color: 'danger',
            });
        },
    });

    const handleDelete = () => {
        if (!empresaId) {
            addToast({
                title: 'Error',
                description: 'No se encontró el identificador de la empresa.',
                color: 'danger',
            });
            return;
        }
        execute({ id: empresaId });
    };

    return (
        <>
            {status === 'executing' ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/30">
                    <div className="size-8 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
                </div>
            ) : null}

            <Dialog
                open={open}
                onClose={() => {
                    handleOpen(false);
                    clearEmpresaId();
                }}
                className="relative z-50"
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-zinc-950/40 transition-opacity duration-200 ease-out data-closed:opacity-0"
                />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-0">
                        <DialogPanel
                            transition
                            className="relative w-full max-w-md transform overflow-hidden rounded-lg border border-zinc-200 bg-white p-6 text-left shadow-lg transition-[opacity,transform] duration-200 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                        >
                            <div className="flex items-start gap-3.5">
                                <ExclamationTriangleIcon
                                    aria-hidden="true"
                                    className="size-5 text-rose-700 shrink-0 mt-0.5"
                                />
                                <div className="flex-1">
                                    <DialogTitle as="h3" className="text-base font-semibold text-zinc-950">
                                        Dar de baja empresa
                                    </DialogTitle>
                                    <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                                        Esta acción desactivará la empresa seleccionada. Los comprobantes y registros asociados permanecerán en el historial, pero no podrá emitir nuevas operaciones.
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleOpen(false);
                                        clearEmpresaId();
                                    }}
                                    className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="button"
                                    disabled={status === 'executing'}
                                    onClick={() => handleDelete()}
                                    className="inline-flex h-9 items-center justify-center rounded-md bg-rose-700 px-3.5 text-sm font-medium text-white hover:bg-rose-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 transition-colors cursor-pointer"
                                >
                                    Confirmar baja
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </>
    );
};

export default ModalDeleteEmpresa;

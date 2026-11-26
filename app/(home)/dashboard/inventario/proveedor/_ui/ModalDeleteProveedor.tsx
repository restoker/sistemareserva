'use client';

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAction } from 'next-safe-action/hooks';
import { addToast } from '@heroui/react';
import { eliminarProveedorAction } from '@/server/actions/inventario/eliminar.proveedor-action';
import { proveedorStore } from '@/store/proveedorStore';
import { useRouter } from 'next/navigation';

const ModalDeleteProveedor = () => {
    const { open, handleOpen, clearProveedorId, proveedorId } = proveedorStore();
    const router = useRouter();

    const { execute, status } = useAction(eliminarProveedorAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Proveedor eliminado',
                        description: data.msg || 'El proveedor fue eliminado correctamente.',
                        color: 'success',
                    });
                    handleOpen(false);
                    clearProveedorId();
                    router.refresh();
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg || 'No se pudo eliminar el proveedor.',
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Ocurrió un error al procesar la eliminación del proveedor.',
                color: 'danger',
            });
        },
    });

    const isDeleting = status === 'executing';

    const handleClose = () => {
        if (isDeleting) return;
        handleOpen(false);
        clearProveedorId();
    };

    const handleDelete = () => {
        if (!proveedorId) {
            addToast({
                title: 'Error',
                description: 'No se encontró el identificador del proveedor.',
                color: 'danger',
            });
            return;
        }
        execute({ id: proveedorId });
    };

    return (
        <Dialog open={open} onClose={handleClose} className="relative z-50">
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-zinc-950/40 transition-opacity duration-200 ease-out data-closed:opacity-0"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                <DialogPanel
                    transition
                    className="relative w-full max-w-md transform overflow-hidden rounded-lg border border-zinc-200 bg-white p-6 text-left shadow-lg transition-[opacity,transform] duration-200 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                >
                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={isDeleting}
                        aria-label="Cerrar diálogo"
                        className="absolute top-4 right-4 p-1 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                    >
                        <XMarkIcon aria-hidden="true" className="size-4" />
                    </button>

                    <div className="flex items-start gap-3 pr-6">
                        <ExclamationTriangleIcon
                            aria-hidden="true"
                            className="size-5 text-rose-700 shrink-0 mt-0.5"
                        />
                        <div className="flex-1">
                            <DialogTitle as="h3" className="text-base font-semibold text-zinc-950">
                                Eliminar proveedor
                            </DialogTitle>
                            <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                                ¿Deseas eliminar este proveedor del catálogo? Esta acción no se puede deshacer y puede afectar referencias en el historial de compras.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                        <button
                            type="button"
                            disabled={isDeleting}
                            onClick={handleClose}
                            className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-50"
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            disabled={isDeleting}
                            onClick={handleDelete}
                            className="inline-flex h-9 items-center justify-center rounded-md bg-rose-700 px-3.5 text-sm font-medium text-white hover:bg-rose-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 transition-colors cursor-pointer"
                        >
                            {isDeleting ? 'Eliminando...' : 'Eliminar proveedor'}
                        </button>
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    );
};

export default ModalDeleteProveedor;

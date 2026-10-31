'use client';

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { useAction } from 'next-safe-action/hooks';
import { addToast } from '@heroui/react';
import { eliminarProveedorAction } from '@/server/actions/inventario/eliminar.proveedor-action';
import { proveedorStore } from '@/store/proveedorStore';

const ModalDeleteProveedor = () => {
    const { open, handleOpen, clearProveedorId, proveedorId } = proveedorStore();

    const { execute, status } = useAction(eliminarProveedorAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Éxito',
                        description: data.msg || 'Proveedor eliminado correctamente ✅',
                        color: 'success',
                    });
                    handleOpen(false);
                    clearProveedorId();
                }

                if (!data.ok) {
                    addToast({
                        title: 'Error',
                        description: data.msg || 'Error al eliminar el proveedor ❌',
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Error al procesar la eliminación del proveedor ❌',
                color: 'danger',
            });
        },
    });

    const handleDelete = () => {
        if (!proveedorId) {
            addToast({
                title: 'Error',
                description: 'No se encontró el identificador del proveedor ❌',
                color: 'danger',
            });
            return;
        }
        execute({ id: proveedorId });
    };

    const isDeleting = status === 'executing';

    return (
        <Dialog
            open={open}
            onClose={() => {
                if (!isDeleting) {
                    handleOpen(false);
                    clearProveedorId();
                }
            }}
            className="relative z-50"
        >
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity data-closed:opacity-0 data-enter:duration-200 data-leave:duration-150"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                <DialogPanel
                    transition
                    className="relative w-full max-w-md transform overflow-hidden rounded-xl bg-stone-950 border border-stone-800 p-5 sm:p-6 text-left shadow-2xl transition-all data-closed:scale-95 data-closed:opacity-0"
                >
                    <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-rose-950/60 border border-rose-800/80 text-rose-400">
                            <ExclamationTriangleIcon aria-hidden="true" className="w-5 h-5 stroke-2" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <DialogTitle as="h3" className="text-base font-semibold text-stone-100">
                                Eliminar proveedor
                            </DialogTitle>
                            <p className="mt-2 text-xs sm:text-sm text-stone-400 leading-relaxed">
                                ¿Está seguro de que desea eliminar este proveedor del catálogo? Esta acción no se puede deshacer y puede afectar el registro histórico de compras vinculadas.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                        <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => {
                                handleOpen(false);
                                clearProveedorId();
                            }}
                            className="inline-flex justify-center items-center h-9 px-4 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                        >
                            Cancelar
                        </button>
                        <button
                            type="button"
                            disabled={isDeleting}
                            onClick={handleDelete}
                            className="inline-flex justify-center items-center h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-xs transition-colors cursor-pointer disabled:opacity-50"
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

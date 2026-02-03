'use client'

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { useAction } from 'next-safe-action/hooks'
import { addToast } from '@heroui/react'
import { eliminarProveedorAction } from '@/server/actions/inventario/eliminar.proveedor-action'
import { proveedorStore } from '@/store/proveedorStore'

const ModalDeleteProveedor = () => {
    // const [open, setOpen] = useState(true)
    const { open, handleOpen, clearProveedorId, proveedorId } = proveedorStore();

    const { execute, status } = useAction(eliminarProveedorAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Success',
                        description: data.msg + ' ✅',
                        color: 'success',
                    });
                    handleOpen(false);
                    clearProveedorId();
                }

                if (!data.ok) {
                    addToast({
                        title: 'Error',
                        description: data.msg + ' ❌',
                        color: 'danger',
                    });
                }
            }
        },
        onError: (error) => {
            addToast({
                title: 'Error',
                description: 'Error al eliminar la categoría ❌',
                color: 'danger',
            });
        },
    });

    const handleDelete = () => {
        // TODO: Implement delete logic
        if (!proveedorId) {
            addToast({
                title: 'Error',
                description: 'No se encontró el proveedor ❌',
                color: 'danger',
            });
            return;
        };
        execute({ id: proveedorId });
    };

    return (
        <>
            <>
                {status === 'executing' ? (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                    </div>
                ) : null}
                <Dialog
                    open={open}
                    onClose={() => {
                        handleOpen(false);
                        clearProveedorId();
                    }}
                    className="relative z-30">
                    <DialogBackdrop
                        transition
                        className="fixed inset-0 bg-zinc-500/5 backdrop-blur-3xl transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in dark:bg-gray-900/50"
                    />

                    <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                        <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                            <DialogPanel
                                transition
                                className="relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in sm:my-8 sm:w-full sm:max-w-lg sm:p-6 data-closed:sm:translate-y-0 data-closed:sm:scale-95 dark:bg-gray-800 dark:outline dark:-outline-offset-1 dark:outline-white/10"
                            >
                                <div className="sm:flex sm:items-start">
                                    <div className="mx-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:size-10 dark:bg-red-500/10">
                                        <ExclamationTriangleIcon aria-hidden="true" className="size-6 text-red-600 dark:text-red-400" />
                                    </div>
                                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                                        <DialogTitle as="h3" className="text-base font-semibold text-gray-900 dark:text-white">
                                            Eliminar proveedor
                                        </DialogTitle>
                                        <div className="mt-2">
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                Desea eliminar el proveedor, un proveedor eliminado, no podra ser recuperado, si desea continuar la eliminación presione "eliminar proveedor", de lo contrario presione cancelar.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            handleOpen(false);
                                            clearProveedorId();
                                        }}
                                        className="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-red-500 sm:ml-3 sm:w-auto dark:bg-red-500 dark:shadow-none dark:hover:bg-red-400"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="button"
                                        data-autofocus
                                        onClick={() => handleDelete()}
                                        className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-xs inset-ring-1 inset-ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto dark:bg-white/10 dark:text-white dark:shadow-none dark:inset-ring-white/5 dark:hover:bg-white/20"
                                    >
                                        Eliminar proveedor
                                    </button>
                                </div>
                            </DialogPanel>
                        </div>
                    </div>
                </Dialog>
            </>
        </>
    )
}

export default ModalDeleteProveedor;
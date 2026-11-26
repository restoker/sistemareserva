import { anularIngresoAction } from '@/server/actions/ingreso/anular-ingreso-action';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline'
import { addToast } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';

const ModalAnularIngreso = ({ open, setOpen, id }: { open: boolean; setOpen: (open: boolean) => void, id: string | null }) => {

    const { execute, status } = useAction(anularIngresoAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Exito',
                        description: data.msg,
                        color: 'success',
                    })
                }
            }
        },
        onSettled: () => {
            setOpen(false);
        }
    })

    const handleAnularIngreso = async (id: string | null) => {
        if (!id) return;
        // console.log(id);
        execute({ id });
    };

    return (
        <>
            {status === 'executing'
                ?
                (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-zinc-900"></div>
                    </div>
                )
                :
                null
            }
            <div>
                <Dialog open={open} onClose={setOpen} className="relative z-30">
                    <DialogBackdrop
                        transition
                        className="fixed inset-0 bg-zinc-950/40 transition-opacity data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out"
                    />
                    <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                        <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                            <DialogPanel
                                transition
                                className="relative transform overflow-hidden rounded-lg bg-white border border-zinc-200 px-4 pt-5 pb-4 text-left shadow-lg transition-[opacity,transform] data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out sm:my-8 sm:w-full sm:max-w-lg sm:p-6 data-closed:sm:translate-y-0 data-closed:sm:scale-95" // taste-skill-ignore
                            >
                                <div className="absolute top-0 right-0 hidden pt-4 pr-4 sm:block">
                                    <button
                                        type="button"
                                        onClick={() => setOpen(false)}
                                        className="rounded-md bg-white text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 p-1 focus:outline-2 focus:outline-offset-2 focus:outline-zinc-900 transition-colors cursor-pointer"
                                    >
                                        <span className="sr-only">Cerrar</span>
                                        <XMarkIcon aria-hidden="true" className="size-5" />
                                    </button>
                                </div>
                                <div className="sm:flex sm:items-start">
                                    <div className="mx-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-rose-50 border border-rose-200 sm:mx-0 sm:size-10">
                                        <ExclamationTriangleIcon aria-hidden="true" className="size-5 text-rose-700" />
                                    </div>
                                    <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                                        <DialogTitle as="h3" className="text-base font-semibold text-zinc-950">
                                            Anular Ingreso
                                        </DialogTitle>
                                        <div className="mt-2">
                                            <p className="text-sm text-zinc-600">
                                                ¿Desea anular el ingreso? Un ingreso anulado no se podrá deshacer.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                                    <button
                                        type="button"
                                        onClick={() => handleAnularIngreso(id)}
                                        className="inline-flex w-full justify-center rounded-md bg-rose-700 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-800 sm:ml-3 sm:w-auto transition-colors cursor-pointer"
                                    >
                                        Anular ingreso
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setOpen(false)}
                                        className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-zinc-900 border border-zinc-300 hover:bg-zinc-50 sm:mt-0 sm:w-auto transition-colors cursor-pointer"
                                    >
                                        Cancelar
                                    </button>
                                </div>
                            </DialogPanel>
                        </div>
                    </div>
                </Dialog>
            </div>
        </>
    )
}

export default ModalAnularIngreso
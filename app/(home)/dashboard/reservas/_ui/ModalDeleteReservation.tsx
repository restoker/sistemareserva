import { eliminarReservacionAction } from '@/server/actions/eliminar-reservacion-action'
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { addToast } from '@heroui/react'
import { useAction } from 'next-safe-action/hooks'
import { useRouter } from 'next/navigation'

const ModalDeleteReservation = ({ open, setOpen, currentReservation, setCurrentReservation }: { open: boolean, setOpen: (open: boolean) => void, currentReservation: string, setCurrentReservation: (reservation: string) => void }) => {
    const router = useRouter();

    const { execute, status } = useAction(eliminarReservacionAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Éxito',
                        description: data.msg,
                        color: 'success',
                        shouldShowTimeoutProgress: true,
                    })
                    setCurrentReservation('');
                    setOpen(false);
                    router.back();
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                        shouldShowTimeoutProgress: true,
                    })
                }
            }
        },
        onError: ({ error }) => {
            addToast({
                title: 'Error',
                description: 'Error al eliminar la reserva',
                color: 'danger',
                shouldShowTimeoutProgress: true,
            })
        }
    })

    const eliminarReserva = () => {
        if (currentReservation.length === 0 || currentReservation === '') {
            addToast({
                title: 'Error',
                description: 'No se ha seleccionado una reserva',
                color: 'danger',
                shouldShowTimeoutProgress: true,
            });
            return;
        }
        execute({ reservationId: currentReservation })
    }

    return (
        <>
            {status === 'executing'
                ?
                // add loader
                <div className="fixed inset-0 z-40 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 text-center sm:items-center sm:p-0">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-400"></div>
                    </div>
                </div>
                :
                null
            }
            <Dialog
                open={open}
                onClose={() => {
                    setOpen(false);
                    setCurrentReservation('');
                }}
                className="relative z-10"
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-gray-500/5 transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in dark:bg-gray-900/50 backdrop-blur-xl"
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
                                        Eliminar Reserva
                                    </DialogTitle>
                                    <div className="mt-2">
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            ¿Esta seguro que desea eliminar la reserva? Una reserva eliminada, no se podra recuperar.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                                <button
                                    type="button"
                                    onClick={() => eliminarReserva()}
                                    className="inline-flex w-full justify-center rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-red-500 sm:ml-3 sm:w-auto dark:bg-red-500 dark:shadow-none dark:hover:bg-red-400"
                                >
                                    Eliminar
                                </button>
                                <button
                                    type="button"
                                    data-autofocus
                                    onClick={() => {
                                        setCurrentReservation('');
                                        setOpen(false);
                                    }}
                                    className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-xs inset-ring-1 inset-ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto dark:bg-white/10 dark:text-white dark:shadow-none dark:inset-ring-white/5 dark:hover:bg-white/20"
                                >
                                    Cancel
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </>
    )
}

export default ModalDeleteReservation
'use client';

import { estadoUsuarioAction } from '@/server/actions/usuario/desactivar-usuario-action';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { addToast } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import { useRouter } from 'next/navigation';

interface ModalActivarUsuarioProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    id: string;
    setcurrentUserId: (id: string) => void;
    userName?: string;
}

const ModalActivarUsuario = ({
    open,
    setOpen,
    id,
    setcurrentUserId,
    userName,
}: ModalActivarUsuarioProps) => {
    const router = useRouter();

    const { execute, status } = useAction(estadoUsuarioAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Cuenta activada',
                        description: `${data.msg}`,
                        color: 'success',
                    });
                    setcurrentUserId('');
                    setOpen(false);
                    router.refresh();
                } else {
                    addToast({
                        title: 'Error',
                        description: `${data.msg}`,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'No se pudo activar el usuario.',
                color: 'danger',
            });
        },
    });

    const handleClose = () => {
        setcurrentUserId('');
        setOpen(false);
    };

    const handleActivate = () => {
        if (id.trim().length === 0) return;
        execute({ id, active: true });
    };

    return (
        <>
            {status === 'executing' ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70">
                    <div className="size-8 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
                </div>
            ) : null}

            <Dialog open={open} onClose={handleClose} className="relative z-50">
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
                            <button
                                type="button"
                                onClick={handleClose}
                                aria-label="Cerrar diálogo"
                                className="absolute top-4 right-4 p-1 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                            >
                                <XMarkIcon aria-hidden="true" className="size-4" />
                            </button>

                            <div className="flex items-start gap-3 pr-6">
                                <CheckCircleIcon
                                    aria-hidden="true"
                                    className="size-5 text-emerald-700 shrink-0 mt-0.5"
                                />
                                <div className="flex-1">
                                    <DialogTitle as="h3" className="text-base font-semibold text-zinc-950">
                                        Activar cuenta
                                    </DialogTitle>
                                    <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                                        {userName ? (
                                            <>
                                                ¿Deseas reactivar la cuenta de{' '}
                                                <strong className="font-medium text-zinc-950">{userName}</strong>?
                                                Podrá volver a iniciar sesión según su rol asignado.
                                            </>
                                        ) : (
                                            '¿Deseas reactivar esta cuenta? El usuario podrá volver a iniciar sesión según su rol asignado.'
                                        )}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                                <button
                                    type="button"
                                    onClick={handleClose}
                                    className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="button"
                                    disabled={status === 'executing'}
                                    onClick={handleActivate}
                                    className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-3.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                >
                                    Activar cuenta
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </>
    );
};

export default ModalActivarUsuario;
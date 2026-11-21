'use client';

import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAction } from 'next-safe-action/hooks';
import { addToast } from '@heroui/react';
import { useRouter } from 'next/navigation';
import { estadoUsuarioAction } from '@/server/actions/usuario/desactivar-usuario-action';

interface ModalDesactivarUsuarioProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    id: string;
    setcurrentUserId: (id: string) => void;
    userName?: string;
}

const ModalDesactivarUsuario = ({
    open,
    setOpen,
    id,
    setcurrentUserId,
    userName,
}: ModalDesactivarUsuarioProps) => {
    const router = useRouter();

    const { execute, status } = useAction(estadoUsuarioAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Cuenta desactivada',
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
                description: 'No se pudo desactivar el usuario.',
                color: 'danger',
            });
        },
    });

    const handleClose = () => {
        setcurrentUserId('');
        setOpen(false);
    };

    const handleDeactivate = () => {
        if (id.trim().length === 0) return;
        execute({ id, active: false });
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
                                <ExclamationTriangleIcon
                                    aria-hidden="true"
                                    className="size-5 text-rose-700 shrink-0 mt-0.5"
                                />
                                <div className="flex-1">
                                    <DialogTitle as="h3" className="text-base font-semibold text-zinc-950">
                                        Desactivar cuenta
                                    </DialogTitle>
                                    <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                                        {userName ? (
                                            <>
                                                ¿Deseas desactivar la cuenta de{' '}
                                                <strong className="font-medium text-zinc-950">{userName}</strong>?
                                                No podrá iniciar sesión hasta que vuelva a activarse, pero su historial permanecerá intacto.
                                            </>
                                        ) : (
                                            '¿Deseas desactivar esta cuenta? El usuario no podrá iniciar sesión hasta que vuelva a activarse.'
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
                                    onClick={handleDeactivate}
                                    className="inline-flex h-9 items-center justify-center rounded-md bg-rose-700 px-3.5 text-sm font-medium text-white hover:bg-rose-800 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 transition-colors cursor-pointer"
                                >
                                    Desactivar cuenta
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </>
    );
};

export default ModalDesactivarUsuario;
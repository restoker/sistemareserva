'use client';

import React from 'react';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { ExclamationTriangleIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useAction } from 'next-safe-action/hooks';
import { handleCajaAction } from '@/server/actions/caja/handle-caja-action';
import { addToast } from '@heroui/react';
import formatPrice from '@/lib/format-price';

interface IModalCerrarCajaProps {
    open: boolean;
    setOpen: (estado: boolean) => void;
    idCaja: string;
    monto: number;
}

const ModalCerrarCaja = ({ open, setOpen, idCaja, monto }: IModalCerrarCajaProps) => {
    const { execute, status } = useAction(handleCajaAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Caja cerrada',
                        description: data.msg,
                        color: 'success',
                    });
                    setOpen(false);
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                    });
                    setOpen(false);
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Error con el servidor, inténtelo más tarde',
                color: 'danger',
            });
        },
    });

    const isPending = status === 'executing';

    const handleCloseCaja = (cajaId: string) => {
        execute({ cajaId, action: 'cerrado', monto });
    };

    return (
        <Dialog
            open={open}
            onClose={() => {
                if (!isPending) setOpen(false);
            }}
            className="relative z-50 font-sans"
        >
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-stone-950/80 backdrop-blur-xs transition-opacity data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-in"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                    <DialogPanel
                        transition
                        className="relative transform overflow-hidden rounded-xl bg-stone-900 border border-stone-800 p-6 text-left shadow-2xl transition-all data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-in sm:my-8 sm:w-full sm:max-w-lg data-closed:sm:translate-y-0 data-closed:sm:scale-95"
                    >
                        <div className="absolute top-0 right-0 pt-4 pr-4">
                            <button
                                type="button"
                                disabled={isPending}
                                onClick={() => setOpen(false)}
                                className="rounded-lg p-1 text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors disabled:opacity-50 cursor-pointer"
                            >
                                <span className="sr-only">Cerrar</span>
                                <XMarkIcon aria-hidden="true" className="size-5" />
                            </button>
                        </div>

                        <div className="sm:flex sm:items-start gap-4">
                            <div className="mx-auto flex size-11 shrink-0 items-center justify-center rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 sm:mx-0">
                                <ExclamationTriangleIcon aria-hidden="true" className="size-5" />
                            </div>

                            <div className="mt-3 text-center sm:mt-0 sm:text-left flex-1">
                                <DialogTitle as="h3" className="text-base font-semibold text-white">
                                    Cierre de Turno de Caja
                                </DialogTitle>

                                <div className="mt-2 text-xs text-stone-400 space-y-3">
                                    <p>
                                        Al cerrar la caja se consolidará el balance de ingresos y egresos registrados hasta el momento. Esta acción finalizará el turno del cajero.
                                    </p>

                                    <div className="rounded-lg border border-stone-800 bg-stone-950/60 p-3 flex items-center justify-between">
                                        <span className="text-stone-400 font-medium">Balance final a registrar:</span>
                                        <span className="font-mono text-base font-bold text-emerald-400">
                                            {formatPrice(monto)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 sm:flex sm:flex-row-reverse gap-2">
                            <button
                                type="button"
                                disabled={isPending}
                                onClick={() => handleCloseCaja(idCaja)}
                                className="inline-flex w-full justify-center items-center gap-2 rounded-lg bg-rose-600 hover:bg-rose-500 active:bg-rose-700 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors sm:w-auto disabled:opacity-50 cursor-pointer"
                            >
                                {isPending ? (
                                    <>
                                        <span className="size-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Cerrando caja...</span>
                                    </>
                                ) : (
                                    <span>Confirmar y Cerrar Caja</span>
                                )}
                            </button>

                            <button
                                type="button"
                                disabled={isPending}
                                onClick={() => setOpen(false)}
                                className="mt-2 sm:mt-0 inline-flex w-full justify-center rounded-lg bg-stone-800 hover:bg-stone-700 px-4 py-2.5 text-xs font-semibold text-stone-300 transition-colors sm:w-auto disabled:opacity-50 cursor-pointer"
                            >
                                Cancelar
                            </button>
                        </div>
                    </DialogPanel>
                </div>
            </div>
        </Dialog>
    );
};

export default ModalCerrarCaja;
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
    efectivoEnCaja?: number;
}

const ModalCerrarCaja = ({
    open,
    setOpen,
    idCaja,
    monto,
    efectivoEnCaja,
}: IModalCerrarCajaProps) => {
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
            className="relative z-50"
        >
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
                        disabled={isPending}
                        onClick={() => setOpen(false)}
                        aria-label="Cerrar diálogo"
                        className="absolute top-4 right-4 p-1 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors disabled:opacity-50 cursor-pointer"
                    >
                        <XMarkIcon aria-hidden="true" className="size-4" />
                    </button>

                    <div className="flex items-start gap-3 pr-6">
                        <ExclamationTriangleIcon
                            aria-hidden="true"
                            className="size-5 text-rose-700 shrink-0 mt-0.5"
                        />

                        <div className="flex-1 space-y-3">
                            <div>
                                <DialogTitle as="h3" className="text-base font-semibold text-zinc-950">
                                    Cerrar turno de caja
                                </DialogTitle>
                                <p className="mt-1.5 text-sm text-zinc-600 leading-relaxed">
                                    Al cerrar la caja se consolidará el balance de ingresos y egresos registrados hasta el momento y finalizará el turno activo.
                                </p>
                            </div>

                            <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3.5 space-y-2 text-sm tabular-nums">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="text-zinc-600">Balance final en libros</span>
                                    <span className="font-semibold text-zinc-950">
                                        {formatPrice(monto)}
                                    </span>
                                </div>
                                {typeof efectivoEnCaja === 'number' && (
                                    <div className="flex items-center justify-between gap-3 pt-2 border-t border-zinc-200">
                                        <span className="text-zinc-600">Efectivo esperado en gaveta</span>
                                        <span className="font-medium text-zinc-900">
                                            {formatPrice(efectivoEnCaja)}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
                        <button
                            type="button"
                            disabled={isPending}
                            onClick={() => setOpen(false)}
                            className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-50"
                        >
                            Cancelar
                        </button>

                        <button
                            type="button"
                            disabled={isPending}
                            onClick={() => handleCloseCaja(idCaja)}
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-md bg-rose-700 hover:bg-rose-800 px-3.5 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 transition-colors cursor-pointer disabled:opacity-60"
                        >
                            {isPending && (
                                <span
                                    aria-hidden="true"
                                    className="size-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin"
                                />
                            )}
                            <span>{isPending ? 'Cerrando caja...' : 'Confirmar y cerrar caja'}</span>
                        </button>
                    </div>
                </DialogPanel>
            </div>
        </Dialog>
    );
};

export default ModalCerrarCaja;

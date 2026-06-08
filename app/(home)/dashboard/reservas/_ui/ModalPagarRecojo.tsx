import { TipoPago } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import { pagarRecojoAction } from '@/server/actions/recojo/pagar-recojo-action';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import { CurrencyDollarIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import { addToast, Select, SelectItem } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import React, { useState } from 'react'

interface IProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    tiposPago: TipoPago[];
    idRecojo: string;
    precio: number;
}

const ModalPagarRecojo = ({ idRecojo, open, setOpen, tiposPago, precio }: IProps) => {
    const tiposPagoFilter = tiposPago.filter(tipo => tipo.nombre !== 'Falta pagar');
    const [value, setValue] = useState<string>('');

    const { execute, status } = useAction(pagarRecojoAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: '¡Bravo!',
                        description: data.msg,
                        color: 'success',
                        shouldShowTimeoutProgress: true,
                    });
                    setValue('');
                    setOpen(false);
                    window.open(`/dashboard/comprobante/${data.ticketId}`, '_blank');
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
    });

    const pagarRecojo = () => {
        if (!idRecojo) return;
        // console.log('pagando :D', value);
        execute({ recojoId: idRecojo, tipoPagoId: value });
    }

    return (
        <>
            {
                status === 'executing'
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
                                <div className="mx-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-lime-100 sm:mx-0 sm:size-10 dark:bg-lime-500/10">
                                    <CurrencyDollarIcon aria-hidden="true" className="size-6 text-lime-600 dark:text-lime-400" />
                                </div>
                                <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                                    <DialogTitle as="h3" className="text-base font-semibold text-gray-900 dark:text-white">
                                        Pagar Recojo
                                    </DialogTitle>
                                    <div className="mt-2 ">
                                        <div>
                                            <p>Precio: <span>{formatPrice(precio)}</span></p>
                                        </div>
                                        <div className="flex w-3xs flex-col gap-2">
                                            <Select
                                                value={value}
                                                className=""
                                                label="Tipo de Pago"
                                                placeholder="Selecciona un tipo de pago"
                                                // selectedKeys={value}
                                                variant="bordered"
                                                onSelectionChange={(keys) => setValue(Array.from(keys)[0] as string)}
                                            >
                                                {tiposPagoFilter.map((pago) => (
                                                    <SelectItem key={pago.id}>{pago.nombre}</SelectItem>
                                                ))}
                                            </Select>
                                            {/* <p className="text-small text-default-500">Selected: {value}</p> */}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-5 sm:mt-4 sm:flex sm:flex-row-reverse">
                                <button
                                    type="button"
                                    onClick={() => pagarRecojo()}
                                    className="inline-flex w-full justify-center rounded-md bg-lime-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-lime-500 sm:ml-3 sm:w-auto dark:bg-lime-500 dark:shadow-none dark:hover:bg-lime-400"
                                >
                                    Pagar
                                </button>
                                <button
                                    type="button"
                                    data-autofocus
                                    onClick={() => {
                                        setOpen(false);
                                    }}
                                    className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-xs inset-ring-1 inset-ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto dark:bg-white/10 dark:text-white dark:shadow-none dark:inset-ring-white/5 dark:hover:bg-white/20"
                                >
                                    Cancelar
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </>
    )
}

export default ModalPagarRecojo
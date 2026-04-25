import { TipoPago } from '@/interfaces'
import { PagoACreditoSchema } from '@/types/pago-a-credito-schema';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { CheckIcon, ChevronDownIcon, CurrencyDollarIcon } from '@heroicons/react/24/outline'
import { zodResolver } from '@hookform/resolvers/zod';
import React, { Dispatch, SetStateAction } from 'react'
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';

interface IProps {
    tiposDePago: TipoPago[];
    open: boolean;
    setOpen: (value: boolean) => void;
    currentCompra: string;
    setCurrentCompra: Dispatch<SetStateAction<string>>;
    monto: number
}

const ModalPagarCompraCredito = ({
    tiposDePago,
    open,
    setOpen,
    currentCompra,
    setCurrentCompra,
    monto,
}: IProps
) => {

    const form = useForm<z.infer<typeof PagoACreditoSchema>>({
        resolver: zodResolver(PagoACreditoSchema),
        defaultValues: {
            cajaId: '',
            id: '',
            monto: 0,
            tipoPagoId: '',
        }
    });

    return (
        <div>
            <Dialog
                open={open}
                onClose={() => {
                    setOpen(false);
                    setCurrentCompra('');
                }}
                className="relative z-30"
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-gray-500/5 transition-opacity data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in dark:bg-gray-900/50 backdrop-blur-2xl"
                />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                    <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
                        <DialogPanel
                            transition
                            className="relative transform overflow-hidden rounded-lg bg-white px-4 pt-5 pb-4 text-left shadow-xl transition-all data-closed:translate-y-4 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in sm:my-8 sm:w-full sm:max-w-lg sm:p-6 data-closed:sm:translate-y-0 data-closed:sm:scale-95 dark:bg-gray-800 dark:outline dark:-outline-offset-1 dark:outline-white/10"
                        >
                            <div>
                                <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-500/10">
                                    <CheckIcon aria-hidden="true" className="size-6 text-green-600 dark:text-green-400" />
                                </div>
                                <div className="mt-3 text-center sm:mt-5">
                                    <DialogTitle as="h3" className="text-base font-semibold text-gray-900 dark:text-white">
                                        Pagar credito
                                    </DialogTitle>
                                    <div className="mt-2">
                                        <form className='space-y-3'>
                                            <div className='flex flex-col'>
                                                <label htmlFor="account-number" className="block text-sm/6 font-medium text-gray-900 dark:text-white self-start">
                                                    Monto a pagar
                                                </label>
                                                <div className="mt-2 grid grid-cols-1">
                                                    <input
                                                        defaultValue={monto}
                                                        disabled
                                                        id="account-number"
                                                        name="account-number"
                                                        type="text"
                                                        placeholder="000-00-0000"
                                                        className="col-start-1 row-start-1 block w-full rounded-md bg-white py-1.5 pr-10 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:pr-9 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:placeholder:text-gray-500 dark:focus:outline-lime-500"
                                                    />
                                                    <CurrencyDollarIcon
                                                        aria-hidden="true"
                                                        className="pointer-events-none col-start-1 row-start-1 mr-3 size-5 self-center justify-self-end text-gray-400 sm:size-4 dark:text-gray-500"
                                                    />
                                                </div>
                                            </div>

                                            <Controller
                                                name='tipoPagoId'
                                                control={form.control}
                                                render={({ field: { value, onChange } }) => {
                                                    return (
                                                        <div className='flex flex-col'>
                                                            <label htmlFor="tipoPagoId" className="block text-sm/6 font-medium text-gray-900 dark:text-white self-start">
                                                                Tipo pago
                                                            </label>
                                                            <div className="mt-2 grid grid-cols-1">
                                                                <select
                                                                    value={value}
                                                                    onChange={onChange}
                                                                    id="tipoPagoId"
                                                                    name="tipoPagoId"
                                                                    className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus-visible:outline-indigo-500"
                                                                >
                                                                    <option value={''} className='' disabled>
                                                                        Seleccione un tipo de pago
                                                                    </option>
                                                                    {tiposDePago.map((tipo) => (
                                                                        <option key={tipo.id} value={tipo.id}>
                                                                            {tipo.nombre}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                                <ChevronDownIcon
                                                                    aria-hidden="true"
                                                                    className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400"
                                                                />
                                                            </div>
                                                        </div>
                                                    )
                                                }}
                                            />

                                        </form>
                                    </div>
                                </div>
                            </div>
                            <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                                <button
                                    type="button"
                                    onClick={() => setOpen(false)}
                                    className="inline-flex w-full justify-center rounded-md bg-lime-600 px-3 py-2 text-sm font-semibold text-white shadow-xs hover:bg-lime-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 sm:col-start-2 dark:bg-lime-500 dark:shadow-none dark:hover:bg-lime-400 dark:focus-visible:outline-lime-500"
                                >
                                    Pagar compra
                                </button>
                                <button
                                    type="button"
                                    data-autofocus
                                    onClick={() => {
                                        setOpen(false);
                                        setCurrentCompra('');
                                    }}
                                    className="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-xs inset-ring-1 inset-ring-gray-300 hover:bg-gray-50 sm:col-start-1 sm:mt-0 dark:bg-white/10 dark:text-white dark:shadow-none dark:inset-ring-white/5 dark:hover:bg-white/20"
                                >
                                    Cancel
                                </button>
                            </div>
                        </DialogPanel>
                    </div>
                </div>
            </Dialog>
        </div>
    )
}

export default ModalPagarCompraCredito
'use client';

import React from 'react'
import { getLocalTimeZone, now, today } from '@internationalized/date'
import { DateRangePicker } from '@heroui/react'
import { DialogTitle } from '@headlessui/react'
import { TipoDocumento, TipoPago } from '@/interfaces'
import { reservationStore } from '@/store/reservationStore';
import { ChevronDownIcon } from '@heroicons/react/24/outline';

const FormReservation = ({ tiposDocumento, tiposPago }: { tiposDocumento: TipoDocumento[], tiposPago: TipoPago[] }) => {
    const { roomNumber, cleanCurrentRoom, cleanRoomNumber, setOpenForm, cleanPrecio } = reservationStore();
    return (
        <>
            <form action="">
                <div>
                    <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-zinc-100">
                        <img src="/img/logo.svg" alt="" className='size-10' />
                    </div>
                    <DialogTitle as="h3" className="text-base text-center font-semibold text-white py-5">
                        Reservando la habitación {roomNumber}
                    </DialogTitle>
                    {/* <div className="mt-3 sm:mt-5"> */}
                    <div className="flex w-full flex-wrap md:flex-nowrap gap-4">
                        <DateRangePicker
                            labelPlacement='outside-top'
                            name='fechaEntradaSalida'
                            pageBehavior="single"
                            aria-label="Select dates"
                            hideTimeZone
                            classNames={{
                                label: "text-white text-sm",
                            }}
                            defaultValue={{
                                start: now(getLocalTimeZone()),
                                end: now(getLocalTimeZone()),
                                // end: now(getLocalTimeZone()).add({ days: 3 }),
                            }}
                            minValue={today(getLocalTimeZone())}
                            label="Seleccione el rango de fechas"
                            visibleMonths={2}
                        />
                    </div>
                    <div className="flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-4">
                        <label htmlFor="tipoPagoId" className="block text-sm/6 font-bold text-white">
                            Seleccione el tipo de pago
                        </label>
                        <div className="grid grid-cols-1">
                            <select
                                id="tipoPagoId"
                                name="tipoPagoId"
                                defaultValue=""
                                className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2 pr-8 pl-3 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lime-400 sm:text-sm/6 bg-white hover:bg-gray-100"
                            >

                                <option value="">Seleccione un tipo de pago</option>
                                {tiposPago.map((tipo) => (
                                    <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
                                ))}
                            </select>
                            <ChevronDownIcon
                                aria-hidden="true"
                                className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-950 sm:size-4"
                            />
                        </div>
                    </div>
                    {/* </div> */}
                </div>
                <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                    <button
                        type="button"
                        onClick={() => {
                            cleanCurrentRoom();
                            cleanRoomNumber();
                            cleanPrecio();
                            setOpenForm(false);
                        }}
                        className="inline-flex w-full justify-center rounded-md bg-indigo-500 px-3 py-2 text-sm font-semibold text-white hover:bg-indigo-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 sm:col-start-2"
                    >
                        Deactivate
                    </button>
                    <button
                        type="submit"
                        data-autofocus
                        // onClick={() => setOpen(false)}
                        className="mt-3 inline-flex w-full justify-center rounded-md bg-white/10 px-3 py-2 text-sm font-semibold text-white inset-ring-1 inset-ring-white/5 hover:bg-white/20 sm:col-start-1 sm:mt-0"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </>
    )
}

export default FormReservation
'use client';

import { getLocalTimeZone, now, today } from '@internationalized/date'
import { addToast, DateRangePicker } from '@heroui/react'
import { DialogTitle } from '@headlessui/react'
import { TipoDocumento, TipoPago } from '@/interfaces'
import { reservationStore } from '@/store/reservationStore';
import { ChevronDownIcon, MagnifyingGlassIcon, UsersIcon } from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
// import type { Resolver } from 'react-hook-form';
import { CrearReservaInput, crearReservaSchema } from '@/types/crear-reserva-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';

const FormReservation = ({ tiposDocumento, tiposPago }: { tiposDocumento: TipoDocumento[], tiposPago: TipoPago[] }) => {
    const [loading, setLoading] = useState(false);
    const { roomNumber, cleanCurrentRoom, cleanRoomNumber, setOpenForm, cleanPrecio, currentIdRoom } = reservationStore();

    const { control, handleSubmit, watch } = useForm<CrearReservaInput>({
        mode: 'onChange',
        resolver: zodResolver(crearReservaSchema),
        // resolver: zodResolver(crearReservaSchema) as unknown as Resolver<CrearReservaInput>,
        defaultValues: {
            fechaEntrada: '',
            fechaSalida: '',
            horaEntrada: '',
            horaSalida: '',
            habitacionId: currentIdRoom,
            tipoDocumentoId: '',
            tipoPagoId: '',
            total: 0,
            numeroDocumento: '',
            nombreCompleto: '',
            precioRecojo: 0,
            telefono: 0,
            adelanto: 0,
            email: '',
            direccion: '',
            observation: '',
            agenciaViaje: '',
            horaRecojo: '',
        }
    });

    const onSubmit = (data: CrearReservaInput) => {
        console.log('Form data:', data);
        // Handle form submission here
    };

    const searchDocument = async (tipo: string, numero: string) => {
        setLoading(true);
        const response = await getInfoDocumento(tipo, numero);
        if (!response) return;
        console.log(response);
        setLoading(false);
    };

    return (
        <>
            {loading && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md h-dvh w-dvw">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-white"></div>
            </div>}
            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="max-h-[80vh] overflow-y-auto">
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
                            pageBehavior="single"
                            aria-label="Select dates"
                            hideTimeZone
                            onChange={(date) => {
                                console.log('Selected date:', date);
                            }}
                            classNames={{
                                label: "text-white text-sm",
                            }}
                            defaultValue={{
                                start: now(getLocalTimeZone()),
                                end: now(getLocalTimeZone()),
                            }}
                            minValue={today(getLocalTimeZone())}
                            label="Seleccione el rango de fechas"
                            visibleMonths={2}
                        />
                    </div>
                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2 mt-2'>
                        <label htmlFor="total" className="block text-sm/6 font-bold text-white">
                            Precio por noche
                        </label>
                        <div className="flex items-center rounded-xl bg-white px-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-400">
                            <div className="shrink-0 text-base text-zinc-950 select-none sm:text-sm/6">.s/</div>
                            <Controller
                                control={control}
                                name="total"
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        value={value}
                                        onChange={onChange}
                                        id="total"
                                        name="total"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        aria-describedby="price-currency"
                                        className="block min-w-0 grow bg-transparent py-2 pr-3 pl-1 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                                    />
                                )}
                            />
                            <div id="price-currency" className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">
                                SOL
                            </div>
                        </div>
                        {/* </div> */}
                    </div>

                    <div className="flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2">
                        <label htmlFor="tipoPagoId" className="block text-sm/6 font-bold text-white">
                            Seleccione el tipo de pago
                        </label>
                        <Controller
                            control={control}
                            name='tipoPagoId'
                            render={({ field: { value, onChange } }) => {
                                return (
                                    <div className="grid grid-cols-1">
                                        <select
                                            onChange={onChange}
                                            value={value}
                                            id="tipoPagoId"
                                            name="tipoPagoId"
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
                                )
                            }}
                        />
                    </div>

                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                        <label htmlFor="adelanto" className="block text-sm/6 font-bold text-white">
                            Adelanto
                        </label>
                        <Controller
                            control={control}
                            name='adelanto'
                            render={({ field: { value, onChange } }) => (
                                <input
                                    value={value}
                                    onChange={onChange}
                                    id="adelanto"
                                    name="adelanto"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="0.00"
                                    aria-describedby="price-currency"
                                    className="rounded-xl px-4 block min-w-0 grow bg-white py-2 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                                />
                            )}
                        />
                        {/* </div> */}
                    </div>

                    <div className="flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2">
                        <label htmlFor="tipoDocumentoId" className="block text-sm/6 font-bold text-white">
                            Tipo de documento
                        </label>
                        <Controller
                            control={control}
                            name='tipoDocumentoId'
                            render={({ field: { value, onChange } }) => {
                                return <div className="grid grid-cols-1">
                                    <select
                                        id="tipoDocumentoId"
                                        name="tipoDocumentoId"
                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2 pr-8 pl-3 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lime-400 sm:text-sm/6 bg-white hover:bg-gray-100"
                                        value={value}
                                        onChange={onChange}
                                    >
                                        <option value="">Seleccione un tipo de documento</option>
                                        {tiposDocumento.map((tipo) => (
                                            <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
                                        ))}
                                    </select>
                                    <ChevronDownIcon
                                        aria-hidden="true"
                                        className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-950 sm:size-4"
                                    />
                                </div>
                            }}
                        />
                    </div>

                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                        <label htmlFor="numeroDocumento" className="block text-sm/6 font-medium text-white">
                            Numero de documento
                        </label>
                        <div className="mt-2 flex">
                            <Controller
                                control={control}
                                name='numeroDocumento'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="-mr-px grid grow grid-cols-1 focus-within:relative">
                                            <input
                                                id="numeroDocumento"
                                                name="numeroDocumento"
                                                type="number"
                                                placeholder="Número de documento"
                                                className="col-start-1 row-start-1 block w-full rounded-l-xl bg-white py-2 pr-3 pl-10 text-base text-zinc-950 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-400 sm:pl-9 sm:text-sm/6"
                                                value={value}
                                                onChange={(v) => {
                                                    if (watch('tipoDocumentoId') === '') {
                                                        addToast({
                                                            title: 'Error',
                                                            description: 'Debe seleccionar un tipo de documento antes de ingresar el número de documento',
                                                            color: 'warning',
                                                        });
                                                        onChange('');
                                                        return;
                                                    }
                                                    onChange(v.target.value);
                                                }}
                                            />
                                            <UsersIcon
                                                aria-hidden="true"
                                                className="pointer-events-none col-start-1 row-start-1 ml-3 size-5 self-center text-gray-500 sm:size-4"
                                            />
                                        </div>
                                    )
                                }}
                            />
                            <button
                                onClick={() => {
                                    if (watch('tipoDocumentoId').length === 0 || watch('tipoDocumentoId') === '') {
                                        return;
                                    }
                                }}
                                type="button"
                                className="flex shrink-0 items-center gap-x-1.5 rounded-r-xl bg-white px-3 py-2 text-sm font-semibold text-white outline-1 -outline-offset-1 outline-gray-700 hover:bg-gray-100 focus:relative focus:outline-2 focus:-outline-offset-2 focus:outline-lime-400"
                            >
                                <MagnifyingGlassIcon aria-hidden="true" className="-ml-0.5 size-4 text-zinc-950" />
                            </button>
                        </div>
                    </div>

                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                        <label htmlFor="precioRecojo" className="block text-sm/6 font-bold text-white">
                            Precio recojo
                        </label>
                        <Controller
                            control={control}
                            name='precioRecojo'
                            render={({ field: { value, onChange } }) => (
                                <input
                                    value={value}
                                    onChange={onChange}
                                    id="precioRecojo"
                                    name="precioRecojo"
                                    type="number"
                                    step="0.1"
                                    min="0"
                                    placeholder="0.00"
                                    aria-describedby="price-currency"
                                    className="block min-w-0 grow bg-white py-2 px-4 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6 rounded-xl"
                                />
                            )}
                        />
                        {/* </div> */}
                    </div>

                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                        <label htmlFor="observation" className="block text-sm/6 font-bold text-white">
                            Observación
                        </label>
                        <Controller
                            control={control}
                            name='observation'
                            render={({ field: { value, onChange } }) => (
                                <textarea
                                    value={value}
                                    onChange={onChange}
                                    id="observation"
                                    name="observation"
                                    className="block min-w-0 grow bg-white py-2 px-4 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6 rounded-xl"
                                />
                            )}
                        />
                        {/* </div> */}
                    </div>

                </div>
                <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense sm:grid-cols-2 sm:gap-3">
                    <button
                        type="submit"
                        // onClick={() => setOpen(false)}
                        className="inline-flex w-full justify-center rounded-md bg-lime-500 px-3 py-2 text-sm font-semibold text-white hover:bg-lime-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500 sm:col-start-2"
                    >
                        Crear Reserva
                    </button>
                    <button
                        type="button"
                        data-autofocus
                        onClick={() => {
                            cleanCurrentRoom();
                            cleanRoomNumber();
                            cleanPrecio();
                            setOpenForm(false);
                        }}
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
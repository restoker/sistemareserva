'use client';

import { fromAbsolute, fromDate, getLocalTimeZone, now, parseAbsoluteToLocal, parseDate, today, ZonedDateTime } from '@internationalized/date'
import { addToast, cn, DateRangePicker, Radio, RadioGroup } from '@heroui/react'
import { DialogTitle } from '@headlessui/react'
import { TipoDocumento, TipoPago } from '@/interfaces'
import { reservationStore } from '@/store/reservationStore';
import { ChevronDownIcon, MagnifyingGlassIcon, UsersIcon } from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
// import type { Resolver } from 'react-hook-form';
import { CrearReservaInput, crearReservaSchema } from '@/types/crear-reserva-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';

const FormReservation = ({ tiposDocumento, tiposPago }: { tiposDocumento: TipoDocumento[], tiposPago: TipoPago[] }) => {
    const [loading, setLoading] = useState(false);
    const { roomNumber, cleanCurrentRoom, cleanRoomNumber, setOpenForm, cleanPrecio, currentIdRoom, precio } = reservationStore();
    const [price, setPrice] = useState(precio);

    const { control, handleSubmit, watch, setValue } = useForm<CrearReservaInput>({
        mode: 'all',
        resolver: zodResolver(crearReservaSchema),
        // resolver: zodResolver(crearReservaSchema) as unknown as Resolver<CrearReservaInput>,
        defaultValues: {
            dataRange: {
                // start: today('America/Lima').toString(),
                start: now('America/Lima').add({ seconds: 1 }),
                // start: parseAbsoluteToLocal(new Date().toISOString()).add({ seconds: 1 }),
                // start: today(getLocalTimeZone()).toString(),
                // end: parseAbsoluteToLocal(new Date().toISOString()).add({ seconds: 5 }),
                // end: parseAbsoluteToLocal(new Date().toISOString()).add({ seconds: 5 }),
                end: now('America/Lima').add({ seconds: 5 }),
                // end: today(getLocalTimeZone()).add({ days: 2 }).toString(),
            },
            habitacionId: currentIdRoom,
            tipoDocumentoId: '',
            tipoPagoId: '',
            total: precio,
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

    const CustomRadio = (props: any) => {
        const { children, ...otherProps } = props;

        return (
            <Radio
                {...otherProps}
                classNames={{
                    base: cn(
                        "flex-none m-0 h-8 bg-content1 hover:bg-content2 items-center justify-between",
                        "cursor-pointer rounded-full border-2 border-default-200/60",
                        "data-[selected=true]:border-primary",
                    ),
                    label: "text-tiny text-default-500",
                    labelWrapper: "px-1 m-0",
                    wrapper: "hidden",
                }}
            >
                {children}
            </Radio>
        );
    };

    const searchDocument = async (tipo: string, numero: string) => {
        setLoading(true);
        const response = await getInfoDocumento(tipo, numero);
        if (!response) return;
        console.log(response);
        setLoading(false);
    };

    const handleCurrentTime = (time: string) => {
        let ahora = today(getLocalTimeZone());
    }

    const formatEndTimeDate = (day: number, month: number, year: number) => {
        if (!day) {
            const now = new Date();
            // 2. Set the hours, minutes, seconds, and milliseconds to 11 AM
            now.setHours(11);
            now.setMinutes(0);
            now.setSeconds(0);
            now.setMilliseconds(0);
            const isoString = now.toISOString();
            return isoString;
        }

        /*  const d = new Date(); */
        /*   const year = d.getFullYear();
          const month = d.getMonth(); // Month is 0-indexed
          const day = d.getDate(); */

        // Create a timestamp representing 11 AM UTC
        // Date.UTC() returns a millisecond timestamp
        const timeStampUTC11AM = Date.UTC(year, month, day, 11, 0, 0, 0);

        // Create a new Date object from the UTC timestamp and convert to ISO string
        const isoStringUTC = new Date(timeStampUTC11AM).toISOString();
        return isoStringUTC;
    }

    const daysBetween = (date1: Date, date2: Date) => {
        // The number of milliseconds in one day
        const ONE_DAY_MS = 1000 * 60 * 60 * 24;

        // Calculate the difference in milliseconds
        // The unary plus (+) operator is a concise way to get the millisecond value,
        // same as calling .getTime()
        const differenceMs = Math.abs(+date1 - +date2);

        // Convert back to days and return
        // Math.round() handles DST transitions correctly
        return Math.round(differenceMs / ONE_DAY_MS);
    }
    // console.log(watch('dataRange'));

    // update price when date range change
    const calculatePrice = (range: { start: { day: number, month: number, year: number }, end: { day: number, month: number, year: number } }) => {
        const startDate = range.start;
        const endDate = range.end;
        // const price = ;
        // setValue('precio', price);
    }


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
                        <Controller
                            control={control}
                            name='dataRange'
                            rules={{ required: true }}
                            render={({ field: { value, onChange } }) => {
                                // const valueRange = {
                                //     start: value.start ? parseDate(value.start) : null,
                                //     end: value.end ? parseDate(value.end) : null,
                                // };
                                return (
                                    <DateRangePicker
                                        value={value}
                                        labelPlacement='outside-top'
                                        pageBehavior="single"
                                        aria-label="Select dates"
                                        hideTimeZone
                                        isRequired
                                        granularity='minute'
                                        // onChange={(date) => {
                                        //     if (!date) return;
                                        //     /*  console.log('Selected date:', date); */
                                        //     /*   setValue('fechaEntrada', `${date.start.month}-${date.start.day}-${date.start.year}`);
                                        //       setValue('horaEntrada', `${date.start.hour}:${date.start.minute}`);
                                        //       setValue('fechaSalida', `${date.end.month}-${date.end.day}-${date.end.year}`);
                                        //       setValue('horaSalida', `${date.end.hour}:${date.end.minute}`); */
                                        // }}
                                        onChange={(range) => {
                                            // Convert HeroUI's DateValue objects back to strings for RHF
                                            if (range && range.start && range.end) {
                                                // onChange(range);
                                                onChange({
                                                    start: range.start ? range.start : '',
                                                    end: range.end ? range.end : '',
                                                });
                                                // calculate the new price
                                                const days = daysBetween(new Date(`${range.start.year}-${range.start.month}-${range.start.day}`), new Date(`${range.end.year}-${range.end.month}-${range.end.day}`));
                                                // const newPrice = calculatePrice(range);
                                                console.log(days);
                                            }
                                        }}
                                        classNames={{
                                            label: "text-white text-sm",
                                        }}
                                        //defaultValue={{
                                        //  /*  start: now(getLocalTimeZone()), */
                                        //    start: parseAbsoluteToLocal(new Date().toISOString()).add({ seconds: 1 }),
                                        // /* end: now(getLocalTimeZone()), */
                                        //   end: parseAbsoluteToLocal(new Date().toISOString()).add({ seconds: 5 }),
                                        //}}
                                        /* minValue={today(getLocalTimeZone())} */
                                        minValue={parseAbsoluteToLocal(new Date().toISOString())}
                                        label="Seleccione el rango de fechas"
                                        visibleMonths={2}
                                        CalendarBottomContent={
                                            <RadioGroup
                                                onChange={(value) => console.log(value.target.value)}
                                                aria-label="Date precision"
                                                classNames={{
                                                    base: "w-full pb-2",
                                                    wrapper:
                                                        "-my-2.5 py-2.5 px-3 gap-1 flex-nowrap max-w-[w-[calc(var(--visible-months)_*_var(--calendar-width))]] overflow-scroll",
                                                }}
                                                defaultValue="exact_dates"
                                                orientation="horizontal"
                                            >
                                                <CustomRadio value="exact_dates">Estadia</CustomRadio>
                                                <CustomRadio value="1">1 day</CustomRadio>
                                                <CustomRadio value="2">2 days</CustomRadio>
                                                <CustomRadio value="3">3 days</CustomRadio>
                                                <CustomRadio value="7">7 days</CustomRadio>
                                                <CustomRadio value="14">14 days</CustomRadio>
                                            </RadioGroup>
                                        }
                                    />
                                )
                            }}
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
import { Habitacion, TipoPago } from '@/interfaces';
import { priceBaseOnDate } from '@/lib/priceBaseOnDate';
import { getReservasByRoomAction } from '@/server/actions/reservas/get-reservas-by-room';
import { validatCodeAction } from '@/server/actions/validate-code-for-action';
import { CrearReservaInput } from '@/types/crear-reserva-schema';
import { CheckCircleIcon } from '@heroicons/react/20/solid';
import { ChevronDownIcon, PencilIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { addToast, cn, DateRangePicker, Input, Radio, RadioGroup, Switch, TimeInput, Tooltip } from '@heroui/react';
import { now, parseAbsoluteToLocal, today, ZonedDateTime } from '@internationalized/date';
import { useEffect, useState } from 'react'
import { Controller, useFormContext } from 'react-hook-form';

const sides = [
    { id: 1, name: 'Sin Recojo ni Traslado' },
    { id: 2, name: 'Con Recojo y/o Traslado' },
];

const trasladoOption = [
    { id: 'recojo', title: 'Solo recojo', description: 'El huesped tiene recojo desde el aeropuerto o terminal terrestre' },
    {
        id: 'traslado',
        title: 'Solo traslado',
        description: 'El huesped tiene traslado hacia el aeropuerto o terminal terrestre',
    },
    { id: 'ambos', title: 'Recojo y Traslado', description: 'El huesped incluye recojo y traslado hacia el aeropuerto o terminal terrestre' },
]

const FormReingreso = ({ roomId, habitaciones, loading, setLoading, setOpen, tiposPago, setDurarionReingreso, durarionReingreso }: { roomId: string, habitaciones: Habitacion[], loading: boolean, setLoading: (loading: boolean) => void, setOpen: (open: boolean) => void, tiposPago: TipoPago[], setDurarionReingreso: (duracion: number) => void, durarionReingreso: number }) => {
    // console.log(roomId);
    const form = useFormContext<CrearReservaInput>();
    const sortedHabitaciones = [...habitaciones].sort((a, b) => a.numero - b.numero);
    const [dataUnAvailable, setDataUnAvailable] = useState<ZonedDateTime[][]>([]);
    const [value, setValue] = useState('');
    // const [duracion, setDuracion] = useState(0);
    const [isEditable, setIsEditable] = useState(false);
    // const [recojo, setRecojo] = useState(false);

    const sendVerificationCode = async (isPrice: boolean) => {
        if (isPrice) {
            setLoading(true);
            const result = await validatCodeAction('send');
            setLoading(false);
            if (result.ok && result.type === 'send') {
                addToast({
                    title: 'Codigo enviado',
                    description: result.msg,
                    color: 'secondary'
                });
                setOpen(true);
            }
        } else {
            if (value.length === 0 || value === '') {
                addToast({
                    title: 'Error',
                    description: 'No se ha seleccionado una reserva',
                    color: 'danger',
                    shouldShowTimeoutProgress: true,
                });
                return;
            }
            setLoading(true);
            const result = await validatCodeAction('send');
            setLoading(false);
            if (result.ok && result.type === 'send') {
                addToast({
                    title: 'Codigo enviado',
                    description: result.msg,
                    color: 'secondary'
                });
                setOpen(true);
                setIsEditable(true);//TODO: verificar si esta linea funciona correctamente
            }
        }
    }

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

    const calculatePrice = (days: number) => {
        // const totalPrice = days * watch('precioHabitacion');
        const totalPrice = days * form.watch('precioHabitacionReingreso')! + priceBaseOnDate(form.watch('dataRangeReingreso')!, form.watch('precioHabitacionReingreso')!)
        form.setValue('totalReingreso', totalPrice);
    }

    const asignDateRange = (numberDays: number) => {
        // Calculate start and end dates based on number of days
        // const startDate = today(getLocalTimeZone());
        // const endDate = today(getLocalTimeZone());
        setDurarionReingreso(numberDays);
        form.setValue('dataRangeReingreso', {
            start: now('America/Lima'),
            end: now('America/Lima').add({ days: numberDays }),
        });
        // calculate the new price
        calculatePrice(numberDays);
    };
    // let dataUnAvailable: ZonedDateTime[][] = [];
    // if (roomId === value) {
    //     const daysToExclude = form.watch('dataRange');
    //     dataUnAvailable = [[daysToExclude.start, daysToExclude.end]];
    //     // console.log(daysToExclude);
    // } else {
    //     dataUnAvailable = [];
    // }
    // console.log(!!form.getValues('dataRange', { dirtyFields: true }));
    useEffect(() => {
        if (value.length === 0) return;
        if (!roomId) return;
        let suscription: ReturnType<typeof form.watch>;
        // console.log(form.getValues('dataRange', { dirtyFields: true }));
        // if (!!form.getValues('dataRange', { dirtyFields: true })) {
        //     if (value === roomId) {
        //         const start = form.getValues('dataRange')?.start;
        //         const end = form.getValues('dataRange')?.end !== undefined ? form.getValues('dataRange').end : null;
        //         setDataUnAvailable([...dataUnAvailable, [start, (end as any).add({ days: -1 })]]);
        //         return;
        //     }
        // }
        // console.log('Son iguales');
        if (value === roomId) {
            suscription = form.watch((value, { name, type }) => {
                if (name === 'dataRange') {
                    // console.log('Hola');
                    const start = value.dataRange?.start;
                    const end = value.dataRange?.end !== undefined ? value.dataRange.end : null;
                    if (start && end) {
                        setDataUnAvailable([...dataUnAvailable, [start, (end as any).add({ days: -1 })]]);
                    }
                }
            })
        }
        // if (roomId === value) {
        // console.log('Me ejecute :D');
        // const daysToExclude = form.watch('dataRange');
        // setDataUnAvailable([...dataUnAvailable, [daysToExclude.start, daysToExclude.end.add({ days: -1 })]]);
        return () => {
            suscription?.unsubscribe();
        }
        // }
    }, [form.watch, value]);

    const searchreservationofRoom = async (id: string) => {
        // searchreservationofRoom()
        setLoading(true);
        const idRoom = sortedHabitaciones[Number(id)].id;
        form.setValue('habitacionIdReingreso', idRoom, { shouldDirty: true, shouldValidate: true, shouldTouch: true });
        // if (idRoom === roomId) {
        //     setDataUnAvailable([[form.getValues('dataRange').start, form.getValues('dataRange').end.add({ days: -1 })]]);
        // } else {
        //     // setDataUnAvailable([]);
        // }
        const precioCurrentRoom = sortedHabitaciones[Number(id)].precio;
        setValue(idRoom);
        const { ok, data } = await getReservasByRoomAction(idRoom);
        if (ok) {
            // console.log(reservas.data);
            form.setValue('precioHabitacionReingreso', precioCurrentRoom, { shouldDirty: true, shouldValidate: true, shouldTouch: true });
            if (data) {
                if (data.length > 0) {
                    // TODO: fetch the reservation data
                    // console.log(data);
                    // setDataUnAvailable([...dataUnAvailable, ...(data as ZonedDateTime[][])]);
                    const dataNoDisponible = data.map((reserva) => {
                        const fechaEntrada = parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString());
                        const fechaSalida = parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()).add({ days: -1 });
                        return [fechaEntrada, fechaSalida]
                    })
                    // setDataUnAvailable([...dataUnAvailable, ...dataNoDisponible]);
                    if (idRoom === roomId) {
                        setDataUnAvailable([...dataUnAvailable, ...dataNoDisponible, [form.getValues('dataRange').start, form.getValues('dataRange').end.add({ days: -1 })]]);
                    } else {
                        setDataUnAvailable(dataNoDisponible);
                    }
                } else {
                    if (idRoom === roomId) {
                        setDataUnAvailable([[form.getValues('dataRange').start, form.getValues('dataRange').end.add({ days: -1 })]]);
                    } else {
                        setDataUnAvailable([]);
                    }
                }
            }
        }
        // TODO: fetch the reservation data
        setLoading(false);
    };

    // console.log(roomId);
    return (
        <div className='border border-lime-400 p-4 rounded-2xl'>
            <h2 className="text-lg font-semibold text-lime-400">Reingreso</h2>
            <div className="">
                {/* <select
                    onChange={(e) => searchreservationofRoom(e.target.value)}
                    className="border border-gray-300 rounded-md px-2 py-1">
                    {habitaciones.map((habitacion) => (
                        <option key={habitacion.id} value={habitacion.id}>{habitacion.numero}</option>
                    ))}
                </select> */}

                <label htmlFor="location" className="block text-sm/6 font-medium text-gray-900 dark:text-white">
                    Número de Habitación
                </label>
                <div className="mt-2 grid grid-cols-1">
                    <select
                        onChange={async (e) => {
                            if (e.target.value.length === 0 || e.target.value.trim() === '') return;
                            await searchreservationofRoom(e.target.value)
                        }}
                        id="location"
                        name="location"
                        defaultValue="Canada"
                        className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-indigo-600 sm:text-sm/6 dark:bg-white/5 dark:text-white dark:outline-white/10 dark:*:bg-gray-800 dark:focus-visible:outline-indigo-500"
                    >
                        <option value="">Seleccione una habitación</option>
                        {sortedHabitaciones.map((habitacion, index) => (
                            <option key={habitacion.id} value={index}>{habitacion.numero}</option>
                        ))}
                    </select>
                    <ChevronDownIcon
                        aria-hidden="true"
                        className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4 dark:text-gray-400"
                    />
                </div>
            </div>
            {
                value.length !== 0 && value.trim() !== ''
                    ?
                    <>
                        <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2 mt-2'>
                            <label htmlFor="precioHabitacion" className="block text-sm/6 font-bold text-white">
                                Precio por noche
                            </label>
                            <div className="flex items-center rounded-xl bg-white px-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-400">
                                <div className="shrink-0 text-base text-zinc-950 select-none sm:text-sm/6">.s/</div>
                                <Controller
                                    control={form.control}
                                    name="precioHabitacionReingreso"
                                    render={({ field: { value, onChange } }) => (
                                        <input
                                            value={value}
                                            onChange={(e) => {
                                                const newValue = parseFloat(e.target.value);
                                                onChange(newValue);
                                                // Update total when price changes
                                                const range = form.watch('dataRangeReingreso') as { start: { year: number; month: number; day: number; }, end: { year: number; month: number; day: number; } };
                                                const days = daysBetween(new Date(`${range.start.year}-${range.start.month}-${range.start.day}`), new Date(`${range.end.year}-${range.end.month}-${range.end.day}`));
                                                calculatePrice(days);
                                            }}
                                            id="precioHabitacionReingreso"
                                            name="precioHabitacionReingreso"
                                            type="number"
                                            step="0.1"
                                            min="0"
                                            readOnly={!isEditable}
                                            placeholder="0.0"
                                            aria-describedby="price-currency"
                                            className="block min-w-0 grow bg-transparent py-2 pr-3 pl-1 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                                        />
                                    )}
                                />
                                {!isEditable ? <Tooltip content="Editar">
                                    <div
                                        onClick={(e) => {
                                            e.preventDefault();
                                            sendVerificationCode(true)
                                        }}
                                        id="price-currency"
                                        className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6"
                                    >
                                        <PencilIcon className="text-zinc-950 size-5 cursor-pointer" />
                                    </div>
                                </Tooltip> : null}
                            </div>
                        </div>

                        <div className="flex w-full flex-wrap md:flex-nowrap gap-4">
                            <Controller
                                control={form.control}
                                name='dataRangeReingreso'
                                rules={{ required: true }}
                                render={({ field: { value, onChange } }) => {
                                    // const valueRange = {
                                    //     start: value.start ? parseDate(value.start) : null,
                                    //     end: value.end ? parseDate(value.end) : null,
                                    // };
                                    return (
                                        <DateRangePicker
                                            value={value}
                                            isRequired
                                            name='dataRangeReingreso'
                                            labelPlacement='outside-top'
                                            pageBehavior="single"
                                            aria-label="Select dates"
                                            hideTimeZone
                                            granularity='minute'
                                            isDateUnavailable={(date) =>
                                                [...dataUnAvailable].some(
                                                    (interval) => date.compare(interval[0]) >= 0 && date.compare(interval[1]) <= 0,
                                                )}
                                            //lang='es-PE'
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
                                                        // end: range.end ? new CalendarDateTime(range.end.year, range.end.month, range.end.day, 11, 0) : '',
                                                    });
                                                    // calculate the new price
                                                    const days = daysBetween(new Date(`${range.start.year}-${range.start.month}-${range.start.day}`), new Date(`${range.end.year}-${range.end.month}-${range.end.day}`));
                                                    setDurarionReingreso(days);
                                                    calculatePrice(days);
                                                }
                                            }}
                                            classNames={{
                                                label: "text-white text-sm",
                                                inputWrapper: "!bg-white text-white",
                                            }}
                                            //defaultValue={{
                                            //  /*  start: now(getLocalTimeZone()), */
                                            //    start: parseAbsoluteToLocal(new Date().toISOString()).add({ seconds: 1 }),
                                            // /* end: now(getLocalTimeZone()), */
                                            //   end: parseAbsoluteToLocal(new Date().toISOString()).add({ seconds: 5 }),
                                            //}}
                                            /* minValue={today(getLocalTimeZone())} */
                                            //minValue={parseAbsoluteToLocal(new Date().toISOString())}
                                            // minValue={now('America/Lima')}
                                            minValue={today('America/Lima')}
                                            label="Seleccione el rango de fechas"
                                            visibleMonths={2}
                                            CalendarBottomContent={
                                                <RadioGroup
                                                    onChange={(value) => asignDateRange(Number(value.target.value))}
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
                                                    <CustomRadio value="1">1 dia</CustomRadio>
                                                    <CustomRadio value="2">2 dias</CustomRadio>
                                                    <CustomRadio value="3">3 dias</CustomRadio>
                                                    <CustomRadio value="7">7 dias</CustomRadio>
                                                    <CustomRadio value="14">14 dias</CustomRadio>
                                                </RadioGroup>
                                            }
                                        />
                                    )
                                }}
                            />
                        </div>

                        {/* total */}
                        <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2 mt-2'>
                            <label htmlFor="totalReingreso" className="block text-sm/6 font-bold text-white">
                                Total a pagar
                            </label>
                            <div className="flex items-center rounded-xl bg-white px-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-400">
                                <div className="shrink-0 text-base text-zinc-950 select-none sm:text-sm/6">.s/</div>
                                <Controller
                                    control={form.control}
                                    name="totalReingreso"
                                    render={({ field: { value, onChange } }) => (
                                        <input
                                            value={value}
                                            onChange={onChange}
                                            id="totalReingreso"
                                            name="totalReingreso"
                                            type="number"
                                            step="0.01"
                                            disabled
                                            readOnly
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

                        {/* duracion */}
                        <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2 mt-2'>
                            <label htmlFor="duracionReingreso" className="block text-sm/6 font-bold text-white">
                                Duración
                            </label>
                            <Input
                                className='dark'
                                disabled
                                type="text"
                                value={durarionReingreso.toString()}
                                classNames={{
                                    inputWrapper: '!bg-white',
                                    input: '!text-black',
                                }}
                                startContent={
                                    <div className="pointer-events-none flex items-center">
                                        <span className="text-default-400 text-small">Duracion:</span>
                                    </div>
                                }
                                endContent={
                                    <div className="pointer-events-none flex items-center">
                                        <span className="text-default-400 text-small">dia(s)</span>
                                    </div>
                                }
                            />
                        </div>
                        {/* adelanto */}
                        <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                            <label htmlFor="adelantoReingreso" className="block text-sm/6 font-bold text-white">
                                Adelanto
                            </label>
                            <div className="flex items-center rounded-xl bg-white px-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-400">
                                <div className="shrink-0 text-base text-zinc-950 select-none sm:text-sm/6">.s/</div>
                                <Controller
                                    control={form.control}
                                    name='adelantoReingreso'
                                    render={({ field: { value, onChange } }) => (
                                        <input
                                            value={value}
                                            onChange={(e) => {
                                                if (form.watch('tipoPagoId') === '' || form.watch('tipoPagoId').length === 0) {
                                                    addToast({
                                                        title: 'Error',
                                                        description: 'Antes de agregar una cantidad debe seleccionar un tipo de pago',
                                                        color: 'warning',
                                                        shouldShowTimeoutProgress: true,
                                                        classNames: {
                                                            content: 'text-black',
                                                        }
                                                    });
                                                    return;
                                                }
                                                onChange(Number(e.target.value))
                                            }}
                                            id="adelantoReingreso"
                                            name="adelantoReingreso"
                                            type="number"
                                            step="0.1"
                                            min="0"
                                            placeholder="0.00"
                                            aria-describedby="price-currency"
                                            className="rounded-xl px-4 block min-w-0 grow bg-white py-2 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                                        />
                                    )}
                                />
                                <div id="price-currency" className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">
                                    SOL
                                </div>
                            </div>
                        </div>

                        {/* recojo */}
                        <fieldset className='mt-5 bg-zinc-800 border border-dotted border-white/60 py-5 px-4 relative rounded-2xl'>
                            <legend className="text-md font-bold text-gray-900 dark:text-white absolute top-1">Agregar recojo</legend>
                            <Controller
                                control={form.control}
                                name='recojoReingreso'
                                render={({ field: { value, onChange } }) => {
                                    return (
                                        <div className="mt-2 divide-y divide-gray-200 border-t border-b border-gray-200 dark:divide-white/10 dark:border-white/10">
                                            {sides.map((side, sideIdx) => (
                                                <div key={sideIdx} className="relative flex items-start py-4">
                                                    <div className="min-w-0 flex-1 text-sm/6">
                                                        <label htmlFor={`side-${side.id}`} className="font-medium text-gray-900 select-none dark:text-white">
                                                            {side.name}
                                                        </label>
                                                    </div>
                                                    <div className="ml-3 flex h-6 items-center">
                                                        <input
                                                            value={side.id}
                                                            checked={value ? side.id === 2 : side.id === 1}
                                                            // defaultChecked={side.id === 1}
                                                            id={`side-${side.id}`}
                                                            onChange={() => {
                                                                if (side.id === 1) {
                                                                    // setRecojo(false);
                                                                    // form.setValue('esConRecojo', false);
                                                                    // setValue('recojoPagado', false);
                                                                    onChange(false);
                                                                } else {
                                                                    // setRecojo(true);
                                                                    // form.setValue('esConRecojo', true);
                                                                    onChange(true);
                                                                }
                                                            }}
                                                            name="recojoReingreso"
                                                            type="radio"
                                                            className="relative size-4 appearance-none rounded-full border border-gray-300 bg-white before:absolute before:inset-1 before:rounded-full before:bg-white not-checked:before:hidden checked:border-lime-600 checked:bg-lime-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 disabled:border-gray-300 disabled:bg-gray-100 disabled:before:bg-gray-400 dark:border-white/10 dark:bg-white/5 dark:checked:border-lime-500 dark:checked:bg-lime-500 dark:focus-visible:outline-lime-500 dark:disabled:border-white/5 dark:disabled:bg-white/10 dark:disabled:before:bg-white/20 forced-colors:appearance-auto forced-colors:before:hidden"
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )
                                }}
                            />
                        </fieldset>

                        {
                            form.watch('recojoReingreso')
                                ?
                                <>
                                    {/*    <fieldset className='my-5'>
                                        <legend className="text-sm/6 font-semibold text-gray-900 dark:text-white">Incluye traslado al aeropuerto</legend>
                                        <Controller
                                            control={form.control}
                                            name='conTrasladoReingreso'
                                            render={({ field: { value, onChange } }) => (
                                                <Switch
                                                    name='conTrasladoReingreso'
                                                    isSelected={value}
                                                    onValueChange={(e) => {
                                                        onChange(e)
                                                    }}
                                                    color='success'
                                                    // onBeforeInput={() => <p className='text-white'>No</p>}
                                                    thumbIcon={({ isSelected }) =>
                                                        isSelected ? <CheckCircleIcon className="h-6 w-6 text-zinc-950" /> : <XCircleIcon className="h-6 w-6 text-red-500" />
                                                    }
                                                    classNames={{
                                                        label: 'text-white!'
                                                    }}
                                                >
                                                    Traslado
                                                </Switch>
                                            )}
                                        />
                                    </fieldset> */}

                                    {/*  <fieldset className='my-5'>
                                        <legend className="text-sm/6 font-semibold text-gray-900 dark:text-white">¿Solo traslado?</legend>
                                      
                                        <Controller
                                            control={form.control}
                                            name='soloTrasladoReingreso'
                                            render={({ field: { value, onChange } }) => (
                                                <Switch
                                                    name='soloTrasladoReingreso'
                                                    isSelected={value}
                                                    onValueChange={(e) => {
                                                        onChange(e)
                                                    }}
                                                    color='success'
                                                    // onBeforeInput={() => <p className='text-white'>No</p>}
                                                    thumbIcon={({ isSelected }) =>
                                                        isSelected ? <CheckCircleIcon className="h-6 w-6 text-zinc-950" /> : <XCircleIcon className="h-6 w-6 text-red-500" />
                                                    }
                                                    classNames={{
                                                        label: 'text-white!'
                                                    }}
                                                >
                                                    Solo Traslado
                                                </Switch>
                                            )}
                                        />
                                    </fieldset> */}


                                    <fieldset className='mt-5'>
                                        <legend className="text-sm/6 font-semibold text-gray-900 dark:text-white">Servicio de Recojo o Traslado</legend>
                                        <Controller
                                            name='servicioMobilidadReingreso'
                                            control={form.control}
                                            render={({ field: { value, onChange } }) => {
                                                return (
                                                    <div className="mt-2 grid grid-cols-1 gap-y-6 sm:grid-cols-3 sm:gap-x-4">
                                                        {trasladoOption.map((traslado, i) => (
                                                            <label
                                                                key={traslado.id}
                                                                aria-label={traslado.title}
                                                                aria-description={traslado.description}
                                                                className="group relative flex rounded-lg border border-gray-300 bg-white p-4 has-checked:outline-2 has-checked:-outline-offset-2 has-checked:outline-lime-400 has-focus-visible:outline-3 has-focus-visible:-outline-offset-1 has-disabled:border-gray-400 has-disabled:bg-gray-200 has-disabled:opacity-25 dark:border-white/10 dark:bg-zinc-800/50 dark:has-checked:bg-lime-500/10 dark:has-checked:outline-lime-500 dark:has-disabled:border-white/10 dark:has-disabled:bg-zinc-800"
                                                            >
                                                                <input
                                                                    value={value}
                                                                    onChange={(e) => {
                                                                        if (i === 0) {
                                                                            form.setValue('servicioMobilidadReingreso', traslado.id as 'recojo' | 'traslado' | 'ambos');
                                                                        } else if (i === 1) {
                                                                            form.setValue('servicioMobilidadReingreso', traslado.id as 'recojo' | 'traslado' | 'ambos');
                                                                        } else if (i === 2) {
                                                                            form.setValue('servicioMobilidadReingreso', traslado.id as 'recojo' | 'traslado' | 'ambos');
                                                                        }
                                                                    }}
                                                                    // defaultChecked={traslado === trasladoOption[0]}
                                                                    name="servicioMobilidadReingreso"
                                                                    type="radio"
                                                                    className="absolute inset-0 appearance-none focus:outline-none"
                                                                />
                                                                <div className="flex-1">
                                                                    <span className="block text-sm font-medium text-gray-900 dark:text-white">{traslado.title}</span>
                                                                    <span className="mt-1 block text-sm text-gray-500 dark:text-gray-400">{traslado.description}</span>
                                                                </div>
                                                                <CheckCircleIcon
                                                                    aria-hidden="true"
                                                                    className="invisible size-5 text-lime-500 group-has-checked:visible dark:text-lime-400"
                                                                />
                                                            </label>
                                                        ))}
                                                    </div>
                                                )
                                            }}
                                        />
                                    </fieldset>

                                    {/* precio recojo */}
                                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                                        <label htmlFor="precioRecojoReingreso" className="block text-sm/6 font-bold text-white">
                                            Precio recojo y/o traslado
                                        </label>
                                        <div className="flex items-center rounded-xl bg-white px-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-400">
                                            <div className="shrink-0 text-base text-zinc-950 select-none sm:text-sm/6">.s/</div>
                                            <Controller
                                                control={form.control}
                                                name='precioRecojoReingreso'
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        value={value}
                                                        onChange={(e) => onChange(Number(e.target.value))}
                                                        id="precioRecojoReingreso"
                                                        name="precioRecojoReingreso"
                                                        type="number"
                                                        step="0.1"
                                                        placeholder="0.00"
                                                        aria-describedby="price-currency"
                                                        className="block min-w-0 grow bg-white py-2 px-4 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6 rounded-xl"
                                                    />
                                                )}
                                            />
                                            <div id="price-currency" className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">
                                                SOL
                                            </div>
                                        </div>
                                        {/* </div> */}
                                    </div>

                                    {/* tipo de pago */}
                                    <div className="flex w-full flex-col flex-wrap md:flex-nowrap gap-1 pb-2">
                                        <label htmlFor="tipoPagoRecojoReingresoId" className="block text-sm/6 font-bold text-white">
                                            Seleccione el tipo de pago  <span className="text-red-500 text-xl">*</span>
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name='tipoPagoRecojoReingresoId'
                                            render={({ field: { value, onChange } }) => {
                                                return (
                                                    <div className="grid grid-cols-1">
                                                        <select
                                                            onChange={onChange}
                                                            value={value}
                                                            id="tipoPagoRecojoReingresoId"
                                                            name="tipoPagoRecojoReingresoId"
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


                                    {/* hora recojo */}
                                    <div className='flex w-full flex-wrap md:flex-nowrap gap-4'>
                                        <Controller
                                            control={form.control}
                                            name='horaRecojoReingreso'
                                            render={({ field: { value, onChange } }) => (
                                                // <DatePicker
                                                //     value={value}
                                                //     onChange={onChange}
                                                //     labelPlacement='outside'
                                                //     name='horaRecojo'
                                                //     granularity='minute'
                                                //     hideTimeZone
                                                //     // showMonthAndYearPickers
                                                //     label="Hora recojo"
                                                //     variant="bordered"
                                                //     minValue={now('America/Lima')}
                                                //     classNames={{
                                                //         label: "text-white text-sm",
                                                //         inputWrapper: "bg-white",
                                                //     }}
                                                // />
                                                <TimeInput
                                                    name='horaRecojoReingreso'
                                                    label="Hora recojo/traslado reingreso"
                                                    value={value}
                                                    onChange={onChange}
                                                    variant="bordered"
                                                    // minValue={now('America/Lima')}
                                                    labelPlacement='outside'
                                                    classNames={{
                                                        label: "text-white text-sm",
                                                        inputWrapper: "bg-white",
                                                    }}
                                                />
                                            )}
                                        />
                                        {form.formState.errors.horaRecojo && <p className="text-red-500 text-sm">{form.formState.errors.horaRecojo.message}</p>}
                                        {/* </div> */}
                                    </div>
                                    {/* observación */}
                                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                                        <label htmlFor="observacionReingreso" className="block text-sm/6 font-bold text-white">
                                            Observación
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name='observacionReingreso'
                                            render={({ field: { value, onChange } }) => (
                                                <textarea
                                                    value={value}
                                                    onChange={onChange}
                                                    id="observacionReingreso"
                                                    name="observacionReingreso"
                                                    className="block min-w-0 grow bg-white py-2 px-4 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6 rounded-xl"
                                                />
                                            )}
                                        />
                                        {/* </div> */}
                                    </div>
                                </>
                                :
                                null
                        }
                    </>
                    :
                    null
            }
        </div>
    )
}

export default FormReingreso
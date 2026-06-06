'use client';

import { getLocalTimeZone, now, parseAbsoluteToLocal, today } from '@internationalized/date'
import { addToast, cn, DateRangePicker, Input, Radio, RadioGroup, Switch, TimeInput, Tooltip } from '@heroui/react'
import { Empresa, Reserva, TipoDocumento, TipoPago } from '@/interfaces'
import { reservationStore } from '@/store/reservationStore';
import { CheckCircleIcon, ChevronDownIcon, MagnifyingGlassIcon, NoSymbolIcon, PencilIcon, PrinterIcon, UsersIcon, XCircleIcon } from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
// import type { Resolver } from 'react-hook-form';
import { CrearReservaInput, crearReservaSchema } from '@/types/crear-reserva-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';
// import z from 'zod';
import { useAction } from 'next-safe-action/hooks';
import { crearReservaAction } from '@/server/actions/crear-reservation-action';
import { useRouter, useSearchParams } from 'next/navigation';
import { Habitacion } from '@/interfaces';
import { getReservaAction } from '@/server/actions/get-reserva-action';
import Compact from '@uiw/react-color-compact';
import { Ocupacion } from '@/interfaces/ocupation';
import clsx from 'clsx';
import ModalDeleteReservation from './ModalDeleteReservation';
import { priceBaseOnDate } from '@/lib/priceBaseOnDate';
import Image from 'next/image';
import { validatCodeAction } from '@/server/actions/validate-code-for-action';
import ModalValidCode from './ModalValidCode';
import ModalRecivo from '../edit/_ui/ModalRecivo';
import { TruckIcon } from '@/components/IconRecojo';
import ModalPagarRecojo from './ModalPagarRecojo';

const sides = [
    { id: 1, name: 'Sin Recojo' },
    { id: 2, name: 'Con Recojo' },
];

// const notificationMethods = [
//     { id: 'pagado', title: 'Pagado' },
//     { id: 'falta-pagar', title: 'Falta pagar' },
// ]

export interface ReservaAux {
    estado: "no-confirmado" | "confirmado" | "confirmado-recojo" | "cancelado" | "tomado" | null;
    id: string;
    userId: string;
    color: string | null;
    habitacionId: string;
    fechaEntrada: Date;
    fechaSalida: Date;
    indice: number;
    observacion: string | null;
    adelanto: number | null;
    precioAcordado: number;
    duracion: number | null;
    pago: number;
    precioRecojo: number | null;
    precioTraslado: number | null;
    horaRecojo: Date | null;
    clienteReservanteId: string;
    tipoPagoId: string;
    comprobantePagoId: number | null;
    recojoPagado?: boolean;
    comprobantePago: {
        id: number;
        numero: string;
        createdAt: Date;
        monto: number;
        tipoComprobantePago: {
            nombre: string;
            serie: string;
        };
    } | null;
    userReservante: {
        id: string;
        name: string;
        lastname: string;
        username: string;
    };
    habitacion: {
        nombre: string | null,
        numero: number,
    };
    tipoPago: {
        nombre: string;
    };
    clienteReservante: {
        direccion: string | null;
        nombreCompleto: string;
        numeroDocumento: string;
        telefono: string;
    }
    recojo: {
        id: string;
        hora: Date;
        isPaid: boolean | null;
        isActive: boolean | null;
        precio: number;
    };

};

const FormReservation = ({ tiposDocumento, tiposPago, habitaciones, reservas, ocupacion, empresa, reserva }: { tiposDocumento: TipoDocumento[]; tiposPago: TipoPago[]; habitaciones: Habitacion[]; reservas: Reserva[]; ocupacion: Ocupacion[]; empresa?: Empresa; reserva?: ReservaAux | undefined }) => {
    const [loading, setLoading] = useState(false);
    const [currentReservation, setCurrentReservation] = useState('');
    const [open, setOpen] = useState(false);
    const [openTicketModal, setOpenTicketModal] = useState(false);
    const [openPagarRecojoModal, setOpenPagarRecojoModal] = useState(false);
    const [duracion, setDuracion] = useState(0);
    const [chargeReserva, setChargeReserva] = useState(false);
    const [isEditable, setIsEditable] = useState(false);
    const [recojo, setRecojo] = useState(false);
    const { roomNumber, cleanCurrentRoom, cleanRoomNumber, setOpenForm, cleanPrecio, currentIdRoom, precio, indice, cleanIndice } = reservationStore();
    const router = useRouter()

    const dataUnViableOcupation = ocupacion.map((ocupacion) => {
        const fechaEntrada = parseAbsoluteToLocal(new Date(ocupacion.fechaEntrada).toISOString());
        const fechaSalida = parseAbsoluteToLocal(new Date(ocupacion.fechaSalida).toISOString()).add({ days: -1 });
        return [fechaEntrada, fechaSalida]
    })

    const dataUnAvailable = reservas.map((reserva) => {
        const fechaEntrada = parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString());
        const fechaSalida = parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()).add({ days: -1 });
        return [fechaEntrada, fechaSalida]
    })
    dataUnAvailable.push(...dataUnViableOcupation);
    // const [price, setPrice] = useState(precio);
    const searchParams = useSearchParams();
    const editMode = searchParams.get('id');

    const { control, handleSubmit, watch, setValue, formState: { errors }, reset } = useForm<CrearReservaInput>({
        mode: 'onChange',
        resolver: zodResolver(crearReservaSchema),
        // resolver: zodResolver(crearReservaSchema) as unknown as Resolver<CrearReservaInput>,
        defaultValues: {
            dataRange: {
                // start: today('America/Lima').toString(),
                start: now('America/Lima'),
                // start: undefined,
                // start: parseAbsoluteToLocal(new Date().toISOString()).add({ seconds: 1 }),
                // start: today(getLocalTimeZone()).toString(),
                // end: parseAbsoluteToLocal(new Date().toISOString()).add({ seconds: 5 }),
                // end: parseAbsoluteToLocal(new Date().toISOString()).add({ seconds: 5 }),
                // end: undefined,
                end: now('America/Lima').add({ minutes: 1 }),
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
            precioHabitacion: precio,
            color: '#FFF',
            recojoPagado: false,
            tipoPagoRecojoId: '',
        }
    });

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
        if (!response) {
            setLoading(false);
            return;
        };
        setLoading(false);
        if (response.ok && response.isDNI) {
            setValue('nombreCompleto', `${response.data.nombres} ${response.data.apellidos}`);
        }
        if (response.ok && response.isRuc) {
            setValue('nombreCompleto', response.data.name);
            setValue('direccion', response.data.address || '');
        }
    };
    // formatea la fecha ingresada y la retorna en formato ISO a las 11 a.m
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
    // actualiza los datos de la reserva
    const checkReserva = async () => {
        setLoading(true);
        if (editMode) {
            setCurrentReservation(editMode);
            setChargeReserva(true);
            const { ok, data: reserva, msg } = await getReservaAction(editMode);
            setChargeReserva(false);
            if (!ok) {
                addToast({
                    title: 'Error',
                    description: msg,
                    color: 'danger',
                });
                return;
            }
            // console.log(reserva);
            if (reserva) {
                setValue('adelanto', reserva.adelanto ?? 0);
                setValue('telefono', reserva.clienteReservante.telefono);
                setValue('precioHabitacion', reserva.precioAcordado!);
                setValue('habitacionId', reserva.habitacion.id);
                setValue('tipoPagoId', reserva.tipoPagoId);
                setValue('tipoDocumentoId', reserva.clienteReservante.tipoDocumentoId);
                setValue('total', reserva.pago);
                setValue('numeroDocumento', reserva.clienteReservante.numeroDocumento);
                setValue('nombreCompleto', reserva.clienteReservante.nombreCompleto);
                setValue('precioRecojo', reserva.precioRecojo ?? 0);
                setValue('dataRange', {
                    start: parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString()),
                    end: parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()),
                });
                if (reserva.horaRecojo) setValue('horaRecojo', parseAbsoluteToLocal(new Date(reserva.horaRecojo).toISOString()));
                setValue('id', editMode);
                setValue('color', reserva.color ?? '#fff');
                setValue('duracion', reserva.duracion!);
                if (reserva?.recojo && Object.keys(reserva.recojo).length > 0) {
                    setRecojo(true);
                    setValue('esConRecojo', true);
                    // setValue('precioRecojo', reserva.recojo.precio);
                    setValue('observation', reserva.recojo.observacion);
                    setValue('recojoPagado', reserva.recojo.isPaid as boolean);
                    setValue('tipoPagoRecojoId', reserva.recojo.tipoPagoRecojoId || '');
                }

                if (reserva.duracion) setDuracion(reserva.duracion);
            }
        }
        setLoading(false);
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
    const calculatePrice = (days: number) => {
        // const totalPrice = days * watch('precioHabitacion');
        const totalPrice = days * watch('precioHabitacion') + priceBaseOnDate(watch('dataRange'), watch('precioHabitacion'))
        setValue('total', totalPrice);
    }

    const asignDateRange = (numberDays: number) => {
        // Calculate start and end dates based on number of days
        const startDate = today(getLocalTimeZone());
        const endDate = today(getLocalTimeZone());
        setDuracion(numberDays);
        setValue('dataRange', {
            start: now('America/Lima'),
            end: now('America/Lima').add({ days: numberDays }),
        });
        // calculate the new price
        calculatePrice(numberDays);
    };

    const { execute, status } = useAction(crearReservaAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Todo salio bien',
                        description: data.msg,
                        color: 'success',
                    });
                    reset();
                    cleanCurrentRoom();
                    cleanRoomNumber();
                    cleanPrecio();
                    cleanIndice();
                    router.push('/dashboard/reservas');
                } else {
                    addToast({
                        title: 'Error',
                        description: 'Error al crear la reserva',
                        color: 'danger',
                    });
                }
            }
            setLoading(false);
        },
        onError: () => {
            setLoading(false);
        }
    });

    useEffect(() => {
        if (!editMode) return;
        if (editMode) {
            checkReserva();
        }
    }, [editMode])


    const onSubmit = (data: CrearReservaInput) => {
        setLoading(true);
        const copiaData = { ...data };
        const { dataRange: { start, end }, horaRecojo } = copiaData;
        const fechaEntradaNormalized = new Date(Number(start.year), Number(start.month) - 1, Number(start.day), Number(start.hour), Number(start.minute), 0);
        const fechaSalidaNormalized = new Date(Number(end.year), Number(end.month) - 1, Number(end.day), Number(end.hour), Number(end.minute), 0);
        if (horaRecojo) {
            const fechaRecojoNormalized = new Date(Number(start.year), Number(start.month) - 1, Number(start.day), Number(horaRecojo?.hour), Number(horaRecojo?.minute), 0);
            data.horaRecojoNormlz = fechaRecojoNormalized;
        }    // console.log(data.horaRecojo);
        data.fechaEntrada = fechaEntradaNormalized;
        data.fechaSalida = fechaSalidaNormalized;
        data.indice = indice;
        data.duracion = duracion;
        // data.color = '#FF0000';
        // console.log(data);
        // setLoading(false);
        execute(data);
    };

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
            if (currentReservation.length === 0 || currentReservation === '') {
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
            }
        }
    }

    // console.log(errors);
    return (
        <>
            {loading && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md h-dvh w-dvw">
                <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-lime-400"></div>
            </div>}
            {editMode ? <ModalDeleteReservation open={open} setOpen={setOpen} currentReservation={currentReservation} setCurrentReservation={setCurrentReservation} /> : <ModalValidCode open={open} setOpen={setOpen} setIsEditable={setIsEditable} />
            }
            {editMode ? <ModalRecivo open={openTicketModal} setOpen={setOpenTicketModal} empresa={empresa!} reserva={reserva as ReservaAux} /> : null}

            {editMode && reserva && reserva.recojo && !reserva.recojoPagado ? <ModalPagarRecojo open={openPagarRecojoModal} setOpen={setOpenPagarRecojoModal} idRecojo={reserva.recojo.id} tiposPago={tiposPago} precio={reserva.recojo.precio} /> : null}

            <form onSubmit={handleSubmit(onSubmit)}>
                <div className="h-full mx-auto max-w-lg relative">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-zinc-100">
                        <Image height={0} width={0} sizes='100vw' src="/img/logo.svg" alt="" className='size-10' />
                    </div>
                    {editMode
                        ?
                        <PrinterIcon
                            className='size-8 text-white absolute top-0 right-0 cursor-pointer hover:scale-95 transition-all duration-500 hover:text-lime-400'
                            onClick={() => {
                                // TODO: Implement print functionality
                                setOpenTicketModal(true);
                            }}
                        />
                        :
                        null}
                    {editMode && reserva && !reserva.recojoPagado
                        ?
                        <Tooltip content='Pagar recojo'>
                            <div
                                className='text-white absolute top-0 w-fit cursor-pointer hover:scale-95 transition-all duration-300 hover:text-lime-400'
                                onClick={() => {
                                    setOpenPagarRecojoModal(true);
                                }}
                            >
                                <TruckIcon className='size-8' />
                            </div>
                        </Tooltip>
                        : null
                    }
                    <h1 className="text-base text-center font-semibold text-white py-5">
                        Reservando la habitación {roomNumber}
                    </h1>
                    {/* precio sugerido */}
                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2 mt-2'>
                        <label htmlFor="precioHabitacion" className="block text-sm/6 font-bold text-white">
                            Precio por noche
                        </label>
                        <div className="flex items-center rounded-xl bg-white px-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-400">
                            <div className="shrink-0 text-base text-zinc-950 select-none sm:text-sm/6">.s/</div>
                            <Controller
                                control={control}
                                name="precioHabitacion"
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        value={value}
                                        onChange={(e) => {
                                            const newValue = parseFloat(e.target.value);
                                            onChange(newValue);
                                            // Update total when price changes
                                            const range = watch('dataRange');
                                            const days = daysBetween(new Date(`${range.start.year}-${range.start.month}-${range.start.day}`), new Date(`${range.end.year}-${range.end.month}-${range.end.day}`));
                                            calculatePrice(days);
                                        }}
                                        id="precioHabitacion"
                                        name="precioHabitacion"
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

                    {/* date range picker */}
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
                                        isRequired
                                        labelPlacement='outside-top'
                                        pageBehavior="single"
                                        aria-label="Select dates"
                                        hideTimeZone
                                        granularity='minute'
                                        isDateUnavailable={(date) =>
                                            dataUnAvailable.some(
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
                                                setDuracion(days);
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
                        <label htmlFor="total" className="block text-sm/6 font-bold text-white">
                            Total a pagar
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
                        <label htmlFor="total" className="block text-sm/6 font-bold text-white">
                            Duración
                        </label>
                        <Input
                            className='dark'
                            disabled
                            type="text"
                            value={duracion.toString()}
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

                    {/* tipo de pago */}
                    <div className="flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2">
                        <label htmlFor="tipoPagoId" className="block text-sm/6 font-bold text-white">
                            Seleccione el tipo de pago  <span className="text-red-500 text-xl">*</span>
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
                    {/* adelanto */}
                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                        <label htmlFor="adelanto" className="block text-sm/6 font-bold text-white">
                            Adelanto
                        </label>
                        <div className="flex items-center rounded-xl bg-white px-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-400">
                            <div className="shrink-0 text-base text-zinc-950 select-none sm:text-sm/6">.s/</div>
                            <Controller
                                control={control}
                                name='adelanto'
                                render={({ field: { value, onChange } }) => (
                                    <input
                                        value={value}
                                        onChange={(e) => {
                                            if (watch('tipoPagoId') === '' || watch('tipoPagoId').length === 0) {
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
                                        id="adelanto"
                                        name="adelanto"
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
                    {/* tipo documento */}
                    <div className="flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2">
                        <label htmlFor="tipoDocumentoId" className="block text-sm/6 font-bold text-white">
                            Tipo de documento  <span className="text-red-500 text-xl">*</span>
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
                    {/* número de documento */}
                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                        <label htmlFor="numeroDocumento" className="block text-sm/6 font-medium text-white">
                            Número de documento <span className="text-red-500 text-xl">*</span>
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
                                onClick={async () => {
                                    if (watch('tipoDocumentoId').length === 0 || watch('tipoDocumentoId') === '') {
                                        addToast({
                                            title: 'Error',
                                            description: 'Debe seleccionar un tipo de documento antes de buscar',
                                            color: 'warning',
                                        });
                                        return;
                                    }
                                    await searchDocument(watch('tipoDocumentoId'), watch('numeroDocumento'));
                                }}
                                type="button"
                                className="flex shrink-0 items-center gap-x-1.5 rounded-r-xl bg-white px-3 py-2 text-sm font-semibold text-white outline-1 -outline-offset-1 outline-gray-700 hover:bg-gray-100 focus:relative focus:outline-2 focus:-outline-offset-2 focus:outline-lime-400"
                            >
                                <MagnifyingGlassIcon aria-hidden="true" className="-ml-0.5 size-4 text-zinc-950" />
                            </button>
                        </div>
                        {errors.numeroDocumento && <p className="text-red-500 text-sm">{errors.numeroDocumento.message}</p>}
                    </div>
                    {/* nombre completo */}
                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                        <label htmlFor="nombreCompleto" className="block text-sm/6 font-bold text-white">
                            Nombre
                        </label>
                        <Controller
                            control={control}
                            name='nombreCompleto'
                            render={({ field: { value, onChange } }) => (
                                <input
                                    value={String(value)}
                                    onChange={onChange}
                                    id="nombreCompleto"
                                    name="nombreCompleto"
                                    type="text"
                                    aria-describedby="price-currency"
                                    className="rounded-xl px-4 block min-w-0 grow bg-white py-2 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                                    title="Ingrese el nombre"
                                    placeholder="Juan Perez Paz"
                                />
                            )}
                        />
                    </div>
                    {/* dirección */}
                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                        <label htmlFor="direccion" className="block text-sm/6 font-bold text-white">
                            Dirección
                        </label>
                        <Controller
                            control={control}
                            name='direccion'
                            render={({ field: { value, onChange } }) => (
                                <input
                                    value={String(value)}
                                    onChange={onChange}
                                    id="direccion"
                                    name="direccion"
                                    type="text"
                                    aria-describedby="price-currency"
                                    className="rounded-xl px-4 block min-w-0 grow bg-white py-2 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                                    title="Ingrese la dirección"
                                    placeholder="Av. Principal 123"
                                />
                            )}
                        />
                    </div>
                    {/* teléfono */}
                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                        <label htmlFor="telefono" className="block text-sm/6 font-bold text-white">
                            Teléfono <span className="text-red-500 text-xl">*</span>
                        </label>
                        <Controller
                            control={control}
                            name='telefono'
                            render={({ field: { value, onChange } }) => (
                                <input
                                    value={String(value)}
                                    onChange={onChange}
                                    id="telefono"
                                    name="telefono"
                                    type="tel"
                                    aria-describedby="price-currency"
                                    className="rounded-xl px-4 block min-w-0 grow bg-white py-2 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                                    title="Ingrese un número de teléfono de 9 dígitos"
                                    placeholder="923456789"
                                />
                            )}
                        />
                        {errors.telefono && <p className="text-red-500 text-sm">{errors.telefono.message}</p>}
                    </div>
                    {/* color reserva */}
                    <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                        <Controller
                            control={control}
                            name='color'
                            render={({ field: { value, onChange } }) => {
                                return (
                                    <>
                                        <label htmlFor="color" className="block text-sm/6 font-bold text-white">
                                            Color
                                        </label>
                                        <Compact
                                            className='text-white font-bold'
                                            color={value}
                                            style={{
                                                backgroundColor: '#000',
                                                // color: '#FFF',
                                                // fontWeight: 'bold',
                                                // boxShadow: 'rgb(0 0 0 / 15%) 0px 0px 0px 1px, rgb(0 0 0 / 15%) 0px 8px 16px',
                                            }}
                                            onChange={(color) => onChange(color.hex)}
                                        // rectRender={(props: KeyboardEvent) => {
                                        //     console.log(props.key)
                                        //     if (props.key == 35) {
                                        //         return <button key={props.key} style={{ width: 15, height: 15, padding: 0, lineHeight: "10px" }} onClick={() => setHex(null)}>x</button>
                                        //     }
                                        // }}
                                        />
                                    </>
                                );
                            }}

                        />
                    </div>
                    <fieldset className='mt-5 bg-zinc-800 border border-dotted border-white/60 py-5 px-4 relative rounded-2xl'>
                        <legend className="text-md font-bold text-gray-900 dark:text-white absolute top-1">Agregar recojo</legend>
                        <Controller
                            control={control}
                            name='esConRecojo'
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
                                                                setRecojo(false);
                                                                setValue('esConRecojo', false);
                                                                setValue('recojoPagado', false);
                                                                onChange(false);
                                                            } else {
                                                                setRecojo(true);
                                                                setValue('esConRecojo', true);
                                                                onChange(true);
                                                            }
                                                        }}
                                                        name="plan"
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
                        recojo
                            ?
                            <>
                                {/* precio recojo */}
                                <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                                    <label htmlFor="precioRecojo" className="block text-sm/6 font-bold text-white">
                                        Precio recojo
                                    </label>
                                    <div className="flex items-center rounded-xl bg-white px-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-400">
                                        <div className="shrink-0 text-base text-zinc-950 select-none sm:text-sm/6">.s/</div>
                                        <Controller
                                            control={control}
                                            name='precioRecojo'
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    value={value}
                                                    onChange={(e) => onChange(Number(e.target.value))}
                                                    id="precioRecojo"
                                                    name="precioRecojo"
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

                                {/* pago realizado */}
                                <fieldset className='my-5'>
                                    <legend className="text-sm/6 font-semibold text-gray-900 dark:text-white">Pago realizado</legend>
                                    <p className="mt-1 text-sm/6 text-gray-600 dark:text-gray-300">¿Recibió el pago por el transporte?</p>
                                    <Controller
                                        control={control}
                                        name='recojoPagado'
                                        render={({ field: { value, onChange } }) => (
                                            <Switch
                                                name='recojoPagado'
                                                isSelected={value}
                                                onValueChange={(e) => {
                                                    // console.log(e);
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
                                                Recibí
                                            </Switch>
                                        )}
                                    />
                                </fieldset>

                                {/* tipo de pago */}
                                {watch('recojoPagado') ?
                                    < div className="flex w-full flex-col flex-wrap md:flex-nowrap gap-1 pb-2">
                                        <label htmlFor="tipoPagoRecojoId" className="block text-sm/6 font-bold text-white">
                                            Seleccione el tipo de pago  <span className="text-red-500 text-xl">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name='tipoPagoRecojoId'
                                            render={({ field: { value, onChange } }) => {
                                                return (
                                                    <div className="grid grid-cols-1">
                                                        <select
                                                            onChange={onChange}
                                                            value={value}
                                                            id="tipoPagoRecojoId"
                                                            name="tipoPagoRecojoId"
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
                                    :
                                    null
                                }

                                {/* hora recojo */}
                                <div className='flex w-full flex-wrap md:flex-nowrap gap-4'>
                                    <Controller
                                        control={control}
                                        name='horaRecojo'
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
                                                label="Hora recojo"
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
                                    {errors.horaRecojo && <p className="text-red-500 text-sm">{errors.horaRecojo.message}</p>}
                                    {/* </div> */}
                                </div>
                                {/* observación */}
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
                            </>
                            :
                            null
                    }
                </div >

                <div className="mt-5 sm:mt-6 sm:grid sm:grid-flow-row-dense py-5">
                    {/* Todo modificar el estilo de los botones para cancelar o eliminar las reservas*/}
                    {/* <button
                        type="submit"
                        // onClick={() => setOpen(false)}
                        className="inline-flex w-full justify-center rounded-md bg-lime-500 px-3 py-2 text-sm font-semibold text-white hover:bg-lime-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500 sm:col-start-2"
                    >
                        {editMode ? 'Actualizar Reserva' : 'Crear Reserva'}
                    </button> */}
                    {/* {editMode && ( */}
                    <div className='w-full flex justify-evenly'>
                        <button
                            type="button"
                            className="relative inline-flex items-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 inset-ring-1 inset-ring-gray-300 hover:bg-gray-50 focus:z-10 dark:bg-blue-500 dark:text-white dark:inset-ring-gray-700 dark:hover:bg-blue-500 cursor-pointer"
                            onClick={() => {
                                cleanCurrentRoom();
                                cleanRoomNumber();
                                cleanPrecio();
                                setOpenForm(false);
                                router.back();
                            }}
                        >
                            Cancelar
                        </button>
                        {editMode
                            ?
                            <button
                                type="button"
                                className="relative -ml-px inline-flex items-center bg-white px-3 py-2 text-sm font-semibold text-gray-900 inset-ring-1 inset-ring-gray-300 hover:bg-gray-50 focus:z-10 dark:bg-red-500 dark:text-white dark:inset-ring-gray-700 dark:hover:bg-red-600 rounded-md cursor-pointer"
                                onClick={(e) => {
                                    // enviar token al servidor para cancelar la reservacion
                                    e.preventDefault();
                                    sendVerificationCode(false);
                                }}
                            >
                                Cancelar reservación
                            </button> : null}
                        <button
                            type="submit"
                            className={clsx(
                                'relative -ml-px inline-flex items-center rounded-md px-3 py-2 text-sm font-semibold dark:text-gray-900 inset-ring-1 inset-ring-gray-300 hover:bg-gray-50 focus:z-10  dark:inset-ring-gray-700 dark:hover:bg-lime-600 cursor-pointer',
                                editMode ? 'bg-lime-500 text-white' : 'bg-lime-500 text-white'
                            )}
                        >
                            {editMode ? 'Actualizar Reserva' : 'Crear Reserva'}
                        </button>
                    </div>
                    {/* )} */}
                    {/* {!editMode && <button
                        type="button"
                        data-autofocus
                        onClick={() => {
                            cleanCurrentRoom();
                            cleanRoomNumber();
                            cleanPrecio();
                            setOpenForm(false);
                            router.back();
                        }}
                        className="mt-3 inline-flex w-full justify-center rounded-md bg-white/10 px-3 py-2 text-sm font-semibold text-white inset-ring-1 inset-ring-white/5 hover:bg-white/20 sm:col-start-1 sm:mt-0"
                    >
                        Cancel
                    </button>} */}
                </div>
            </form >
        </>
    )
}

export default FormReservation
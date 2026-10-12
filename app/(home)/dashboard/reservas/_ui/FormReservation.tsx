'use client';

import React, { FC, useEffect, useRef, useState } from 'react';
import { getLocalTimeZone, now, parseAbsoluteToLocal, today, ZonedDateTime } from '@internationalized/date';
import {
    addToast,
    cn,
    DateRangePicker,
    Input,
    Radio,
    RadioGroup,
    Switch,
    TimeInput,
    Tooltip
} from '@heroui/react';
import { Empresa, Reserva, TipoDocumento, TipoPago, Habitacion, TipoComprobante } from '@/interfaces';
import { Ocupacion } from '@/interfaces/ocupation';
import { reservationStore } from '@/store/reservationStore';
import {
    CheckCircleIcon,
    ChevronDownIcon,
    MagnifyingGlassIcon,
    // PencilIcon,
    PrinterIcon,
    // UsersIcon,
    XCircleIcon,
    CalendarDaysIcon,
    CreditCardIcon,
    // CurrencyDollarIcon,
    IdentificationIcon,
    MapPinIcon,
    PhoneIcon,
    SparklesIcon,
    LockClosedIcon,
    LockOpenIcon,
    ArrowPathIcon,
    DocumentTextIcon,
    TagIcon,
    UserIcon,
    ArrowRightIcon,
    // ShieldCheckIcon,
    // ArrowUturnLeftIcon,
    // TrashIcon,
} from '@heroicons/react/24/outline';
import { Controller, FormProvider, useForm } from 'react-hook-form';
import { CrearReservaInput, crearReservaSchema } from '@/types/crear-reserva-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';
import { useAction } from 'next-safe-action/hooks';
import { crearReservaAction } from '@/server/actions/crear-reservation-action';
import { useRouter, useSearchParams } from 'next/navigation';
import { getReservaAction } from '@/server/actions/get-reserva-action';
import Compact from '@uiw/react-color-compact';
// import clsx from 'clsx';
import ModalDeleteReservation from './ModalDeleteReservation';
import { priceBaseOnDate } from '@/lib/priceBaseOnDate';
import Image from 'next/image';
import { validatCodeAction } from '@/server/actions/validate-code-for-action';
import ModalValidCode from './ModalValidCode';
import ModalRecivo from '../edit/_ui/ModalRecivo';
import { TruckIcon } from '@/components/IconRecojo';
import ModalPagarRecojo from './ModalPagarRecojo';
import FormReingreso from './FormReingreso';
// import { useGSAP } from '@gsap/react';
// import gsap from 'gsap';

const sides = [
    { id: 1, name: 'Sin Recojo ni Traslado', desc: 'El huésped se traslada por cuenta propia' },
    { id: 2, name: 'Con Recojo y/o Traslado', desc: 'Servicio exclusivo al aeropuerto o terminal terrestre' },
];

const trasladoOption = [
    {
        id: 'recojo',
        title: 'Solo Recojo',
        description: 'Llegada desde aeropuerto o terminal hacia el hotel',
    },
    {
        id: 'traslado',
        title: 'Solo Traslado',
        description: 'Salida desde el hotel hacia aeropuerto o terminal',
    },
    {
        id: 'ambos',
        title: 'Recojo y Traslado',
        description: 'Servicio completo de ida y retorno coordinado',
    },
];

export interface ReservaAux {
    estado: "no-confirmado" | "confirmado" | "confirmado-recojo" | "cancelado" | "tomado" | "finalizado" | null;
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
    isReingreso: boolean | null;
    reingresoId: string | null;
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
        nombre: string | null;
        numero: number;
    };
    tipoPago: {
        nombre: string;
    };
    clienteReservante: {
        direccion: string | null;
        nombreCompleto: string;
        numeroDocumento: string;
        telefono: string;
    };
    recojo: {
        id: string;
        hora: Date;
        isPaid: boolean | null;
        isActive: boolean | null;
        precio: number;
    };
}

interface FormReservationProps {
    tiposDocumento: TipoDocumento[];
    tiposPago: TipoPago[];
    habitaciones: Habitacion[];
    reservas: Reserva[];
    ocupacion: Ocupacion[];
    empresa?: Empresa;
    reserva?: ReservaAux | undefined;
    roomId?: string;
    tiposComprobantePago: TipoComprobante[];
}

const FormReservation: FC<FormReservationProps> = ({
    tiposDocumento,
    tiposPago,
    habitaciones,
    reservas,
    ocupacion,
    empresa,
    reserva,
    roomId,
    tiposComprobantePago,
}) => {
    const containerRef = useRef<HTMLFormElement>(null);
    const [loading, setLoading] = useState(false);
    const [searchingDoc, setSearchingDoc] = useState(false);
    const [currentReservation, setCurrentReservation] = useState('');
    const [open, setOpen] = useState(false);
    const [openTicketModal, setOpenTicketModal] = useState(false);
    const [openPagarRecojoModal, setOpenPagarRecojoModal] = useState(false);
    const [duracion, setDuracion] = useState(0);
    const [duracionReingreso, setDuracionReingreso] = useState(0);
    const [chargeReserva, setChargeReserva] = useState(false);
    const [isEditable, setIsEditable] = useState(false);
    const [recojo, setRecojo] = useState(false);

    const {
        roomNumber,
        cleanCurrentRoom,
        cleanRoomNumber,
        setOpenForm,
        cleanPrecio,
        currentIdRoom,
        precio,
        indice,
        cleanIndice,
    } = reservationStore();

    const router = useRouter();
    const searchParams = useSearchParams();
    const editMode = searchParams.get('id');

    // Elite GSAP Choreography (fluid mass entrance)
    // useGSAP(() => {
    //     if (!containerRef.current) return;
    //     gsap.from('.doppel-card', {
    //         opacity: 0,
    //         y: 32,
    //         duration: 0.75,
    //         stagger: 0.09,
    //         ease: 'power3.out',
    //         clearProps: 'all',
    //     });
    // }, { scope: containerRef });
    const dataUnViableOcupation = ocupacion.map((item) => {
        const fechaEntrada = parseAbsoluteToLocal(new Date(item.fechaEntrada).toISOString());
        const fechaSalida = parseAbsoluteToLocal(new Date(item.fechaSalida).toISOString()).add({ days: -1 });
        return [fechaEntrada, fechaSalida];
    });

    const dataUnAvailable = reservas.map((item) => {
        const fechaEntrada = parseAbsoluteToLocal(new Date(item.fechaEntrada).toISOString());
        const fechaSalida = parseAbsoluteToLocal(new Date(item.fechaSalida).toISOString()).add({ days: -1 });
        return [fechaEntrada, fechaSalida];
    });
    dataUnAvailable.push(...dataUnViableOcupation);

    const form = useForm<CrearReservaInput>({
        mode: 'onChange',
        resolver: zodResolver(crearReservaSchema),
        defaultValues: {
            dataRange: {
                start: now('America/Lima'),
                end: now('America/Lima').add({ minutes: 1 }),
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
            horaRecojo: undefined,
            precioHabitacion: precio,
            servicioMobilidad: undefined,
            color: '#10b981',
            tipoPagoRecojoId: '',
            esConReingreso: false,
            totalReingreso: 0,
            precioHabitacionReingreso: 0,
            dataRangeReingreso: {
                start: now('America/Lima'),
                end: now('America/Lima').add({ minutes: 1 }),
            },
            adelantoReingreso: 0,
            precioRecojoReingreso: 0,
            observacionReingreso: '',
            tipoPagoRecojoReingresoId: '',
            servicioMobilidadReingreso: undefined,
            comprobantePagoId: tiposComprobantePago.find((t) => t.nombre.toLowerCase().includes('ticket'))?.id.toString() || tiposComprobantePago[0].id.toString(),
        },
    });

    const CustomRadio = (props: React.ComponentProps<typeof Radio>) => {
        const { children, ...otherProps } = props;
        return (
            <Radio
                {...otherProps}
                classNames={{
                    base: cn(
                        "flex-none m-0 h-8.5 px-3.5 bg-slate-900/90 hover:bg-slate-800/90 items-center justify-center transition-all duration-200 ease-out",
                        "cursor-pointer rounded-xl border border-slate-700/60 text-slate-200 hover:text-white hover:border-lime-500/40 shadow-xs active:scale-95 select-none",
                        "data-[selected=true]:border-lime-300 data-[selected=true]:bg-linear-to-r data-[selected=true]:from-lime-400 data-[selected=true]:via-emerald-400 data-[selected=true]:to-teal-400 data-[selected=true]:text-slate-950 data-[selected=true]:font-extrabold data-[selected=true]:shadow-[0_4px_16px_rgba(132,204,22,0.4)] data-[selected=true]:scale-[1.02]",
                        "data-[disabled=true]:opacity-40 data-[disabled=true]:cursor-not-allowed data-[disabled=true]:hover:bg-slate-900/90 data-[disabled=true]:hover:border-slate-700/60 data-[disabled=true]:hover:text-slate-200 data-[disabled=true]:active:scale-100"
                    ),
                    label: "text-xs font-bold tracking-tight select-none",
                    labelWrapper: "px-0.5 m-0",
                    wrapper: "hidden",
                }}
            >
                {children}
            </Radio>
        );
    };

    const searchDocument = async (tipo: string, numero: string) => {
        setSearchingDoc(true);
        try {
            const response = await getInfoDocumento(tipo, numero);
            if (!response) {
                setSearchingDoc(false);
                return;
            }
            if (response.ok && response.isDNI) {
                form.setValue('nombreCompleto', `${response.data.nombres} ${response.data.apellidos}`, { shouldValidate: true });
                addToast({
                    title: 'DNI Verificado',
                    description: `${response.data.nombres} ${response.data.apellidos}`,
                    color: 'success',
                });
            } else if (response.ok && response.isRuc) {
                form.setValue('nombreCompleto', response.data.name, { shouldValidate: true });
                form.setValue('direccion', response.data.address || '', { shouldValidate: true });
                addToast({
                    title: 'RUC Verificado',
                    description: response.data.name,
                    color: 'success',
                });
            } else if (response.ok && response.isCurrent) {
                form.setValue('nombreCompleto', response.data.nombreCompleto, { shouldValidate: true });
                form.setValue('direccion', response.data.direccion || '', { shouldValidate: true });
                form.setValue('email', response.data.email || '', { shouldValidate: true });
                form.setValue('telefono', response.data.telefono || '', { shouldValidate: true });
                addToast({
                    title: 'Huésped Habitual Reconocido',
                    description: response.data.nombreCompleto,
                    color: 'success',
                });
            } else {
                addToast({
                    title: 'Búsqueda finalizada',
                    description: 'No se encontraron datos automáticos para este documento.',
                    color: 'default',
                });
            }
        } catch {
            addToast({
                title: 'Error de conexión',
                description: 'No se pudo consultar el servicio de documentos.',
                color: 'danger',
            });
        } finally {
            setSearchingDoc(false);
        }
    };

    const checkReserva = async () => {
        setLoading(true);
        if (editMode) {
            setCurrentReservation(editMode);
            setChargeReserva(true);
            const { ok, data: reservaData, msg } = await getReservaAction(editMode);
            console.log(reservaData);
            setChargeReserva(false);
            if (!ok) {
                addToast({
                    title: 'Error',
                    description: msg,
                    color: 'danger',
                });
                setLoading(false);
                return;
            }
            if (reservaData) {
                form.setValue('adelanto', reservaData.adelanto ?? 0);
                form.setValue('telefono', reservaData.clienteReservante.telefono);
                form.setValue('precioHabitacion', reservaData.precioAcordado!);
                form.setValue('habitacionId', reservaData.habitacion.id);
                form.setValue('tipoPagoId', reservaData.tipoPagoId);
                form.setValue('tipoDocumentoId', reservaData.clienteReservante.tipoDocumentoId);
                form.setValue('total', reservaData.pago);
                form.setValue('numeroDocumento', reservaData.clienteReservante.numeroDocumento);
                form.setValue('nombreCompleto', reservaData.clienteReservante.nombreCompleto);
                form.setValue('precioRecojo', reservaData.precioRecojo ?? 0);
                form.setValue('dataRange', {
                    start: parseAbsoluteToLocal(new Date(reservaData.fechaEntrada).toISOString()),
                    end: parseAbsoluteToLocal(new Date(reservaData.fechaSalida).toISOString()),
                });
                if (reservaData.horaRecojo) {
                    form.setValue('horaRecojo', parseAbsoluteToLocal(new Date(reservaData.horaRecojo).toISOString()));
                }
                form.setValue('id', editMode);
                form.setValue('color', reservaData.color ?? '#10b981');
                form.setValue('duracion', reservaData.duracion!);
                if (reservaData?.recojo && Object.keys(reservaData.recojo).length > 0) {
                    setRecojo(true);
                    form.setValue('esConRecojo', true);
                    if (reservaData.reingresoId !== '') {
                        form.setValue('esConReingreso', true);
                    }
                    form.setValue(
                        'servicioMobilidad',
                        reservaData.recojo.esSoloTraslado
                            ? 'traslado'
                            : reservaData.recojo.traslado
                                ? 'ambos'
                                : 'recojo'
                    );
                    form.setValue('observation', reservaData.recojo.observacion);
                    form.setValue('tipoPagoRecojoId', reservaData.recojo.tipoPagoRecojoId || '');
                    form.setValue('conTraslado', reservaData.recojo.traslado || false);
                }
                // if (reservaData.comprobantePagoId) {
                form.setValue('comprobantePagoId', reservaData.comprobantePago ? reservaData.comprobantePago.tipoComprobantePago.id.toString() : '');
                // }
                if (reservaData.duracion) setDuracion(reservaData.duracion);
            }
        }
        setLoading(false);
    };

    const daysBetween = (date1: Date, date2: Date) => {
        const ONE_DAY_MS = 1000 * 60 * 60 * 24;
        const differenceMs = Math.abs(+date1 - +date2);
        return Math.round(differenceMs / ONE_DAY_MS);
    };

    const calculatePrice = (days: number) => {
        const totalPrice =
            days * form.watch('precioHabitacion') +
            priceBaseOnDate(form.watch('dataRange'), form.watch('precioHabitacion'));
        form.setValue('total', totalPrice);
    };

    const asignDateRange = (numberDays: number) => {
        setDuracion(numberDays);
        form.setValue('dataRange', {
            start: now('America/Lima'),
            end: now('America/Lima').add({ days: numberDays }),
        });
        calculatePrice(numberDays);
    };

    const { execute } = useAction(crearReservaAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Operación Exitosa',
                        description: data.msg,
                        color: 'success',
                    });
                    form.reset();
                    cleanCurrentRoom();
                    cleanRoomNumber();
                    cleanPrecio();
                    cleanIndice();
                    router.push('/dashboard/reservas');
                } else {
                    addToast({
                        title: 'Error',
                        description: 'Error al procesar la reserva',
                        color: 'danger',
                    });
                }
            }
            setLoading(false);
        },
        onError: () => {
            setLoading(false);
        },
    });

    useEffect(() => {
        if (!editMode) return;
        checkReserva();
    }, [editMode]);

    // useEffect(() => {
    //     if (!editMode && tiposComprobantePago && tiposComprobantePago.length > 0) {
    //         const currentVal = form.getValues('comprobantePagoId');
    //         if (!currentVal) {
    //             const ticket = tiposComprobantePago.find((t) => t.nombre.toLowerCase().includes('ticket'));
    //             const defaultId = ticket ? ticket.id.toString() : tiposComprobantePago[0].id.toString();
    //             form.setValue('comprobantePagoId', defaultId);
    //         }
    //     }
    // }, [tiposComprobantePago, editMode, form]);

    // habilitar estas lineas si quieres que se bloqueen las fechas que ya se han seleccionado en form reingreso
    // useEffect(() => {
    //     if (!roomId) return;
    //     const { unsubscribe } = form.watch((value, { name, type }) => {
    //         if (name === 'dataRange') {
    //             console.log(value.dataRange);
    //             const start = value.dataRange?.start;
    //             const end = value.dataRange?.end !== undefined ? value.dataRange.end : null;
    //             if (start && end) {
    //                 dataUnAvailable.push([start, (end as any).add({ days: -1 })]);
    //             }
    //         }
    //     })
    //     return () => {
    //         unsubscribe();
    //     }
    // }, [form.watch]);

    const onSubmit = (data: CrearReservaInput) => {
        setLoading(true);
        const copiaData = { ...data };
        const {
            dataRange: { start, end },
            horaRecojo,
            dataRangeReingreso,
            horaRecojoReingreso,
        } = copiaData;

        const fechaEntradaNormalized = new Date(
            Number(start.year),
            Number(start.month) - 1,
            Number(start.day),
            Number(start.hour),
            Number(start.minute),
            0
        );
        const fechaSalidaNormalized = new Date(
            Number(end.year),
            Number(end.month) - 1,
            Number(end.day),
            Number(end.hour),
            Number(end.minute),
            0
        );

        if (horaRecojo) {
            const fechaRecojoNormalized = new Date(
                Number(start.year),
                Number(start.month) - 1,
                Number(start.day),
                Number(horaRecojo?.hour),
                Number(horaRecojo?.minute),
                0
            );
            data.horaRecojoNormlz = fechaRecojoNormalized;
        }

        if (copiaData.esConReingreso) {
            data.fechaEntradaReingreso = new Date(
                Number(dataRangeReingreso?.start.year),
                Number(dataRangeReingreso?.start.month) - 1,
                Number(dataRangeReingreso?.start.day),
                Number(dataRangeReingreso?.start.hour),
                Number(dataRangeReingreso?.start.minute),
                0
            );
            data.fechaSalidaReingreso = new Date(
                Number(dataRangeReingreso?.end.year),
                Number(dataRangeReingreso?.end.month) - 1,
                Number(dataRangeReingreso?.end.day),
                Number(dataRangeReingreso?.end.hour),
                Number(dataRangeReingreso?.end.minute),
                0
            );
            if (horaRecojoReingreso) {
                const horaRecojoReingresoNormalized = new Date(
                    Number(dataRangeReingreso?.start.year),
                    Number(dataRangeReingreso?.start.month) - 1,
                    Number(dataRangeReingreso?.start.day),
                    Number(horaRecojoReingreso?.hour),
                    Number(horaRecojoReingreso?.minute),
                    0
                );
                data.horaRecojoReingresoNormlz = horaRecojoReingresoNormalized;
            }
            data.duracionReingreso = duracionReingreso;
        }

        data.fechaEntrada = fechaEntradaNormalized;
        data.fechaSalida = fechaSalidaNormalized;
        data.indice = indice;
        data.duracion = duracion;
        execute(data);
    };

    const sendVerificationCode = async (isPrice: boolean) => {
        if (isPrice) {
            setLoading(true);
            const result = await validatCodeAction('send');
            setLoading(false);
            if (result.ok && result.type === 'send') {
                addToast({
                    title: 'Código enviado',
                    description: result.msg,
                    color: 'secondary',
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
                    title: 'Código enviado',
                    description: result.msg,
                    color: 'secondary',
                });
                setOpen(true);
            }
        }
    };

    // Live financial computations
    const watchedTotal = form.watch('total') || 0;
    const watchedAdelanto = form.watch('adelanto') || 0;
    const watchedRecojoPrecio = form.watch('esConRecojo') ? form.watch('precioRecojo') || 0 : 0;
    const grandTotal = Number(watchedTotal) + Number(watchedRecojoPrecio);
    const balancePending = Math.max(0, grandTotal - Number(watchedAdelanto));
    const currentColor = form.watch('color') || '#10b981';

    return (
        <FormProvider {...form}>
            {loading && (
                <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-zinc-950/80 backdrop-blur-2xl transition-all duration-500">
                    <div className="relative flex items-center justify-center">
                        <div className="absolute h-24 w-24 rounded-full border-2 border-lime-400/20 animate-ping" />
                        <div className="h-16 w-16 rounded-full border-2 border-lime-400 border-t-transparent animate-spin" />
                    </div>
                    <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-lime-400 uppercase">
                        Sincronizando información...
                    </p>
                </div>
            )}

            {editMode ? (
                <ModalDeleteReservation
                    open={open}
                    setOpen={setOpen}
                    currentReservation={currentReservation}
                    setCurrentReservation={setCurrentReservation}
                />
            ) : (
                <ModalValidCode open={open} setOpen={setOpen} setIsEditable={setIsEditable} />
            )}

            {editMode && reserva && reserva.comprobantePago && (
                <ModalRecivo
                    open={openTicketModal}
                    setOpen={setOpenTicketModal}
                    empresa={empresa!}
                    reserva={reserva as ReservaAux}
                />
            )}

            {editMode && reserva && reserva.recojo && !reserva.recojoPagado ? (
                <ModalPagarRecojo
                    open={openPagarRecojoModal}
                    setOpen={setOpenPagarRecojoModal}
                    idRecojo={reserva.recojo.id}
                    tiposPago={tiposPago}
                    precio={reserva.recojo.precio}
                />
            ) : null}

            <main className="overflow-x-hidden w-full max-w-full">
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    ref={containerRef}
                    className="w-full max-w-6xl mx-auto space-y-6"
                >
                    {/* HERO CHAPTER: DOUBLE-BEZEL MACHINE-FINISHED CONTAINER */}
                    <div className="doppel-card rounded-4xl bg-white/3 p-1.5 ring-1 ring-white/8 shadow-2xl backdrop-blur-2xl">
                        <div className="relative overflow-hidden rounded-[calc(2rem-0.375rem)] bg-linear-to-br from-zinc-900/95 via-zinc-900/80 to-zinc-950 p-6 md:p-8 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                            <div className="absolute top-0 right-0 -mr-20 -mt-20 h-64 w-64 rounded-full bg-lime-400/10 blur-3xl pointer-events-none" />
                            <div className="absolute bottom-0 left-0 -ml-20 -mb-20 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />

                            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                                <div className="flex items-center gap-5">
                                    <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-zinc-950 border border-white/10 shadow-inner group">
                                        <div
                                            className="absolute inset-0 rounded-2xl opacity-40 blur-md transition-opacity duration-500 group-hover:opacity-100"
                                            style={{ backgroundColor: currentColor }}
                                        />
                                        <Image
                                            height={36}
                                            width={36}
                                            src="/img/logo.svg"
                                            alt="Logo"
                                            className="relative z-10 h-9 w-9 object-contain"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3 py-0.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-lime-400 border border-lime-400/20">
                                            <SparklesIcon className="h-3 w-3" />
                                            <span>{editMode ? 'Gestión de Reserva' : 'Nueva Reservación'}</span>
                                        </div>
                                        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white max-w-3xl">
                                            Habitación {roomNumber || roomId || 'Principal'}
                                        </h1>
                                        <p className="text-xs sm:text-sm text-zinc-400">
                                            Configure periodo de hospedaje, perfil del huésped y servicios adicionales.
                                        </p>
                                    </div>
                                </div>

                                {/* Header Island Action Bar */}
                                <div className="flex items-center gap-3 self-end md:self-center">
                                    {editMode && reserva && reserva.comprobantePago && (
                                        <Tooltip content="Imprimir Comprobante" placement="bottom">
                                            <button
                                                type="button"
                                                onClick={() => setOpenTicketModal(true)}
                                                className="group flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800/80 border border-white/10 text-zinc-300 hover:text-lime-400 hover:border-lime-400/40 hover:bg-zinc-800 transition-all duration-300 shadow-md cursor-pointer"
                                            >
                                                <PrinterIcon className="h-4.5 w-4.5 transition-transform duration-300 group-hover:scale-110" />
                                            </button>
                                        </Tooltip>
                                    )}

                                    {editMode && reserva && !reserva.recojoPagado && reserva.recojo !== null ? (
                                        <Tooltip content="Registrar Pago de Movilidad" placement="bottom">
                                            <button
                                                type="button"
                                                onClick={() => setOpenPagarRecojoModal(true)}
                                                className="group flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition-all duration-300 shadow-md cursor-pointer"
                                            >
                                                <TruckIcon className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
                                            </button>
                                        </Tooltip>
                                    ) : null}

                                    <div className="flex items-center gap-2 rounded-xl bg-zinc-950/80 border border-white/10 px-3 py-2">
                                        <span
                                            className="h-3 w-3 rounded-full shadow-sm"
                                            style={{ backgroundColor: currentColor }}
                                        />
                                        <span className="text-[11px] font-mono font-medium text-zinc-300">
                                            {currentColor.toUpperCase()}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ASYMMETRICAL BENTO GRID WITH DOUBLE-BEZEL ARCHITECTURE */}
                    <div className="grid grid-cols-12 gap-6 grid-flow-dense">
                        {/* BENTO 1: STAY CALENDAR & DURATION (7 cols) */}
                        <div className="doppel-card col-span-12 lg:col-span-7 rounded-4xl bg-white/3 p-1.5 ring-1 ring-white/8 shadow-xl backdrop-blur-xl">
                            <div className="flex h-full flex-col justify-between rounded-[calc(2rem-0.375rem)] bg-zinc-900/90 p-6 md:p-7 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                                <div>
                                    <div className="flex items-center justify-between pb-5 border-b border-white/10">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-400/10 border border-lime-400/20 text-lime-400">
                                                <CalendarDaysIcon className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-semibold tracking-[0.15em] uppercase text-lime-400">
                                                    Cronograma
                                                </div>
                                                <h2 className="text-base font-bold text-white tracking-wide">
                                                    Fechas de Estadía
                                                </h2>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5 rounded-full bg-zinc-950 border border-white/10 px-3 py-1 text-xs font-semibold text-zinc-200">
                                            <span className="text-lime-400 font-black text-sm">{duracion}</span>
                                            <span className="text-zinc-400">noches</span>
                                        </div>
                                    </div>

                                    {/* Tariff & Price Matrix */}
                                    <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="rounded-2xl bg-zinc-950/60 border border-white/5 p-4">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                                    Tarifa por Noche
                                                </span>
                                                {!isEditable ? (
                                                    <Tooltip content="Desbloquear edición con código">
                                                        <button
                                                            type="button"
                                                            onClick={(e) => {
                                                                e.preventDefault();
                                                                sendVerificationCode(true);
                                                            }}
                                                            className="flex items-center gap-1 text-[10px] font-medium text-amber-400 hover:text-amber-300 transition-colors"
                                                        >
                                                            <LockClosedIcon className="h-3 w-3" />
                                                            <span>Bloqueado</span>
                                                        </button>
                                                    </Tooltip>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-lime-400">
                                                        <LockOpenIcon className="h-3 w-3" />
                                                        <span>Editable</span>
                                                    </span>
                                                )}
                                            </div>

                                            <div className="mt-2.5 flex items-center gap-2">
                                                <span className="text-sm font-bold text-zinc-500">S/</span>
                                                <Controller
                                                    control={form.control}
                                                    name="precioHabitacion"
                                                    render={({ field: { value, onChange } }) => (
                                                        <input
                                                            value={value}
                                                            onChange={(e) => {
                                                                const newValue = parseFloat(e.target.value) || 0;
                                                                onChange(newValue);
                                                                const range = form.watch('dataRange');
                                                                if (range?.start && range?.end) {
                                                                    const days = daysBetween(
                                                                        new Date(
                                                                            `${range.start.year}-${range.start.month}-${range.start.day}`
                                                                        ),
                                                                        new Date(
                                                                            `${range.end.year}-${range.end.month}-${range.end.day}`
                                                                        )
                                                                    );
                                                                    calculatePrice(days);
                                                                }
                                                            }}
                                                            id="precioHabitacion"
                                                            type="number"
                                                            step="0.1"
                                                            min="0"
                                                            readOnly={!isEditable}
                                                            placeholder="0.00"
                                                            className={cn(
                                                                "w-full bg-transparent text-xl font-black text-white focus:outline-none placeholder:text-zinc-600",
                                                                !isEditable && "cursor-not-allowed opacity-80"
                                                            )}
                                                        />
                                                    )}
                                                />
                                            </div>
                                        </div>

                                        <div className="rounded-2xl bg-zinc-950/60 border border-white/5 p-4 flex flex-col justify-between">
                                            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                                Subtotal Hospedaje
                                            </span>
                                            <div className="flex items-baseline gap-1 mt-2">
                                                <span className="text-xs font-bold text-zinc-500">S/</span>
                                                <span className="text-2xl font-black text-lime-400 tracking-tight">
                                                    {Number(watchedTotal).toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Date Range Picker with Luxury Shortcuts */}
                                    <div className="mt-5 space-y-3">
                                        <div className="flex items-center justify-between">
                                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                                                Periodo de Hospedaje <span className="text-lime-400">*</span>
                                            </label>
                                            <span className="text-[10px] text-zinc-400 font-mono">
                                                Zona Horaria: Lima (UTC-5)
                                            </span>
                                        </div>

                                        <Controller
                                            control={form.control}
                                            name="dataRange"
                                            rules={{ required: true }}
                                            render={({ field: { value, onChange } }) => (
                                                <div className="space-y-3">
                                                    <DateRangePicker
                                                        className="dark w-full"
                                                        value={value}
                                                        labelPlacement="outside-top"
                                                        pageBehavior="single"
                                                        aria-label="Seleccionar fechas"
                                                        hideTimeZone
                                                        granularity="minute"
                                                        isDateUnavailable={(date) =>
                                                            dataUnAvailable.some(
                                                                (interval) =>
                                                                    date.compare(interval[0]) >= 0 &&
                                                                    date.compare(interval[1]) <= 0
                                                            )
                                                        }
                                                        onChange={(range) => {
                                                            if (range && range.start && range.end) {
                                                                onChange({
                                                                    start: range.start || '',
                                                                    end: range.end || '',
                                                                });
                                                                const days = daysBetween(
                                                                    new Date(
                                                                        `${range.start.year}-${range.start.month}-${range.start.day}`
                                                                    ),
                                                                    new Date(
                                                                        `${range.end.year}-${range.end.month}-${range.end.day}`
                                                                    )
                                                                );
                                                                setDuracion(days);
                                                                calculatePrice(days);
                                                            }
                                                        }}
                                                        classNames={{
                                                            label: "hidden",
                                                            inputWrapper: "!bg-slate-900 border border-slate-700/80 !text-white hover:border-slate-600 focus-within:!border-lime-500 focus-within:!ring-1 text-black rounded-xl [&_*]:!text-white [&_span]:!text-white",
                                                            innerWrapper: "!text-white [&_*]:!text-white",
                                                            segment: "!text-white font-medium [&_*]:!text-white",
                                                            separator: "!text-white font-bold [&_*]:!text-white",
                                                            timeInputWrapper: "w-full pt-3 pb-2 px-2 border-t border-zinc-200 mt-2 grid grid-cols-2 gap-4 items-stretch",
                                                        }}
                                                        timeInputProps={{
                                                            labelPlacement: "outside",
                                                            classNames: {
                                                                base: "!flex !flex-col justify-between gap-1 bg-zinc-100/90 border border-zinc-200 p-2.5 rounded-xl transition-all w-full shadow-xs",
                                                                label: "!text-zinc-700 text-[11px] font-bold uppercase tracking-wider select-none whitespace-nowrap mb-0 flex items-center gap-1.5",
                                                                inputWrapper:
                                                                    "!bg-white !border !border-zinc-300 hover:!border-lime-500 focus-within:!border-lime-500 focus-within:!ring-1 focus-within:!ring-lime-500/30 rounded-lg h-9 px-2.5 w-full transition-all flex items-center justify-center shadow-xs !text-zinc-950",
                                                                input: "!text-zinc-950 font-mono font-bold text-xs sm:text-sm flex items-center justify-center w-full whitespace-nowrap",
                                                                innerWrapper: "!text-zinc-950 gap-1 justify-center items-center w-full",
                                                                segment:
                                                                    "!text-zinc-950 data-[editable=true]:!text-zinc-950 data-[placeholder=true]:!text-zinc-400 font-mono font-bold text-xs sm:text-sm px-1 py-0.5 rounded focus:!bg-lime-400 focus:!text-zinc-950 whitespace-nowrap transition-colors",
                                                            },
                                                        }}
                                                        minValue={today('America/Lima')}
                                                        visibleMonths={2}
                                                        CalendarBottomContent={
                                                            <RadioGroup
                                                                onChange={(e) =>
                                                                    asignDateRange(Number(e.target.value))
                                                                }
                                                                aria-label="Accesos directos de estadia"
                                                                classNames={{
                                                                    base: "w-full pt-2 pb-1 border-t border-slate-800/80 mt-2 [&_*]:!text-white",
                                                                    wrapper:
                                                                        "-my-1 py-1 px-2 gap-2 flex-nowrap overflow-x-auto bg-slate-950/90 p-1.5 rounded-2xl border border-lime-500/30 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.6)]",
                                                                }}
                                                                defaultValue="exact_dates"
                                                                orientation="horizontal"
                                                            >
                                                                <CustomRadio value="exact_dates" isDisabled>Personalizada</CustomRadio>
                                                                <CustomRadio value="1">1 día</CustomRadio>
                                                                <CustomRadio value="2">2 días</CustomRadio>
                                                                <CustomRadio value="3">3 días</CustomRadio>
                                                                <CustomRadio value="7">7 días</CustomRadio>
                                                                <CustomRadio value="14">14 días</CustomRadio>
                                                            </RadioGroup>
                                                        }
                                                    />

                                                    {/* Live Visual Date & Hour Confirmation Matrix */}
                                                    {value?.start && value?.end && (
                                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                                            <div className="flex items-center gap-2.5 rounded-xl bg-zinc-950/80 border border-white/10 px-3.5 py-2">
                                                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                                                                    IN
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <div className="text-[10px] uppercase font-semibold text-zinc-400 tracking-wider">
                                                                        Check-in
                                                                    </div>
                                                                    <div className="text-xs font-mono font-bold text-zinc-100 truncate">
                                                                        {String(value.start.day).padStart(2, '0')}/
                                                                        {String(value.start.month).padStart(2, '0')}/
                                                                        {value.start.year} • {String(value.start.hour || 0).padStart(2, '0')}:{String(value.start.minute || 0).padStart(2, '0')} hrs
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="flex items-center gap-2.5 rounded-xl bg-zinc-950/80 border border-white/10 px-3.5 py-2">
                                                                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-lime-500/10 text-lime-400 border border-lime-500/20 text-xs font-bold">
                                                                    OUT
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <div className="text-[10px] uppercase font-semibold text-zinc-400 tracking-wider">
                                                                        Check-out
                                                                    </div>
                                                                    <div className="text-xs font-mono font-bold text-zinc-100 truncate">
                                                                        {String(value.end.day).padStart(2, '0')}/
                                                                        {String(value.end.month).padStart(2, '0')}/
                                                                        {value.end.year} • {String(value.end.hour || 0).padStart(2, '0')}:{String(value.end.minute || 0).padStart(2, '0')} hrs
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* BENTO 2: GUEST PROFILE & IDENTIFICATION (5 cols) */}
                        <div className="doppel-card col-span-12 lg:col-span-5 rounded-4xl bg-white/3 p-1.5 ring-1 ring-white/8 shadow-xl backdrop-blur-xl">
                            <div className="flex h-full flex-col justify-between rounded-[calc(2rem-0.375rem)] bg-zinc-900/90 p-6 md:p-7 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                                <div>
                                    <div className="flex items-center justify-between pb-5 border-b border-white/10">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                                                <IdentificationIcon className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-semibold tracking-[0.15em] uppercase text-cyan-400">
                                                    Huésped
                                                </div>
                                                <h2 className="text-base font-bold text-white tracking-wide">
                                                    Datos de Contacto
                                                </h2>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-5 space-y-4">
                                        {/* Doc Type & Search Input */}
                                        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                                            <div className="sm:col-span-2">
                                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                    Tipo Doc <span className="text-red-400">*</span>
                                                </label>
                                                <Controller
                                                    control={form.control}
                                                    name="tipoDocumentoId"
                                                    render={({ field: { value, onChange } }) => (
                                                        <div className="relative">
                                                            <select
                                                                value={value}
                                                                onChange={onChange}
                                                                className="w-full appearance-none rounded-xl bg-zinc-950/80 border border-white/10 px-3 py-2.5 text-xs sm:text-sm font-medium text-white hover:border-zinc-700 focus:border-lime-400 focus:outline-none transition-all cursor-pointer"
                                                            >
                                                                <option value="" className="bg-zinc-900 text-zinc-400">
                                                                    Tipo
                                                                </option>
                                                                {tiposDocumento.map((tipo) => (
                                                                    <option
                                                                        key={tipo.id}
                                                                        value={tipo.id}
                                                                        className="bg-zinc-900 text-white"
                                                                    >
                                                                        {tipo.nombre}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                            <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                                                        </div>
                                                    )}
                                                />
                                            </div>

                                            <div className="sm:col-span-3">
                                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                    N° Documento <span className="text-red-400">*</span>
                                                </label>
                                                <div className="relative flex rounded-xl border border-white/10 bg-zinc-950/80 focus-within:border-lime-400 transition-all">
                                                    <Controller
                                                        control={form.control}
                                                        name="numeroDocumento"
                                                        render={({ field: { value, onChange } }) => (
                                                            <input
                                                                value={value}
                                                                onChange={(v) => {
                                                                    if (form.watch('tipoDocumentoId') === '') {
                                                                        addToast({
                                                                            title: 'Documento Requerido',
                                                                            description:
                                                                                'Seleccione primero el tipo de documento.',
                                                                            color: 'warning',
                                                                        });
                                                                        onChange('');
                                                                        return;
                                                                    }
                                                                    onChange(v.target.value);
                                                                }}
                                                                id="numeroDocumento"
                                                                type="text"
                                                                placeholder="N° Identificación"
                                                                className="w-full bg-transparent py-2.5 pl-3 pr-2 text-xs sm:text-sm font-medium text-white placeholder:text-zinc-600 focus:outline-none"
                                                            />
                                                        )}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={async () => {
                                                            const tipoDoc = form.watch('tipoDocumentoId');
                                                            const numDoc = form.watch('numeroDocumento');
                                                            if (!tipoDoc || tipoDoc === '') {
                                                                addToast({
                                                                    title: 'Atención',
                                                                    description: 'Seleccione un tipo de documento.',
                                                                    color: 'warning',
                                                                });
                                                                return;
                                                            }
                                                            if (!numDoc || numDoc.trim() === '') {
                                                                addToast({
                                                                    title: 'Atención',
                                                                    description: 'Ingrese el número de documento.',
                                                                    color: 'warning',
                                                                });
                                                                return;
                                                            }
                                                            await searchDocument(tipoDoc, numDoc);
                                                        }}
                                                        disabled={searchingDoc}
                                                        className="flex items-center justify-center px-3 text-zinc-400 hover:text-lime-400 transition-colors disabled:opacity-50"
                                                    >
                                                        {searchingDoc ? (
                                                            <ArrowPathIcon className="h-4 w-4 animate-spin text-lime-400" />
                                                        ) : (
                                                            <MagnifyingGlassIcon className="h-4 w-4" />
                                                        )}
                                                    </button>
                                                </div>
                                                {form.formState.errors.numeroDocumento && (
                                                    <p className="mt-1 text-[10px] text-red-400">
                                                        {form.formState.errors.numeroDocumento.message}
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        {/* Full Name */}
                                        <div>
                                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                Nombre Completo <span className="text-red-400">*</span>
                                            </label>
                                            <div className="relative flex items-center rounded-xl border border-white/10 bg-zinc-950/80 focus-within:border-lime-400 transition-all">
                                                <UserIcon className="absolute left-3.5 h-4 w-4 text-zinc-500" />
                                                <Controller
                                                    control={form.control}
                                                    name="nombreCompleto"
                                                    render={({ field: { value, onChange } }) => (
                                                        <input
                                                            value={String(value || '')}
                                                            onChange={onChange}
                                                            id="nombreCompleto"
                                                            type="text"
                                                            placeholder="Nombres y Apellidos"
                                                            className="w-full bg-transparent py-2.5 pl-10 pr-3 text-xs sm:text-sm font-medium text-white placeholder:text-zinc-600 focus:outline-none"
                                                        />
                                                    )}
                                                />
                                            </div>
                                        </div>

                                        {/* Phone & City/Address */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                    Teléfono <span className="text-red-400">*</span>
                                                </label>
                                                <div className="relative flex items-center rounded-xl border border-white/10 bg-zinc-950/80 focus-within:border-lime-400 transition-all">
                                                    <PhoneIcon className="absolute left-3.5 h-4 w-4 text-zinc-500" />
                                                    <Controller
                                                        control={form.control}
                                                        name="telefono"
                                                        render={({ field: { value, onChange } }) => (
                                                            <input
                                                                value={value ? String(value) : ''}
                                                                onChange={onChange}
                                                                id="telefono"
                                                                type="tel"
                                                                placeholder="9XXXXXXXX"
                                                                className="w-full bg-transparent py-2.5 pl-10 pr-3 text-xs sm:text-sm font-medium text-white placeholder:text-zinc-600 focus:outline-none"
                                                            />
                                                        )}
                                                    />
                                                </div>
                                                {form.formState.errors.telefono && (
                                                    <p className="mt-1 text-[10px] text-red-400">
                                                        {form.formState.errors.telefono.message}
                                                    </p>
                                                )}
                                            </div>

                                            <div>
                                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                    Procedencia / Dirección
                                                </label>
                                                <div className="relative flex items-center rounded-xl border border-white/10 bg-zinc-950/80 focus-within:border-lime-400 transition-all">
                                                    <MapPinIcon className="absolute left-3.5 h-4 w-4 text-zinc-500" />
                                                    <Controller
                                                        control={form.control}
                                                        name="direccion"
                                                        render={({ field: { value, onChange } }) => (
                                                            <input
                                                                value={String(value || '')}
                                                                onChange={onChange}
                                                                id="direccion"
                                                                type="text"
                                                                placeholder="Ciudad o dirección"
                                                                className="w-full bg-transparent py-2.5 pl-10 pr-3 text-xs sm:text-sm font-medium text-white placeholder:text-zinc-600 focus:outline-none"
                                                            />
                                                        )}
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Color Tag Indicator */}
                                        <div className="pt-2">
                                            <div className="flex items-center justify-between mb-2">
                                                <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                                                    <TagIcon className="h-3.5 w-3.5 text-lime-400" />
                                                    <span>Distintivo en Calendario</span>
                                                </label>
                                                <span
                                                    className="h-3.5 w-3.5 rounded-full border border-white/20 shadow-md"
                                                    style={{ backgroundColor: currentColor }}
                                                />
                                            </div>
                                            <Controller
                                                control={form.control}
                                                name="color"
                                                render={({ field: { value, onChange } }) => (
                                                    <div className="rounded-2xl bg-zinc-950/80 border border-white/10 p-3 overflow-x-auto">
                                                        <Compact
                                                            color={value}
                                                            style={{
                                                                backgroundColor: 'transparent',
                                                                boxShadow: 'none',
                                                            }}
                                                            onChange={(col) => onChange(col.hex)}
                                                        />
                                                    </div>
                                                )}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* BENTO 3: MOBILITY & TRANSFERS (7 cols) */}
                        <div className="doppel-card col-span-12 lg:col-span-7 rounded-4xl bg-white/3 p-1.5 ring-1 ring-white/8 shadow-xl backdrop-blur-xl">
                            <div className="flex h-full flex-col justify-between rounded-[calc(2rem-0.375rem)] bg-zinc-900/90 p-6 md:p-7 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                                <div>
                                    <div className="flex items-center justify-between pb-5 border-b border-white/10">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                                                <TruckIcon className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-semibold tracking-[0.15em] uppercase text-amber-400">
                                                    Logística
                                                </div>
                                                <h2 className="text-base font-bold text-white tracking-wide">
                                                    Servicio de Movilidad
                                                </h2>
                                            </div>
                                        </div>

                                        <Controller
                                            control={form.control}
                                            name="esConRecojo"
                                            render={({ field: { value, onChange } }) => (
                                                <Switch
                                                    isSelected={value}
                                                    onValueChange={(val) => {
                                                        setRecojo(val);
                                                        onChange(val);
                                                    }}
                                                    color="success"
                                                    thumbIcon={({ isSelected }) =>
                                                        isSelected ? (
                                                            <CheckCircleIcon className="h-4 w-4 text-zinc-950" />
                                                        ) : (
                                                            <XCircleIcon className="h-4 w-4 text-zinc-500" />
                                                        )
                                                    }
                                                    classNames={{
                                                        base: "m-0",
                                                        label: "text-xs font-semibold text-zinc-300",
                                                    }}
                                                >
                                                    {value ? 'Activo' : 'Inactivo'}
                                                </Switch>
                                            )}
                                        />
                                    </div>

                                    {recojo && (
                                        <div className="mt-5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                            {/* 3-Way Service Options */}
                                            <Controller
                                                name="servicioMobilidad"
                                                control={form.control}
                                                render={({ field: { value, onChange } }) => (
                                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                        {trasladoOption.map((option) => {
                                                            const isSelected = value === option.id;
                                                            return (
                                                                <button
                                                                    type="button"
                                                                    key={option.id}
                                                                    onClick={() =>
                                                                        onChange(
                                                                            option.id as 'recojo' | 'traslado' | 'ambos'
                                                                        )
                                                                    }
                                                                    className={cn(
                                                                        "relative flex flex-col justify-between p-4 rounded-2xl border text-left transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] cursor-pointer group",
                                                                        isSelected
                                                                            ? "bg-lime-400/10 border-lime-400 text-white shadow-lg shadow-lime-400/5 ring-1 ring-lime-400/40"
                                                                            : "bg-zinc-950/60 border-white/5 text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                                                                    )}
                                                                >
                                                                    <div className="flex items-center justify-between w-full mb-2">
                                                                        <span className="text-xs font-bold text-white">
                                                                            {option.title}
                                                                        </span>
                                                                        <div
                                                                            className={cn(
                                                                                "h-4 w-4 rounded-full border flex items-center justify-center transition-colors",
                                                                                isSelected
                                                                                    ? "border-lime-400 bg-lime-400"
                                                                                    : "border-zinc-600 bg-transparent"
                                                                            )}
                                                                        >
                                                                            {isSelected && (
                                                                                <span className="h-1.5 w-1.5 rounded-full bg-zinc-950" />
                                                                            )}
                                                                        </div>
                                                                    </div>
                                                                    <span className="text-[11px] leading-relaxed text-zinc-400">
                                                                        {option.description}
                                                                    </span>
                                                                </button>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            />

                                            {/* Price, Payment & Pickup Time */}
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                <div>
                                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                        Costo Servicio
                                                    </label>
                                                    <div className="flex items-center rounded-xl border border-white/10 bg-zinc-950/80 px-3 py-2 focus-within:border-lime-400 transition-all">
                                                        <span className="text-xs font-bold text-zinc-500 mr-1.5">S/</span>
                                                        <Controller
                                                            control={form.control}
                                                            name="precioRecojo"
                                                            render={({ field: { value, onChange } }) => (
                                                                <input
                                                                    value={value || ''}
                                                                    onChange={(e) =>
                                                                        onChange(Number(e.target.value) || 0)
                                                                    }
                                                                    id="precioRecojo"
                                                                    type="number"
                                                                    step="0.1"
                                                                    min="0"
                                                                    placeholder="0.00"
                                                                    className="w-full bg-transparent text-sm font-semibold text-white placeholder:text-zinc-600 focus:outline-none"
                                                                />
                                                            )}
                                                        />
                                                    </div>
                                                    {form.formState.errors.precioRecojo && (
                                                        <p className="mt-1 text-[10px] text-red-400">
                                                            {form.formState.errors.precioRecojo.message}
                                                        </p>
                                                    )}
                                                </div>

                                                <div>
                                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                        Medio de Pago
                                                    </label>
                                                    <Controller
                                                        control={form.control}
                                                        name="tipoPagoRecojoId"
                                                        render={({ field: { value, onChange } }) => (
                                                            <div className="relative">
                                                                <select
                                                                    value={value || ''}
                                                                    onChange={onChange}
                                                                    className="w-full appearance-none rounded-xl bg-zinc-950/80 border border-white/10 px-3 py-2 text-xs sm:text-sm font-medium text-white hover:border-zinc-700 focus:border-lime-400 focus:outline-none transition-all cursor-pointer"
                                                                >
                                                                    <option value="" className="bg-zinc-900 text-zinc-400">
                                                                        Seleccione
                                                                    </option>
                                                                    {tiposPago.map((tipo) => (
                                                                        <option
                                                                            key={tipo.id}
                                                                            value={tipo.id}
                                                                            className="bg-zinc-900 text-white"
                                                                        >
                                                                            {tipo.nombre}
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                                <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                                                            </div>
                                                        )}
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                        Hora Coordinada
                                                    </label>
                                                    <Controller
                                                        control={form.control}
                                                        name="horaRecojo"
                                                        render={({ field: { value, onChange } }) => (
                                                            <TimeInput
                                                                value={value}
                                                                onChange={onChange}
                                                                aria-label="Hora de recojo o traslado"
                                                                classNames={{
                                                                    base: "w-full dark",
                                                                    inputWrapper:
                                                                        "!bg-zinc-950 border border-white/20 hover:border-white/40 focus-within:!border-lime-400 focus-within:!ring-2 focus-within:!ring-lime-400/20 text-white rounded-xl h-[38px] px-3 shadow-inner transition-all",
                                                                    input: "!text-white font-bold text-xs sm:text-sm",
                                                                    segment:
                                                                        "!text-white data-[editable=true]:!text-white data-[placeholder=true]:!text-zinc-400 font-mono font-bold text-xs sm:text-sm px-1 py-0.5 rounded focus:!bg-lime-400 focus:!text-zinc-950 focus:!outline-none transition-colors",
                                                                }}
                                                            />
                                                        )}
                                                    />
                                                </div>
                                            </div>

                                            {/* Notes / Flight Reference */}
                                            <div>
                                                <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                    Detalles de Vuelo / Referencia
                                                </label>
                                                <Controller
                                                    control={form.control}
                                                    name="observation"
                                                    render={({ field: { value, onChange } }) => (
                                                        <textarea
                                                            value={value || ''}
                                                            onChange={onChange}
                                                            id="observation"
                                                            rows={2}
                                                            placeholder="Ej. Vuelo SKY 5120 llega a las 15:40 hrs. Pasajero solicita chofer con cartel identificador."
                                                            className="w-full rounded-2xl border border-white/10 bg-zinc-950/80 p-3 text-xs sm:text-sm font-medium text-white placeholder:text-zinc-600 focus:border-lime-400 focus:outline-none transition-all resize-none"
                                                        />
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* BENTO 4: FINANCIAL SETTLEMENT MATRIX (5 cols) */}
                        <div className="doppel-card col-span-12 lg:col-span-5 rounded-4xl bg-white/3 p-1.5 ring-1 ring-white/8 shadow-xl backdrop-blur-xl">
                            <div className="flex h-full flex-col justify-between rounded-[calc(2rem-0.375rem)] bg-linear-to-br from-zinc-900/95 via-zinc-900/80 to-zinc-950 p-6 md:p-7 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                                <div>
                                    <div className="flex items-center justify-between pb-5 border-b border-white/10">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                                                <CreditCardIcon className="h-5 w-5" />
                                            </div>
                                            <div>
                                                <div className="text-[10px] font-semibold tracking-[0.15em] uppercase text-emerald-400">
                                                    Liquidación
                                                </div>
                                                <h2 className="text-base font-bold text-white tracking-wide">
                                                    Resumen y Pago
                                                </h2>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-5 space-y-4">
                                        {/* Main Payment Method */}
                                        <div>
                                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                Medio de Pago Principal <span className="text-red-400">*</span>
                                            </label>
                                            <Controller
                                                control={form.control}
                                                name="tipoPagoId"
                                                render={({ field: { value, onChange } }) => (
                                                    <div className="relative">
                                                        <select
                                                            value={value}
                                                            onChange={onChange}
                                                            id="tipoPagoId"
                                                            className="w-full appearance-none rounded-xl bg-zinc-950/90 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-white hover:border-zinc-700 focus:border-lime-400 focus:outline-none transition-all cursor-pointer"
                                                        >
                                                            <option value="" className="bg-zinc-900 text-zinc-400">
                                                                Seleccionar forma de pago
                                                            </option>
                                                            {tiposPago.map((tipo) => (
                                                                <option
                                                                    key={tipo.id}
                                                                    value={tipo.id}
                                                                    className="bg-zinc-900 text-white"
                                                                >
                                                                    {tipo.nombre}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                                                    </div>
                                                )}
                                            />
                                        </div>

                                        {/* Advance Received */}
                                        <div>
                                            <label className="block text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                                                Adelanto / Depósito Recibido
                                            </label>
                                            <div className="flex items-center rounded-xl border border-white/10 bg-zinc-950/90 px-3.5 py-2.5 focus-within:border-lime-400 transition-all">
                                                <span className="text-sm font-bold text-zinc-500 mr-2">S/</span>
                                                <Controller
                                                    control={form.control}
                                                    name="adelanto"
                                                    render={({ field: { value, onChange } }) => (
                                                        <input
                                                            value={value}
                                                            onChange={(e) => {
                                                                const tipoPagoId = form.watch('tipoPagoId');
                                                                if (!tipoPagoId || tipoPagoId.length === 0) {
                                                                    addToast({
                                                                        title: 'Medio Requerido',
                                                                        description:
                                                                            'Seleccione un tipo de pago antes de ingresar el adelanto.',
                                                                        color: 'warning',
                                                                    });
                                                                    return;
                                                                }
                                                                onChange(Number(e.target.value) || 0);
                                                            }}
                                                            id="adelanto"
                                                            type="number"
                                                            step="0.1"
                                                            min="0"
                                                            placeholder="0.00"
                                                            className="w-full bg-transparent text-base font-bold text-white placeholder:text-zinc-600 focus:outline-none"
                                                        />
                                                    )}
                                                />
                                            </div>
                                        </div>

                                        {/* Financial Breakdown Table */}
                                        <div className="rounded-2xl bg-zinc-950/80 border border-white/10 p-4 space-y-2.5">
                                            <div className="flex items-center justify-between text-xs text-zinc-400">
                                                <span>Subtotal Habitación</span>
                                                <span className="font-mono font-medium text-zinc-200">
                                                    S/ {Number(watchedTotal).toFixed(2)}
                                                </span>
                                            </div>

                                            {recojo && (
                                                <div className="flex items-center justify-between text-xs text-zinc-400">
                                                    <span>Movilidad</span>
                                                    <span className="font-mono font-medium text-amber-400">
                                                        + S/ {Number(watchedRecojoPrecio).toFixed(2)}
                                                    </span>
                                                </div>
                                            )}

                                            <div className="flex items-center justify-between text-xs text-zinc-400">
                                                <span>Adelanto Registrado</span>
                                                <span className="font-mono font-medium text-lime-400">
                                                    - S/ {Number(watchedAdelanto).toFixed(2)}
                                                </span>
                                            </div>

                                            <div className="border-t border-white/10 pt-3 flex items-baseline justify-between">
                                                <div>
                                                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-300 block">
                                                        Saldo Pendiente
                                                    </span>
                                                    <span className="text-[10px] text-zinc-500">
                                                        Cobro al realizar check-in
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-xl font-black text-white tracking-tight">
                                                        S/ {balancePending.toFixed(2)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* BENTO 5: REINGRESO SUB-SYSTEM (12 cols) */}
                        {!editMode && (
                            <div className="doppel-card col-span-12 rounded-4xl bg-white/3 p-1.5 ring-1 ring-white/8 shadow-xl backdrop-blur-xl">
                                <div className="rounded-[calc(2rem-0.375rem)] bg-zinc-900/90 p-6 md:p-7 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)]">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
                                        <div>
                                            <div className="text-[10px] font-semibold tracking-[0.15em] uppercase text-lime-400">
                                                Continuidad de Estadía
                                            </div>
                                            <h2 className="text-base font-bold text-white tracking-wide">
                                                Programar Reingreso de Huésped
                                            </h2>
                                            <p className="text-xs text-zinc-400">
                                                Active esta opción si el pasajero saldrá temporalmente a un tour y reingresará.
                                            </p>
                                        </div>
                                        <Controller
                                            control={form.control}
                                            name="esConReingreso"
                                            render={({ field: { value, onChange } }) => (
                                                <Switch
                                                    isSelected={value}
                                                    onValueChange={onChange}
                                                    color="success"
                                                    thumbIcon={({ isSelected }) =>
                                                        isSelected ? (
                                                            <CheckCircleIcon className="h-4 w-4 text-zinc-950" />
                                                        ) : (
                                                            <XCircleIcon className="h-4 w-4 text-zinc-500" />
                                                        )
                                                    }
                                                    classNames={{
                                                        base: "m-0",
                                                        label: "text-xs font-semibold text-zinc-300",
                                                    }}
                                                >
                                                    {value ? 'Reingreso Habilitado' : 'Sin Reingreso'}
                                                </Switch>
                                            )}
                                        />
                                    </div>

                                    {form.watch('esConReingreso') && (
                                        <div className="mt-5 pt-2">
                                            <FormReingreso
                                                durarionReingreso={duracionReingreso}
                                                roomId={roomId!}
                                                habitaciones={habitaciones}
                                                loading={loading}
                                                setLoading={setLoading}
                                                setOpen={setOpen}
                                                tiposPago={tiposPago}
                                                setDurarionReingreso={setDuracionReingreso}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* TIPO DE COMPROBANTE DE PAGO */}
                    <div className="doppel-card rounded-4xl bg-white/3 p-1.5 ring-1 ring-white/8 shadow-xl backdrop-blur-xl">
                        <div className="rounded-[calc(2rem-0.375rem)] bg-zinc-900/90 p-5 sm:p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                            <div className="flex items-center gap-3.5">
                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-lime-400/10 border border-lime-400/20 text-lime-400">
                                    <DocumentTextIcon className="h-6 w-6" />
                                </div>
                                <div>
                                    <div className="text-[10px] font-semibold tracking-[0.15em] uppercase text-lime-400">
                                        Facturación y Emisión
                                    </div>
                                    <h2 className="text-base font-bold text-white tracking-wide">
                                        Tipo de Comprobante de Pago <span className="text-red-400">*</span>
                                    </h2>
                                    <p className="text-xs text-zinc-400">
                                        Seleccione el tipo de comprobante que se generará para esta reservación.
                                    </p>
                                </div>
                            </div>

                            <div className="w-full sm:w-80 shrink-0">
                                <Controller
                                    control={form.control}
                                    name="comprobantePagoId"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="relative">
                                            <select
                                                value={value || ''}
                                                onChange={onChange}
                                                id="comprobantePagoId"
                                                className="w-full appearance-none rounded-2xl bg-zinc-950/90 border border-white/10 px-4 py-3 text-xs sm:text-sm font-semibold text-white hover:border-zinc-700 focus:border-lime-400 focus:outline-none transition-all cursor-pointer shadow-inner pr-10"
                                            >
                                                <option value="" className="bg-zinc-900 text-zinc-400">
                                                    Seleccionar comprobante
                                                </option>
                                                {tiposComprobantePago?.map((tipo) => (
                                                    <option
                                                        key={tipo.id}
                                                        value={tipo.id.toString()}
                                                        className="bg-zinc-900 text-white font-medium"
                                                    >
                                                        {tipo.nombre} {tipo.serie ? `(${tipo.serie})` : ''}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDownIcon className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                                        </div>
                                    )}
                                />
                            </div>
                        </div>
                    </div>

                    {/* NESTED DOCK ACTIONS: DOUBLE-BEZEL & BUTTON-IN-BUTTON PATTERN */}
                    <div className="doppel-card rounded-4xl bg-white/3 p-1.5 ring-1 ring-white/8 shadow-2xl backdrop-blur-2xl">
                        <div className="rounded-[calc(2rem-0.375rem)] bg-zinc-900/95 p-4 sm:p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="flex items-center gap-3 text-xs text-zinc-400">
                                <DocumentTextIcon className="h-5 w-5 text-lime-400 shrink-0" />
                                <span>
                                    Los campos marcados con (<span className="text-red-400 font-bold">*</span>) son requeridos para la confirmación de la reserva.
                                </span>
                            </div>

                            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        cleanCurrentRoom();
                                        cleanRoomNumber();
                                        cleanPrecio();
                                        setOpenForm(false);
                                        router.back();
                                    }}
                                    className="flex-1 sm:flex-none px-5 py-3 rounded-full border border-white/10 bg-zinc-800/80 text-xs sm:text-sm font-semibold text-zinc-300 hover:bg-zinc-800 hover:text-white transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] cursor-pointer"
                                >
                                    Regresar
                                </button>

                                {editMode ? (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.preventDefault();
                                            sendVerificationCode(false);
                                        }}
                                        className="flex-1 sm:flex-none px-5 py-3 rounded-full border border-red-500/30 bg-red-500/10 text-xs sm:text-sm font-semibold text-red-400 hover:bg-red-500/20 transition-all duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] cursor-pointer"
                                    >
                                        Cancelar Reservación
                                    </button>
                                ) : null}

                                {/* High-End Nested Island CTA Button */}
                                <button
                                    type="submit"
                                    className="group flex-1 sm:flex-none inline-flex items-center justify-between gap-3.5 rounded-full bg-lime-400 hover:bg-lime-300 pl-6 pr-2.5 py-2 text-xs sm:text-sm font-black tracking-wide uppercase text-zinc-950 shadow-lg shadow-lime-400/20 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] active:scale-[0.98] cursor-pointer"
                                >
                                    <span>{editMode ? 'Actualizar Reserva' : 'Confirmar Reserva'}</span>
                                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-black/15 transition-transform duration-500 group-hover:scale-110 group-hover:translate-x-0.5">
                                        <ArrowRightIcon className="h-3.5 w-3.5 text-zinc-950" />
                                    </div>
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </main>
        </FormProvider>
    );
};

export default FormReservation;
'use client';

import React, { FC, useEffect, useRef, useState } from 'react';
import { now, parseAbsoluteToLocal, today } from '@internationalized/date';
import {
    addToast,
    cn,
    DateRangePicker,
    Radio,
    RadioGroup,
    Switch,
    TimeInput,
    Tooltip,
} from '@heroui/react';
import { Empresa, Reserva, TipoDocumento, TipoPago, Habitacion, TipoComprobante } from '@/interfaces';
import { Ocupacion } from '@/interfaces/ocupation';
import { reservationStore } from '@/store/reservationStore';
import {
    ArrowLeftIcon,
    ArrowPathIcon,
    CalendarDaysIcon,
    ChevronDownIcon,
    CreditCardIcon,
    DocumentTextIcon,
    IdentificationIcon,
    LockClosedIcon,
    LockOpenIcon,
    MagnifyingGlassIcon,
    MapPinIcon,
    PhoneIcon,
    PrinterIcon,
    TagIcon,
    UserIcon,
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
import Link from 'next/link';
import ModalDeleteReservation from './ModalDeleteReservation';
import { priceBaseOnDate } from '@/lib/priceBaseOnDate';
import { validatCodeAction } from '@/server/actions/validate-code-for-action';
import ModalValidCode from './ModalValidCode';
import ModalRecivo from '../edit/_ui/ModalRecivo';
import { TruckIcon } from '@/components/IconRecojo';
import ModalPagarRecojo from './ModalPagarRecojo';
import FormReingreso from './FormReingreso';

const trasladoOption = [
    {
        id: 'recojo',
        title: 'Solo recojo',
        description: 'Llegada desde aeropuerto o terminal hacia el hotel.',
    },
    {
        id: 'traslado',
        title: 'Solo traslado',
        description: 'Salida desde el hotel hacia aeropuerto o terminal.',
    },
    {
        id: 'ambos',
        title: 'Recojo y traslado',
        description: 'Servicio completo de ida y retorno coordinado.',
    },
];

export interface ReservaAux {
    estado: 'no-confirmado' | 'confirmado' | 'confirmado-recojo' | 'cancelado' | 'tomado' | 'finalizado' | null;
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

const DEFAULT_CALENDAR_COLOR = '#047857';

const formatTwoDigits = (n: number) => (n < 10 ? `0${n}` : `${n}`);

const isFaltaPagarNombre = (nombre?: string | null) =>
    nombre?.trim().toLowerCase() === 'falta pagar';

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
    const [isEditable, setIsEditable] = useState(false);
    const [recojo, setRecojo] = useState(false);
    const [dateError, setDateError] = useState<string | null>(null);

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

    const resolvedRoomId = currentIdRoom || roomId || '';
    const currentRoom = habitaciones.find((h) => h.id === (roomId || currentIdRoom));
    const displayRoomNumber =
        roomNumber || currentRoom?.numero || reserva?.habitacion?.numero || roomId || 'Principal';
    const displayRoomCategory = currentRoom?.tipoHabitacion?.nombre || null;
    const initialPrice = precio || currentRoom?.precio || 0;

    const activeReservas = reservas.filter(
        (item) =>
            item.id !== editMode &&
            item.estado !== 'cancelado' &&
            item.estado !== 'tomado' &&
            item.estado !== 'finalizado'
    );

    const dataUnViableOcupation = ocupacion.map((item) => {
        const fechaEntrada = parseAbsoluteToLocal(new Date(item.fechaEntrada).toISOString());
        const fechaSalida = parseAbsoluteToLocal(new Date(item.fechaSalida).toISOString()).add({ days: -1 });
        return [fechaEntrada, fechaSalida];
    });

    const dataUnAvailable = activeReservas.map((item) => {
        const fechaEntrada = parseAbsoluteToLocal(new Date(item.fechaEntrada).toISOString());
        const fechaSalida = parseAbsoluteToLocal(new Date(item.fechaSalida).toISOString()).add({ days: -1 });
        return [fechaEntrada, fechaSalida];
    });
    dataUnAvailable.push(...dataUnViableOcupation);

    const zonedToLocalDate = (zdt: {
        year: number;
        month: number;
        day: number;
        hour?: number;
        minute?: number;
    }) =>
        new Date(
            Number(zdt.year),
            Number(zdt.month) - 1,
            Number(zdt.day),
            Number(zdt.hour ?? 0),
            Number(zdt.minute ?? 0),
            0
        );

    const validateDateRange = (startDate: Date, endDate: Date): string | null => {
        if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
            return 'Las fechas seleccionadas no son válidas.';
        }
        if (endDate <= startDate) {
            return 'La fecha y hora de salida debe ser posterior a la fecha de entrada.';
        }

        const reservaConflicto = activeReservas.find((item) => {
            const existingStart = new Date(item.fechaEntrada);
            const existingEnd = new Date(item.fechaSalida);
            return startDate < existingEnd && endDate > existingStart;
        });
        if (reservaConflicto) {
            return 'Las fechas seleccionadas se cruzan con otra reserva activa en esta habitación.';
        }

        const ocupacionConflicto = ocupacion.find((item) => {
            const existingStart = new Date(item.fechaEntrada);
            const existingEnd = new Date(item.fechaSalida);
            return startDate < existingEnd && endDate > existingStart;
        });
        if (ocupacionConflicto) {
            return 'Las fechas seleccionadas se cruzan con una estadía en curso en esta habitación.';
        }

        return null;
    };

    const defaultComprobanteId =
        tiposComprobantePago.find((t) => t.nombre.toLowerCase().includes('ticket'))?.id.toString() ||
        tiposComprobantePago[0]?.id.toString() ||
        '';

    const form = useForm<CrearReservaInput>({
        mode: 'onChange',
        resolver: zodResolver(crearReservaSchema),
        defaultValues: {
            dataRange: {
                start: now('America/Lima'),
                end: now('America/Lima').add({ minutes: 1 }),
            },
            habitacionId: resolvedRoomId,
            tipoDocumentoId: '',
            tipoPagoId: '',
            total: initialPrice,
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
            precioHabitacion: initialPrice,
            servicioMobilidad: undefined,
            color: DEFAULT_CALENDAR_COLOR,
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
            comprobantePagoId: defaultComprobanteId,
        },
    });

    const CustomRadio = (props: React.ComponentProps<typeof Radio>) => {
        const { children, ...otherProps } = props;
        return (
            <Radio
                {...otherProps}
                classNames={{
                    base: cn(
                        'group flex-none m-0 h-8 px-3 items-center justify-center rounded-md border border-transparent bg-transparent transition-colors select-none cursor-pointer',
                        'hover:bg-white hover:text-zinc-950',
                        'data-[selected=true]:bg-zinc-900 data-[selected=true]:border-zinc-900',
                        'data-[disabled=true]:opacity-45 data-[disabled=true]:cursor-not-allowed data-[disabled=true]:hover:bg-transparent'
                    ),
                    label:
                        'text-xs font-medium text-zinc-700 group-data-[selected=true]:text-white select-none whitespace-nowrap',
                    labelWrapper: 'm-0 ms-0 px-0.5',
                    wrapper: 'hidden',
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
                form.setValue('nombreCompleto', `${response.data.nombres} ${response.data.apellidos}`, {
                    shouldValidate: true,
                });
                addToast({
                    title: 'DNI verificado',
                    description: `${response.data.nombres} ${response.data.apellidos}`,
                    color: 'success',
                });
            } else if (response.ok && response.isRuc) {
                form.setValue('nombreCompleto', response.data.name, { shouldValidate: true });
                form.setValue('direccion', response.data.address || '', { shouldValidate: true });
                addToast({
                    title: 'RUC verificado',
                    description: response.data.name,
                    color: 'success',
                });
            } else if (response.ok && response.isCurrent) {
                form.setValue('nombreCompleto', response.data.nombreCompleto, { shouldValidate: true });
                form.setValue('direccion', response.data.direccion || '', { shouldValidate: true });
                form.setValue('email', response.data.email || '', { shouldValidate: true });
                form.setValue('telefono', response.data.telefono || '', { shouldValidate: true });
                addToast({
                    title: 'Huésped habitual reconocido',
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
            const { ok, data: reservaData, msg } = await getReservaAction(editMode);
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
                form.setValue('color', reservaData.color ?? DEFAULT_CALENDAR_COLOR);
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
                form.setValue(
                    'comprobantePagoId',
                    reservaData.comprobantePago ? reservaData.comprobantePago.tipoComprobantePago.id.toString() : ''
                );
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
        const start = now('America/Lima');
        const end = start.add({ days: numberDays });
        const error = validateDateRange(zonedToLocalDate(start), zonedToLocalDate(end));
        if (error) {
            setDateError(error);
            addToast({
                title: 'Fechas no disponibles',
                description: error,
                color: 'warning',
            });
            return;
        }
        setDateError(null);
        setDuracion(numberDays);
        form.setValue('dataRange', { start, end });
        calculatePrice(numberDays);
    };

    const { execute } = useAction(crearReservaAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Operación exitosa',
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
                        description: data.msg || 'Error al procesar la reserva',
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

    const watchedTipoPagoId = form.watch('tipoPagoId');
    const selectedTipoPago = tiposPago.find((tipo) => tipo.id === watchedTipoPagoId);
    const isFaltaPagar = isFaltaPagarNombre(selectedTipoPago?.nombre);

    const handleTipoPagoChange = (nextTipoPagoId: string) => {
        const nextTipoPago = tiposPago.find((tipo) => tipo.id === nextTipoPagoId);
        if (isFaltaPagarNombre(nextTipoPago?.nombre)) {
            form.setValue('adelanto', 0, { shouldValidate: true });
            form.setValue('adelantoReingreso', 0, { shouldValidate: true });
            form.setValue('comprobantePagoId', '', { shouldValidate: true });
        } else if (nextTipoPagoId && !form.getValues('comprobantePagoId') && defaultComprobanteId) {
            form.setValue('comprobantePagoId', defaultComprobanteId, { shouldValidate: true });
        }
    };

    const onSubmit = (data: CrearReservaInput) => {
        if (!isFaltaPagar && Number(data.adelanto || 0) > 0 && !data.comprobantePagoId) {
            addToast({
                title: 'Atención',
                description: 'Debe seleccionar un tipo de comprobante de pago.',
                color: 'warning',
            });
            return;
        }

        const copiaData = { ...data };
        const {
            dataRange: { start, end },
            horaRecojo,
            dataRangeReingreso,
            horaRecojoReingreso,
        } = copiaData;

        const fechaEntradaNormalized = zonedToLocalDate(start);
        const fechaSalidaNormalized = zonedToLocalDate(end);

        const rangeError = validateDateRange(fechaEntradaNormalized, fechaSalidaNormalized);
        if (rangeError) {
            setDateError(rangeError);
            addToast({
                title: 'Fechas no válidas',
                description: rangeError,
                color: 'danger',
            });
            return;
        }
        setDateError(null);

        if (editMode && !isFaltaPagar && Number(data.total || 0) < Number(data.adelanto || 0)) {
            addToast({
                title: 'Atención',
                description: 'El total de la reserva no puede ser menor al adelanto ya registrado.',
                color: 'warning',
            });
            return;
        }

        let fechaEntradaReingresoNormalized: Date | undefined;
        let fechaSalidaReingresoNormalized: Date | undefined;

        if (copiaData.esConReingreso) {
            if (!dataRangeReingreso?.start || !dataRangeReingreso?.end) {
                const msg = 'Debe seleccionar las fechas de entrada y salida del reingreso.';
                form.setError('dataRangeReingreso', { type: 'manual', message: msg });
                addToast({
                    title: 'Fechas de reingreso requeridas',
                    description: msg,
                    color: 'danger',
                });
                return;
            }

            fechaEntradaReingresoNormalized = zonedToLocalDate(dataRangeReingreso.start);
            fechaSalidaReingresoNormalized = zonedToLocalDate(dataRangeReingreso.end);

            if (
                Number.isNaN(fechaEntradaReingresoNormalized.getTime()) ||
                Number.isNaN(fechaSalidaReingresoNormalized.getTime())
            ) {
                const msg = 'Las fechas de reingreso no son válidas.';
                form.setError('dataRangeReingreso', { type: 'manual', message: msg });
                addToast({
                    title: 'Fechas no válidas',
                    description: msg,
                    color: 'danger',
                });
                return;
            }

            if (fechaEntradaReingresoNormalized < fechaEntradaNormalized) {
                const msg = 'La fecha de reingreso no puede ser anterior a la fecha de ingreso de la reserva principal.';
                form.setError('dataRangeReingreso', { type: 'manual', message: msg });
                addToast({
                    title: 'Fecha de reingreso no válida',
                    description: msg,
                    color: 'danger',
                });
                return;
            }

            if (fechaSalidaReingresoNormalized <= fechaEntradaReingresoNormalized) {
                const msg = 'La fecha de salida del reingreso debe ser posterior a su fecha de entrada.';
                form.setError('dataRangeReingreso', { type: 'manual', message: msg });
                addToast({
                    title: 'Fecha de reingreso no válida',
                    description: msg,
                    color: 'danger',
                });
                return;
            }

            form.clearErrors('dataRangeReingreso');
        }

        setLoading(true);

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

        if (copiaData.esConReingreso && fechaEntradaReingresoNormalized && fechaSalidaReingresoNormalized) {
            data.fechaEntradaReingreso = fechaEntradaReingresoNormalized;
            data.fechaSalidaReingreso = fechaSalidaReingresoNormalized;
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

        if (isFaltaPagar) {
            data.adelanto = 0;
            data.adelantoReingreso = 0;
            data.comprobantePagoId = '';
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
    const watchedTotal = Number(form.watch('total') || 0);
    const watchedAdelanto = Number(form.watch('adelanto') || 0);
    const watchedRecojoPrecio = form.watch('esConRecojo') ? Number(form.watch('precioRecojo') || 0) : 0;
    const grandTotal = watchedTotal + watchedRecojoPrecio;
    const balancePending = Math.max(0, grandTotal - watchedAdelanto);
    const currentColor = form.watch('color') || DEFAULT_CALENDAR_COLOR;

    const fieldInputClass =
        'h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-colors';

    const selectClass =
        'h-10 w-full appearance-none rounded-md border border-zinc-300 bg-white pl-3 pr-9 text-sm text-zinc-950 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-colors cursor-pointer';

    return (
        <FormProvider {...form}>
            {loading && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/80 transition-opacity"
                >
                    <div className="size-8 rounded-full border-2 border-zinc-300 border-t-zinc-900 animate-spin" />
                    <p className="mt-3 text-xs font-medium text-zinc-700">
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

            <div className="w-full max-w-full" data-ui="reservation-form">
                <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    ref={containerRef}
                    className="w-full space-y-6"
                >
                    {/* Page Header */}
                    <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
                        <div className="space-y-1.5 min-w-0">
                            <Link
                                href="/dashboard/reservas"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                            >
                                <ArrowLeftIcon className="size-3.5" aria-hidden="true" />
                                <span>Volver al calendario de reservas</span>
                            </Link>

                            <div className="flex flex-wrap items-center gap-2.5">
                                <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                                    {editMode ? 'Editar reserva' : 'Nueva reserva'} · Habitación {displayRoomNumber}
                                </h1>
                                <span
                                    className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-700"
                                    title="Color asignado en el calendario"
                                >
                                    <span
                                        className="size-2.5 rounded-full shrink-0"
                                        style={{ backgroundColor: currentColor }}
                                        aria-hidden="true"
                                    />
                                    <span className="tabular-nums">
                                        {duracion} {duracion === 1 ? 'noche' : 'noches'}
                                    </span>
                                </span>
                            </div>

                            <p className="text-sm text-zinc-600">
                                {displayRoomCategory ? `${displayRoomCategory} · ` : ''}
                                Configure fechas de hospedaje, datos del huésped, movilidad y registro de pago.
                            </p>
                        </div>

                        {editMode && (
                            <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-end">
                                {reserva?.comprobantePago && (
                                    <Tooltip content="Imprimir comprobante" placement="bottom">
                                        <button
                                            type="button"
                                            onClick={() => setOpenTicketModal(true)}
                                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                        >
                                            <PrinterIcon className="size-4 text-zinc-600" aria-hidden="true" />
                                            <span>Imprimir comprobante</span>
                                        </button>
                                    </Tooltip>
                                )}

                                {reserva && !reserva.recojoPagado && reserva.recojo !== null && (
                                    <Tooltip content="Registrar pago de movilidad" placement="bottom">
                                        <button
                                            type="button"
                                            onClick={() => setOpenPagarRecojoModal(true)}
                                            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3 text-xs font-medium text-amber-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                        >
                                            <TruckIcon className="size-4 text-amber-700" aria-hidden="true" />
                                            <span>Cobrar movilidad</span>
                                        </button>
                                    </Tooltip>
                                )}
                            </div>
                        )}
                    </header>

                    {/* 12-column grid: 8 main workflow + 4 sticky settlement rail (closes grid, avoids ragged rows) */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                        {/* MAIN COLUMN (8 cols) */}
                        <div className="lg:col-span-8 space-y-6 min-w-0">
                            {/* SECTION 1: STAY DATES & TARIFF */}
                            <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
                                <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-zinc-200">
                                    <div className="flex items-center gap-2">
                                        <CalendarDaysIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                        <h2 className="text-base font-semibold text-zinc-950">
                                            Fechas y tarifa de estadía
                                        </h2>
                                    </div>
                                    <span className="text-xs text-zinc-600 tabular-nums">
                                        Zona horaria: Lima (UTC-5)
                                    </span>
                                </div>

                                {/* Date Range Picker */}
                                <div className="space-y-2">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <label className="block text-sm font-medium text-zinc-800">
                                            Periodo de hospedaje <span className="text-rose-700">*</span>
                                        </label>
                                        <span className="text-xs font-medium text-zinc-600 tabular-nums">
                                            {duracion} {duracion === 1 ? 'noche' : 'noches'}
                                        </span>
                                    </div>

                                    <Controller
                                        control={form.control}
                                        name="dataRange"
                                        rules={{ required: true }}
                                        render={({ field: { value, onChange } }) => (
                                            <div className="space-y-3">
                                                <DateRangePicker
                                                    className="w-full"
                                                    value={value}
                                                    labelPlacement="outside-top"
                                                    pageBehavior="single"
                                                    aria-label="Seleccionar fechas de hospedaje"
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
                                                            const rangeError = validateDateRange(
                                                                zonedToLocalDate(range.start),
                                                                zonedToLocalDate(range.end)
                                                            );
                                                            setDateError(rangeError);
                                                            if (rangeError) {
                                                                addToast({
                                                                    title: 'Fechas no disponibles',
                                                                    description: rangeError,
                                                                    color: 'warning',
                                                                });
                                                            }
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
                                                        base: 'w-full min-w-0',
                                                        label: 'hidden',
                                                        inputWrapper:
                                                            '!bg-white border border-zinc-300 hover:!bg-white hover:border-zinc-400 focus-within:!border-zinc-900 focus-within:!ring-1 focus-within:!ring-zinc-900 rounded-md min-h-10 h-10 transition-colors',
                                                        innerWrapper: 'text-zinc-950 min-w-0',
                                                        segment:
                                                            '!text-zinc-950 font-medium tabular-nums data-[editable=true]:!text-zinc-950 data-[placeholder=true]:!text-zinc-500 data-[invalid=true]:!text-rose-700 focus:!bg-zinc-900 focus:!text-white rounded-sm',
                                                        separator: '!text-zinc-700 font-medium px-1',
                                                        selectorButton: 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100',
                                                        popoverContent:
                                                            'light bg-white text-zinc-950 border border-zinc-200 rounded-lg p-0 overflow-hidden',
                                                        bottomContent: 'gap-0 bg-white',
                                                        timeInputWrapper:
                                                            'w-full border-t border-zinc-200 px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-zinc-50',
                                                    }}
                                                    calendarProps={{
                                                        className: 'light bg-white text-zinc-950',
                                                        color: 'foreground',
                                                        showShadow: false,
                                                        classNames: {
                                                            base: 'isolate bg-white text-zinc-950',
                                                            headerWrapper: 'bg-white border-b border-zinc-200 py-2.5',
                                                            title: 'text-zinc-950 font-semibold text-sm',
                                                            gridWrapper: 'bg-transparent',
                                                            gridHeader: 'bg-white border-b border-zinc-100',
                                                            gridHeaderRow: 'px-4 py-2 text-zinc-500',
                                                            gridBody: 'bg-transparent',
                                                            cellButton:
                                                                'text-zinc-800 data-[hover=true]:bg-zinc-200/70 data-[hover=true]:text-zinc-950 data-[selected=true]:data-[range-selection=true]:before:!bg-zinc-300 data-[selected=true]:data-[range-selection=true]:!text-zinc-950 data-[selected=true]:data-[range-selection=true]:font-medium data-[selected=true]:data-[selection-start=true]:data-[range-selection=true]:!bg-zinc-900 data-[selected=true]:data-[selection-start=true]:data-[range-selection=true]:!text-white data-[selected=true]:data-[selection-start=true]:data-[range-selection=true]:font-semibold data-[selected=true]:data-[selection-end=true]:data-[range-selection=true]:!bg-zinc-900 data-[selected=true]:data-[selection-end=true]:data-[range-selection=true]:!text-white data-[selected=true]:data-[selection-end=true]:data-[range-selection=true]:font-semibold data-[selected=true]:data-[selection-start=true]:!bg-zinc-900 data-[selected=true]:data-[selection-start=true]:!text-white data-[selected=true]:data-[selection-end=true]:!bg-zinc-900 data-[selected=true]:data-[selection-end=true]:!text-white data-[unavailable=true]:!text-zinc-400 data-[unavailable=true]:line-through data-[disabled=true]:!text-zinc-300',
                                                            prevButton: 'text-zinc-600 hover:bg-zinc-100',
                                                            nextButton: 'text-zinc-600 hover:bg-zinc-100',
                                                        },
                                                    }}
                                                    timeInputProps={{
                                                        labelPlacement: 'outside',
                                                        classNames: {
                                                            base: '!flex !flex-col justify-between gap-1.5 bg-white border border-zinc-200 p-2.5 rounded-md w-full',
                                                            label: '!text-zinc-700 text-xs font-medium select-none whitespace-nowrap mb-0',
                                                            inputWrapper:
                                                                '!bg-white !border !border-zinc-300 hover:!border-zinc-400 focus-within:!border-zinc-900 focus-within:!ring-1 focus-within:!ring-zinc-900 rounded-md h-9 px-2.5 w-full transition-colors flex items-center justify-center !text-zinc-950',
                                                            input: '!text-zinc-950 font-medium tabular-nums text-xs sm:text-sm flex items-center justify-center w-full whitespace-nowrap',
                                                            innerWrapper:
                                                                '!text-zinc-950 gap-1 justify-center items-center w-full',
                                                            segment:
                                                                '!text-zinc-950 data-[editable=true]:!text-zinc-950 data-[placeholder=true]:!text-zinc-500 font-medium tabular-nums text-xs sm:text-sm px-1 py-0.5 rounded focus:!bg-zinc-900 focus:!text-white whitespace-nowrap transition-colors',
                                                        },
                                                    }}
                                                    minValue={editMode ? undefined : today('America/Lima')}
                                                    isInvalid={Boolean(dateError)}
                                                    errorMessage={dateError ?? undefined}
                                                    visibleMonths={2}
                                                    CalendarBottomContent={
                                                        <div className="w-full border-t border-zinc-200 bg-white px-4 py-3">
                                                            <RadioGroup
                                                                onChange={(e) => asignDateRange(Number(e.target.value))}
                                                                aria-label="Accesos directos de estadía"
                                                                classNames={{
                                                                    base: 'w-full',
                                                                    wrapper:
                                                                        'flex-nowrap overflow-x-auto gap-1 rounded-md border border-zinc-200 bg-zinc-100 p-1',
                                                                }}
                                                                defaultValue="exact_dates"
                                                                orientation="horizontal"
                                                            >
                                                                <CustomRadio value="exact_dates" isDisabled>
                                                                    Noches
                                                                </CustomRadio>
                                                                <CustomRadio value="1">1 noche</CustomRadio>
                                                                <CustomRadio value="2">2 noches</CustomRadio>
                                                                <CustomRadio value="3">3 noches</CustomRadio>
                                                                <CustomRadio value="7">7 noches</CustomRadio>
                                                                <CustomRadio value="14">14 noches</CustomRadio>
                                                            </RadioGroup>
                                                        </div>
                                                    }
                                                />

                                                {/* Check-in / Check-out Confirmation Strip */}
                                                {value?.start && value?.end && (
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-px rounded-md border border-zinc-200 bg-zinc-200 overflow-hidden">
                                                        <div className="bg-zinc-50 px-3.5 py-2.5 flex items-center justify-between gap-2">
                                                            <span className="text-xs font-medium text-zinc-600">
                                                                Check-in
                                                            </span>
                                                            <span className="text-xs font-semibold text-zinc-950 tabular-nums">
                                                                {formatTwoDigits(value.start.day)}/
                                                                {formatTwoDigits(value.start.month)}/
                                                                {value.start.year} ·{' '}
                                                                {formatTwoDigits(value.start.hour || 0)}:
                                                                {formatTwoDigits(value.start.minute || 0)} hrs
                                                            </span>
                                                        </div>

                                                        <div className="bg-zinc-50 px-3.5 py-2.5 flex items-center justify-between gap-2">
                                                            <span className="text-xs font-medium text-zinc-600">
                                                                Check-out
                                                            </span>
                                                            <span className="text-xs font-semibold text-zinc-950 tabular-nums">
                                                                {formatTwoDigits(value.end.day)}/
                                                                {formatTwoDigits(value.end.month)}/
                                                                {value.end.year} ·{' '}
                                                                {formatTwoDigits(value.end.hour || 0)}:
                                                                {formatTwoDigits(value.end.minute || 0)} hrs
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    />
                                </div>

                                {/* Tariff & Subtotal */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                                    <div>
                                        <div className="flex items-center justify-between mb-2">
                                            <label
                                                htmlFor="precioHabitacion"
                                                className="block text-sm font-medium text-zinc-800"
                                            >
                                                Tarifa por noche
                                            </label>
                                            {isEditable ? (
                                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                                    <LockOpenIcon className="size-3.5" aria-hidden="true" />
                                                    <span>Editable</span>
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                                                    <LockClosedIcon className="size-3.5" aria-hidden="true" />
                                                    <span>Tarifa base</span>
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-stretch">
                                            <div
                                                className={cn(
                                                    'h-10 flex items-center flex-1 min-w-0 border border-zinc-300 px-3 transition-colors',
                                                    isEditable
                                                        ? 'bg-white rounded-md focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900'
                                                        : 'bg-zinc-50 rounded-l-md border-r-0'
                                                )}
                                            >
                                                <span className="text-xs font-medium text-zinc-500 mr-1.5 select-none">
                                                    S/
                                                </span>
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
                                                                'w-full bg-transparent text-sm font-semibold tabular-nums focus:outline-none placeholder:text-zinc-500',
                                                                isEditable
                                                                    ? 'text-zinc-950'
                                                                    : 'text-zinc-700 cursor-not-allowed'
                                                            )}
                                                        />
                                                    )}
                                                />
                                            </div>

                                            {!isEditable && (
                                                <Tooltip content="Desbloquear edición con código de autorización">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            sendVerificationCode(true);
                                                        }}
                                                        className="h-10 inline-flex items-center gap-1.5 rounded-r-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer shrink-0"
                                                    >
                                                        <LockClosedIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                        <span>Desbloquear</span>
                                                    </button>
                                                </Tooltip>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <span className="block text-sm font-medium text-zinc-800 mb-2">
                                            Subtotal de hospedaje
                                        </span>
                                        <div className="h-10 rounded-md border border-zinc-200 bg-zinc-50 px-3 flex items-center justify-between">
                                            <span className="text-xs text-zinc-500">
                                                {duracion} {duracion === 1 ? 'noche' : 'noches'}
                                            </span>
                                            <span className="text-base font-semibold text-zinc-950 tabular-nums">
                                                S/{watchedTotal.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            {/* SECTION 2: GUEST INFORMATION */}
                            <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
                                <div className="flex items-center gap-2 pb-4 border-b border-zinc-200">
                                    <IdentificationIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                    <h2 className="text-base font-semibold text-zinc-950">
                                        Datos del huésped
                                    </h2>
                                </div>

                                <div className="space-y-4">
                                    {/* Document Type & Searchable Number */}
                                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                                        <div className="sm:col-span-5">
                                            <label
                                                htmlFor="tipoDocumentoId"
                                                className="block text-sm font-medium text-zinc-800 mb-2"
                                            >
                                                Tipo de documento <span className="text-rose-700">*</span>
                                            </label>
                                            <Controller
                                                control={form.control}
                                                name="tipoDocumentoId"
                                                render={({ field: { value, onChange } }) => (
                                                    <div className="relative">
                                                        <select
                                                            id="tipoDocumentoId"
                                                            value={value}
                                                            onChange={onChange}
                                                            className={selectClass}
                                                        >
                                                            <option value="">Seleccionar tipo</option>
                                                            {tiposDocumento.map((tipo) => (
                                                                <option key={tipo.id} value={tipo.id}>
                                                                    {tipo.nombre}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <ChevronDownIcon
                                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                                                            aria-hidden="true"
                                                        />
                                                    </div>
                                                )}
                                            />
                                        </div>

                                        <div className="sm:col-span-7">
                                            <label
                                                htmlFor="numeroDocumento"
                                                className="block text-sm font-medium text-zinc-800 mb-2"
                                            >
                                                N° de documento <span className="text-rose-700">*</span>
                                            </label>
                                            <div className="flex items-stretch">
                                                <Controller
                                                    control={form.control}
                                                    name="numeroDocumento"
                                                    render={({ field: { value, onChange } }) => (
                                                        <input
                                                            value={value}
                                                            onChange={(v) => {
                                                                if (form.watch('tipoDocumentoId') === '') {
                                                                    addToast({
                                                                        title: 'Documento requerido',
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
                                                            placeholder="Ingrese número de documento"
                                                            className="h-10 flex-1 min-w-0 rounded-l-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:z-10 focus:outline-none transition-colors tabular-nums"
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
                                                    aria-label="Buscar datos del documento"
                                                    className="h-10 inline-flex items-center gap-1.5 rounded-r-md border border-l-0 border-zinc-300 bg-zinc-50 hover:bg-zinc-100 hover:border-zinc-400 px-3.5 text-xs font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-60 shrink-0"
                                                >
                                                    {searchingDoc ? (
                                                        <ArrowPathIcon
                                                            className="size-4 animate-spin text-zinc-700"
                                                            aria-hidden="true"
                                                        />
                                                    ) : (
                                                        <MagnifyingGlassIcon
                                                            className="size-4 text-zinc-600"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                    <span>{searchingDoc ? 'Buscando' : 'Buscar'}</span>
                                                </button>
                                            </div>
                                            {form.formState.errors.numeroDocumento && (
                                                <p className="mt-1.5 text-xs text-rose-700">
                                                    {form.formState.errors.numeroDocumento.message}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Full Name */}
                                    <div>
                                        <label
                                            htmlFor="nombreCompleto"
                                            className="block text-sm font-medium text-zinc-800 mb-2"
                                        >
                                            Nombre completo <span className="text-rose-700">*</span>
                                        </label>
                                        <div className="relative flex items-center">
                                            <UserIcon
                                                className="pointer-events-none absolute left-3 size-4 text-zinc-500"
                                                aria-hidden="true"
                                            />
                                            <Controller
                                                control={form.control}
                                                name="nombreCompleto"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        value={String(value || '')}
                                                        onChange={onChange}
                                                        id="nombreCompleto"
                                                        type="text"
                                                        placeholder="Nombres y apellidos o razón social"
                                                        className={`${fieldInputClass} pl-9`}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </div>

                                    {/* Phone & Address */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label
                                                htmlFor="telefono"
                                                className="block text-sm font-medium text-zinc-800 mb-2"
                                            >
                                                Teléfono <span className="text-rose-700">*</span>
                                            </label>
                                            <div className="relative flex items-center">
                                                <PhoneIcon
                                                    className="pointer-events-none absolute left-3 size-4 text-zinc-500"
                                                    aria-hidden="true"
                                                />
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
                                                            className={`${fieldInputClass} pl-9 tabular-nums`}
                                                        />
                                                    )}
                                                />
                                            </div>
                                            {form.formState.errors.telefono && (
                                                <p className="mt-1.5 text-xs text-rose-700">
                                                    {form.formState.errors.telefono.message}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="direccion"
                                                className="block text-sm font-medium text-zinc-800 mb-2"
                                            >
                                                Procedencia o dirección
                                            </label>
                                            <div className="relative flex items-center">
                                                <MapPinIcon
                                                    className="pointer-events-none absolute left-3 size-4 text-zinc-500"
                                                    aria-hidden="true"
                                                />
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
                                                            className={`${fieldInputClass} pl-9`}
                                                        />
                                                    )}
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Calendar Color Identifier */}
                                    <div className="pt-1">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-800">
                                                <TagIcon className="size-4 text-zinc-500" aria-hidden="true" />
                                                <span>Distintivo en calendario</span>
                                            </span>
                                            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600 tabular-nums">
                                                <span
                                                    className="size-3 rounded-full border border-zinc-300"
                                                    style={{ backgroundColor: currentColor }}
                                                    aria-hidden="true"
                                                />
                                                <span>{currentColor.toUpperCase()}</span>
                                            </span>
                                        </div>
                                        <Controller
                                            control={form.control}
                                            name="color"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="rounded-md border border-zinc-200 bg-zinc-50 p-3 overflow-x-auto">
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
                            </section>

                            {/* SECTION 3: MOBILITY & TRANSFERS */}
                            <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
                                <div
                                    className={cn(
                                        'flex flex-wrap items-center justify-between gap-3',
                                        recojo && 'pb-4 border-b border-zinc-200'
                                    )}
                                >
                                    <div className="space-y-0.5">
                                        <div className="flex items-center gap-2">
                                            <TruckIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                            <h2 className="text-base font-semibold text-zinc-950">
                                                Servicio de movilidad
                                            </h2>
                                        </div>
                                        <p className="text-xs text-zinc-600">
                                            Coordinación de recojo o traslado al aeropuerto o terminal terrestre.
                                        </p>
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
                                                size="sm"
                                                classNames={{
                                                    base: 'm-0',
                                                    wrapper: 'bg-zinc-200 group-data-[selected=true]:bg-zinc-900',
                                                    label: 'text-xs font-medium text-zinc-700',
                                                }}
                                            >
                                                {value ? 'Incluido' : 'Sin movilidad'}
                                            </Switch>
                                        )}
                                    />
                                </div>

                                {recojo && (
                                    <div className="mt-5 space-y-5">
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
                                                                aria-pressed={isSelected}
                                                                onClick={() =>
                                                                    onChange(
                                                                        option.id as 'recojo' | 'traslado' | 'ambos'
                                                                    )
                                                                }
                                                                className={cn(
                                                                    'flex flex-col justify-between p-3.5 rounded-md border text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900',
                                                                    isSelected
                                                                        ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900'
                                                                        : 'border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/50'
                                                                )}
                                                            >
                                                                <div className="flex items-center justify-between w-full mb-1.5">
                                                                    <span className="text-sm font-medium text-zinc-950">
                                                                        {option.title}
                                                                    </span>
                                                                    <span
                                                                        className={cn(
                                                                            'size-4 rounded-full border flex items-center justify-center shrink-0',
                                                                            isSelected
                                                                                ? 'border-zinc-900 bg-zinc-900'
                                                                                : 'border-zinc-300 bg-white'
                                                                        )}
                                                                        aria-hidden="true"
                                                                    >
                                                                        {isSelected && (
                                                                            <span className="size-1.5 rounded-full bg-white" />
                                                                        )}
                                                                    </span>
                                                                </div>
                                                                <span className="text-xs leading-relaxed text-zinc-600">
                                                                    {option.description}
                                                                </span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        />

                                        {/* Price, Payment & Pickup Time */}
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                            <div>
                                                <label
                                                    htmlFor="precioRecojo"
                                                    className="block text-sm font-medium text-zinc-800 mb-2"
                                                >
                                                    Costo del servicio
                                                </label>
                                                <div className="h-10 flex items-center rounded-md border border-zinc-300 bg-white px-3 hover:border-zinc-400 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900 transition-colors">
                                                    <span className="text-xs font-medium text-zinc-500 mr-1.5 select-none">
                                                        S/
                                                    </span>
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
                                                                className="w-full bg-transparent text-sm font-medium text-zinc-950 placeholder:text-zinc-500 focus:outline-none tabular-nums"
                                                            />
                                                        )}
                                                    />
                                                </div>
                                                {form.formState.errors.precioRecojo && (
                                                    <p className="mt-1.5 text-xs text-rose-700">
                                                        {form.formState.errors.precioRecojo.message}
                                                    </p>
                                                )}
                                            </div>

                                            <div>
                                                <label
                                                    htmlFor="tipoPagoRecojoId"
                                                    className="block text-sm font-medium text-zinc-800 mb-2"
                                                >
                                                    Medio de pago
                                                </label>
                                                <Controller
                                                    control={form.control}
                                                    name="tipoPagoRecojoId"
                                                    render={({ field: { value, onChange } }) => (
                                                        <div className="relative">
                                                            <select
                                                                id="tipoPagoRecojoId"
                                                                value={value || ''}
                                                                onChange={onChange}
                                                                className={selectClass}
                                                            >
                                                                <option value="">Seleccione</option>
                                                                {tiposPago.map((tipo) => (
                                                                    <option key={tipo.id} value={tipo.id}>
                                                                        {tipo.nombre}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                            <ChevronDownIcon
                                                                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                                                                aria-hidden="true"
                                                            />
                                                        </div>
                                                    )}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-zinc-800 mb-2">
                                                    Hora coordinada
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
                                                                base: 'w-full',
                                                                inputWrapper:
                                                                    '!bg-white border border-zinc-300 hover:!bg-white hover:border-zinc-400 focus-within:!border-zinc-900 focus-within:!ring-1 focus-within:!ring-zinc-900 text-zinc-950 rounded-md h-10 min-h-10 px-3 transition-colors',
                                                                input: '!text-zinc-950 font-medium text-sm tabular-nums',
                                                                segment:
                                                                    '!text-zinc-950 data-[editable=true]:!text-zinc-950 data-[placeholder=true]:!text-zinc-500 font-medium tabular-nums text-sm px-1 py-0.5 rounded focus:!bg-zinc-900 focus:!text-white focus:!outline-none transition-colors',
                                                            }}
                                                        />
                                                    )}
                                                />
                                            </div>
                                        </div>

                                        {/* Notes / Flight Reference */}
                                        <div>
                                            <label
                                                htmlFor="observation"
                                                className="block text-sm font-medium text-zinc-800 mb-2"
                                            >
                                                Detalles de vuelo o referencia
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
                                                        placeholder="Ej. Vuelo SKY 5120 llega a las 15:40 hrs. Pasajero solicita chofer con cartel."
                                                        className="w-full rounded-md border border-zinc-300 bg-white p-3 text-sm text-zinc-950 placeholder:text-zinc-500 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-colors resize-none"
                                                    />
                                                )}
                                            />
                                        </div>
                                    </div>
                                )}
                            </section>

                            {/* SECTION 4: REINGRESO SUB-SYSTEM (only on new reservation) */}
                            {!editMode && (
                                <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
                                    <div
                                        className={cn(
                                            'flex flex-wrap items-center justify-between gap-3',
                                            form.watch('esConReingreso') && 'pb-4 border-b border-zinc-200'
                                        )}
                                    >
                                        <div className="space-y-0.5">
                                            <div className="flex items-center gap-2">
                                                <ArrowPathIcon
                                                    className="size-4 text-zinc-500 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <h2 className="text-base font-semibold text-zinc-950">
                                                    Programar reingreso de huésped
                                                </h2>
                                            </div>
                                            <p className="text-xs text-zinc-600">
                                                Active esta opción si el pasajero saldrá temporalmente a un tour y regresará.
                                            </p>
                                        </div>

                                        <Controller
                                            control={form.control}
                                            name="esConReingreso"
                                            render={({ field: { value, onChange } }) => (
                                                <Switch
                                                    isSelected={value}
                                                    onValueChange={onChange}
                                                    size="sm"
                                                    classNames={{
                                                        base: 'm-0',
                                                        wrapper: 'bg-zinc-200 group-data-[selected=true]:bg-zinc-900',
                                                        label: 'text-xs font-medium text-zinc-700',
                                                    }}
                                                >
                                                    {value ? 'Con reingreso' : 'Sin reingreso'}
                                                </Switch>
                                            )}
                                        />
                                    </div>

                                    {form.watch('esConReingreso') && (
                                        <div className="mt-5">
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
                                </section>
                            )}
                        </div>

                        {/* RIGHT STICKY RAIL: PAYMENT, BILLING & SUMMARY (4 cols) */}
                        <aside className="lg:col-span-4 lg:sticky lg:top-6 space-y-6 min-w-0">
                            <section className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6 space-y-5">
                                <div className="flex items-center gap-2 pb-4 border-b border-zinc-200">
                                    <CreditCardIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                    <h2 className="text-base font-semibold text-zinc-950">
                                        Pago y comprobante
                                    </h2>
                                </div>

                                <div className="space-y-4">
                                    {/* Main Payment Method */}
                                    <div>
                                        <label
                                            htmlFor="tipoPagoId"
                                            className="block text-sm font-medium text-zinc-800 mb-2"
                                        >
                                            Medio de pago principal <span className="text-rose-700">*</span>
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="tipoPagoId"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="relative">
                                                    <select
                                                        value={value}
                                                        onChange={(e) => {
                                                            onChange(e);
                                                            handleTipoPagoChange(e.target.value);
                                                        }}
                                                        id="tipoPagoId"
                                                        className={selectClass}
                                                    >
                                                        <option value="">Seleccionar forma de pago</option>
                                                        {tiposPago.map((tipo) => (
                                                            <option key={tipo.id} value={tipo.id}>
                                                                {tipo.nombre}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <ChevronDownIcon
                                                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                                                        aria-hidden="true"
                                                    />
                                                </div>
                                            )}
                                        />
                                    </div>

                                    {/* Advance Received */}
                                    <div>
                                        <label
                                            htmlFor="adelanto"
                                            className="block text-sm font-medium text-zinc-800 mb-2"
                                        >
                                            Adelanto recibido
                                        </label>
                                        <div
                                            className={cn(
                                                'h-10 flex items-center rounded-md border border-zinc-300 bg-white px-3 transition-colors',
                                                isFaltaPagar
                                                    ? 'bg-zinc-50 opacity-75 cursor-not-allowed'
                                                    : 'hover:border-zinc-400 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900'
                                            )}
                                        >
                                            <span className="text-xs font-medium text-zinc-500 mr-1.5 select-none">
                                                S/
                                            </span>
                                            <Controller
                                                control={form.control}
                                                name="adelanto"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        value={isFaltaPagar ? 0 : value}
                                                        disabled={isFaltaPagar}
                                                        onChange={(e) => {
                                                            const tipoPagoId = form.watch('tipoPagoId');
                                                            if (!tipoPagoId || tipoPagoId.length === 0) {
                                                                addToast({
                                                                    title: 'Medio requerido',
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
                                                        className={cn(
                                                            'w-full bg-transparent text-sm font-semibold text-zinc-950 placeholder:text-zinc-500 focus:outline-none tabular-nums',
                                                            isFaltaPagar && 'text-zinc-500 cursor-not-allowed'
                                                        )}
                                                    />
                                                )}
                                            />
                                        </div>
                                    </div>

                                    {/* Receipt / Comprobante Type */}
                                    {!isFaltaPagar ? (
                                        <div>
                                            <label
                                                htmlFor="comprobantePagoId"
                                                className="flex items-center gap-1.5 text-sm font-medium text-zinc-800 mb-2"
                                            >
                                                <DocumentTextIcon
                                                    className="size-4 text-zinc-500 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <span>
                                                    Comprobante de pago <span className="text-rose-700">*</span>
                                                </span>
                                            </label>
                                            <Controller
                                                control={form.control}
                                                name="comprobantePagoId"
                                                render={({ field: { value, onChange } }) => (
                                                    <div className="relative">
                                                        <select
                                                            value={value || ''}
                                                            onChange={onChange}
                                                            id="comprobantePagoId"
                                                            className={selectClass}
                                                        >
                                                            <option value="">Seleccionar comprobante</option>
                                                            {tiposComprobantePago?.map((tipo) => (
                                                                <option key={tipo.id} value={tipo.id.toString()}>
                                                                    {tipo.nombre} {tipo.serie ? `(${tipo.serie})` : ''}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <ChevronDownIcon
                                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                                                            aria-hidden="true"
                                                        />
                                                    </div>
                                                )}
                                            />
                                        </div>
                                    ) : (
                                        <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 text-xs text-zinc-700 leading-relaxed">
                                            No se emitirá ningún comprobante porque el medio de pago seleccionado es{' '}
                                            <strong className="font-semibold text-zinc-950">Falta pagar</strong>.
                                        </div>
                                    )}

                                    {/* Financial Ledger Breakdown */}
                                    <div className="rounded-md border border-zinc-200 bg-zinc-50 p-4 space-y-2.5">
                                        <div className="flex items-center justify-between text-sm text-zinc-600">
                                            <span>Subtotal habitación</span>
                                            <span className="font-medium text-zinc-900 tabular-nums text-right">
                                                S/{watchedTotal.toFixed(2)}
                                            </span>
                                        </div>

                                        {recojo && (
                                            <div className="flex items-center justify-between text-sm text-zinc-600">
                                                <span>Movilidad</span>
                                                <span className="font-medium text-zinc-900 tabular-nums text-right">
                                                    +S/{watchedRecojoPrecio.toFixed(2)}
                                                </span>
                                            </div>
                                        )}

                                        <div className="flex items-center justify-between text-sm text-zinc-600">
                                            <span>Adelanto registrado</span>
                                            <span
                                                className={cn(
                                                    'font-medium tabular-nums text-right',
                                                    watchedAdelanto > 0 ? 'text-emerald-700' : 'text-zinc-600'
                                                )}
                                            >
                                                -S/{watchedAdelanto.toFixed(2)}
                                            </span>
                                        </div>

                                        <div className="border-t border-zinc-200 pt-3 flex items-baseline justify-between gap-2">
                                            <div>
                                                <span className="block text-sm font-semibold text-zinc-950">
                                                    Saldo pendiente
                                                </span>
                                                <span className="block text-xs text-zinc-500">
                                                    Por cobrar al check-in
                                                </span>
                                            </div>
                                            <span className="text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums text-right">
                                                S/{balancePending.toFixed(2)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Submit & Secondary Actions */}
                                    <div className="pt-1 space-y-2.5">
                                        <button
                                            type="submit"
                                            className="w-full h-10 inline-flex items-center justify-center rounded-md bg-zinc-900 hover:bg-zinc-800 px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                        >
                                            {editMode ? 'Actualizar reserva' : 'Confirmar reserva'}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                cleanCurrentRoom();
                                                cleanRoomNumber();
                                                cleanPrecio();
                                                setOpenForm(false);
                                                router.back();
                                            }}
                                            className="w-full h-10 inline-flex items-center justify-center rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-4 text-sm font-medium text-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                        >
                                            Regresar
                                        </button>

                                        {editMode && (
                                            <div className="pt-2 border-t border-zinc-200">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        sendVerificationCode(false);
                                                    }}
                                                    className="w-full h-10 inline-flex items-center justify-center rounded-md border border-rose-200 bg-white hover:bg-rose-50 hover:border-rose-300 px-4 text-sm font-medium text-rose-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700 transition-colors cursor-pointer"
                                                >
                                                    Cancelar reservación
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <p className="text-xs text-zinc-500">
                                        Los campos marcados con <span className="text-rose-700 font-medium">*</span> son obligatorios.
                                    </p>
                                </div>
                            </section>
                        </aside>
                    </div>
                </form>
            </div>
        </FormProvider>
    );
};

export default FormReservation;

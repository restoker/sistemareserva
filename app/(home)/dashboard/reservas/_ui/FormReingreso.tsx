'use client';

import React, { useMemo, useRef, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Habitacion, TipoPago } from '@/interfaces';
import { priceBaseOnDate } from '@/lib/priceBaseOnDate';
import { getReservasByRoomAction } from '@/server/actions/reservas/get-reservas-by-room';
import { validatCodeAction } from '@/server/actions/validate-code-for-action';
import { CrearReservaInput } from '@/types/crear-reserva-schema';
import {
    ChevronDownIcon,
    LockClosedIcon,
    LockOpenIcon,
} from '@heroicons/react/24/outline';
import { TruckIcon } from '@/components/IconRecojo';
import {
    addToast,
    cn,
    DateRangePicker,
    Radio,
    RadioGroup,
    TimeInput,
    Tooltip,
} from '@heroui/react';
import { now, parseAbsoluteToLocal, toCalendarDate, today, ZonedDateTime } from '@internationalized/date';

const sides = [
    { id: 1, name: 'Sin movilidad' },
    { id: 2, name: 'Con movilidad' },
];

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

interface FormReingresoProps {
    roomId: string;
    habitaciones: Habitacion[];
    loading: boolean;
    setLoading: (loading: boolean) => void;
    setOpen: (open: boolean) => void;
    tiposPago: TipoPago[];
    setDurarionReingreso: (duracion: number) => void;
    durarionReingreso: number;
}

const formatTwoDigits = (n: number) => (n < 10 ? `0${n}` : `${n}`);

const FormReingreso: React.FC<FormReingresoProps> = ({
    roomId,
    habitaciones,
    setLoading,
    setOpen,
    tiposPago,
    setDurarionReingreso,
    durarionReingreso,
}) => {
    const form = useFormContext<CrearReservaInput>();
    const sortedHabitaciones = [...habitaciones].sort((a, b) => a.numero - b.numero);
    const [roomUnavailable, setRoomUnavailable] = useState<ZonedDateTime[][]>([]);
    const [value, setValue] = useState('');
    const [isEditable, setIsEditable] = useState(false);
    const requestCounterRef = useRef(0);

    const mainTipoPagoId = form.watch('tipoPagoId');
    const selectedMainTipoPago = tiposPago.find((t) => t.id === mainTipoPagoId);
    const isFaltaPagar = selectedMainTipoPago?.nombre?.trim().toLowerCase() === 'falta pagar';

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
            if (value.length === 0 || value === '') {
                addToast({
                    title: 'Error',
                    description: 'No se ha seleccionado una habitación para reingreso',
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
                setIsEditable(true);
            }
        }
    };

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

    const daysBetween = (date1: Date, date2: Date) => {
        const ONE_DAY_MS = 1000 * 60 * 60 * 24;
        const differenceMs = Math.abs(+date1 - +date2);
        return Math.round(differenceMs / ONE_DAY_MS);
    };

    const calculatePrice = (days: number) => {
        const totalPrice =
            days * (form.watch('precioHabitacionReingreso') || 0) +
            priceBaseOnDate(form.watch('dataRangeReingreso')!, form.watch('precioHabitacionReingreso') || 0);
        form.setValue('totalReingreso', totalPrice);
    };

    const mainDataRange = form.watch('dataRange');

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

    const validateReingresoDates = (start: ZonedDateTime, end: ZonedDateTime): string | null => {
        const reingresoStart = zonedToLocalDate(start);
        const reingresoEnd = zonedToLocalDate(end);

        if (mainDataRange?.start) {
            const mainStart = zonedToLocalDate(mainDataRange.start);
            if (reingresoStart < mainStart) {
                return 'La fecha de reingreso no puede ser anterior a la fecha de ingreso de la reserva principal.';
            }
        }
        if (reingresoEnd <= reingresoStart) {
            return 'La fecha de salida del reingreso debe ser posterior a su fecha de entrada.';
        }
        return null;
    };

    const asignDateRange = (numberDays: number) => {
        const currentNow = now('America/Lima');
        const baseStart =
            mainDataRange?.start && mainDataRange.start.compare(currentNow) > 0
                ? mainDataRange.start
                : currentNow;
        const end = baseStart.add({ days: numberDays });
        const error = validateReingresoDates(baseStart, end);
        if (error) {
            form.setError('dataRangeReingreso', { type: 'manual', message: error });
            addToast({
                title: 'Fecha de reingreso no válida',
                description: error,
                color: 'warning',
            });
            return;
        }
        form.clearErrors('dataRangeReingreso');
        setDurarionReingreso(numberDays);
        form.setValue('dataRangeReingreso', {
            start: baseStart,
            end,
        });
        calculatePrice(numberDays);
    };

    const minReingresoValue = useMemo(() => {
        const hoy = today('America/Lima');
        if (!mainDataRange?.start) return hoy;
        const mainStartDate = toCalendarDate(mainDataRange.start);
        return mainStartDate.compare(hoy) > 0 ? mainStartDate : hoy;
    }, [mainDataRange]);

    const dataUnAvailable = useMemo(() => {
        if (value && roomId && value === roomId && mainDataRange?.start && mainDataRange?.end) {
            return [
                ...roomUnavailable,
                [mainDataRange.start, mainDataRange.end.add({ days: -1 })],
            ];
        }
        return roomUnavailable;
    }, [roomUnavailable, value, roomId, mainDataRange]);

    const clearReingresoRoom = () => {
        requestCounterRef.current += 1;
        setValue('');
        setRoomUnavailable([]);
        setDurarionReingreso(0);
        form.setValue('habitacionIdReingreso', '', { shouldValidate: true });
        form.setValue('precioHabitacionReingreso', 0, { shouldValidate: true });
        form.setValue('totalReingreso', 0, { shouldValidate: true });
    };

    const searchreservationofRoom = async (id: string) => {
        const selectedRoom = sortedHabitaciones[Number(id)];
        if (!selectedRoom) {
            clearReingresoRoom();
            return;
        }

        const requestId = ++requestCounterRef.current;
        const idRoom = selectedRoom.id;
        const precioCurrentRoom = selectedRoom.precio;

        setLoading(true);
        setValue(idRoom);
        form.setValue('habitacionIdReingreso', idRoom, {
            shouldDirty: true,
            shouldValidate: true,
            shouldTouch: true,
        });
        form.setValue('precioHabitacionReingreso', precioCurrentRoom, {
            shouldDirty: true,
            shouldValidate: true,
            shouldTouch: true,
        });

        try {
            const { ok, data, msg } = await getReservasByRoomAction(idRoom);
            if (requestId !== requestCounterRef.current) return;

            if (!ok) {
                setRoomUnavailable([]);
                addToast({
                    title: 'Error',
                    description: msg || 'No se pudieron obtener las fechas ocupadas de la habitación',
                    color: 'danger',
                });
                return;
            }

            const dataNoDisponible = (data ?? []).map((reservaItem) => {
                const fechaEntrada = parseAbsoluteToLocal(new Date(reservaItem.fechaEntrada).toISOString());
                const fechaSalida = parseAbsoluteToLocal(new Date(reservaItem.fechaSalida).toISOString()).add({
                    days: -1,
                });
                return [fechaEntrada, fechaSalida];
            });

            setRoomUnavailable(dataNoDisponible);
        } catch {
            if (requestId !== requestCounterRef.current) return;
            setRoomUnavailable([]);
            addToast({
                title: 'Error de conexión',
                description: 'No se pudieron consultar las reservas de la habitación seleccionada.',
                color: 'danger',
            });
        } finally {
            if (requestId === requestCounterRef.current) {
                setLoading(false);
            }
        }
    };

    const selectClass =
        'h-10 w-full appearance-none rounded-md border border-zinc-300 bg-white pl-3 pr-9 text-sm text-zinc-950 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-colors cursor-pointer';

    return (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-4 sm:p-5 space-y-5">
            {/* Room Selector */}
            <div>
                <label htmlFor="locationReingreso" className="block text-sm font-medium text-zinc-800 mb-2">
                    Habitación asignada para reingreso <span className="text-rose-700">*</span>
                </label>
                <div className="relative">
                    <select
                        onChange={async (e) => {
                            if (e.target.value.length === 0 || e.target.value.trim() === '') {
                                clearReingresoRoom();
                                return;
                            }
                            await searchreservationofRoom(e.target.value);
                        }}
                        id="locationReingreso"
                        name="locationReingreso"
                        defaultValue=""
                        className={selectClass}
                    >
                        <option value="">Seleccione la habitación de reingreso</option>
                        {sortedHabitaciones.map((habitacion, index) => (
                            <option key={habitacion.id} value={index}>
                                Habitación {habitacion.numero}{' '}
                                {habitacion.tipoHabitacion?.nombre ? `· ${habitacion.tipoHabitacion.nombre}` : ''} · S/
                                {Number(habitacion.precio).toFixed(2)}/noche
                            </option>
                        ))}
                    </select>
                    <ChevronDownIcon
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                    />
                </div>
            </div>

            {/* Form body when room is selected */}
            {value.length !== 0 && value.trim() !== '' ? (
                <div className="space-y-5">
                    {/* Pricing & Duration */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label
                                    htmlFor="precioHabitacionReingreso"
                                    className="block text-sm font-medium text-zinc-800"
                                >
                                    Tarifa por noche <span className="text-rose-700">*</span>
                                </label>
                                {isEditable ? (
                                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                        <LockOpenIcon className="size-3.5" aria-hidden="true" />
                                        <span>Editable</span>
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                                        <LockClosedIcon className="size-3.5" aria-hidden="true" />
                                        <span>Bloqueado</span>
                                    </span>
                                )}
                            </div>

                            <div className="flex items-stretch">
                                <div
                                    className={cn(
                                        'h-10 flex items-center flex-1 min-w-0 border border-zinc-300 px-3 transition-colors',
                                        isEditable
                                            ? 'bg-white rounded-md focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900'
                                            : 'bg-white rounded-l-md border-r-0'
                                    )}
                                >
                                    <span className="text-xs font-medium text-zinc-500 mr-1.5 select-none">S/</span>
                                    <Controller
                                        control={form.control}
                                        name="precioHabitacionReingreso"
                                        render={({ field: { value, onChange } }) => (
                                            <input
                                                value={value}
                                                onChange={(e) => {
                                                    const newValue = parseFloat(e.target.value);
                                                    onChange(newValue);
                                                    const range = form.watch('dataRangeReingreso') as {
                                                        start: { year: number; month: number; day: number };
                                                        end: { year: number; month: number; day: number };
                                                    };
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
                                                id="precioHabitacionReingreso"
                                                name="precioHabitacionReingreso"
                                                type="number"
                                                step="0.1"
                                                min="0"
                                                readOnly={!isEditable}
                                                placeholder="0.00"
                                                className={cn(
                                                    'w-full bg-transparent text-sm font-semibold outline-none tabular-nums placeholder:text-zinc-500',
                                                    isEditable ? 'text-zinc-950' : 'text-zinc-700 cursor-not-allowed'
                                                )}
                                            />
                                        )}
                                    />
                                </div>
                                {!isEditable && (
                                    <Tooltip content="Solicitar código para modificar precio">
                                        <button
                                            type="button"
                                            onClick={(e) => {
                                                e.preventDefault();
                                                sendVerificationCode(true);
                                            }}
                                            className="h-10 inline-flex items-center gap-1.5 rounded-r-md border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 px-3 text-xs font-medium text-zinc-800 transition-colors cursor-pointer shrink-0"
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
                                Duración de reingreso
                            </span>
                            <div className="h-10 flex items-center justify-between rounded-md border border-zinc-200 bg-white px-3">
                                <span className="text-sm font-semibold text-zinc-950 tabular-nums">
                                    {durarionReingreso} {durarionReingreso === 1 ? 'noche' : 'noches'}
                                </span>
                                <span className="text-xs text-zinc-500">Calculado automáticamente</span>
                            </div>
                        </div>
                    </div>

                    {/* Date Range Picker */}
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="block text-sm font-medium text-zinc-800">
                                Periodo de fechas para reingreso <span className="text-rose-700">*</span>
                            </label>
                            <span className="text-xs text-zinc-500">Lima (UTC-5)</span>
                        </div>

                        <Controller
                            control={form.control}
                            name="dataRangeReingreso"
                            rules={{ required: true }}
                            render={({ field: { value, onChange } }) => (
                                <div className="space-y-3">
                                    <DateRangePicker
                                        className="w-full"
                                        value={value}
                                        labelPlacement="outside-top"
                                        pageBehavior="single"
                                        aria-label="Seleccionar fechas de reingreso"
                                        hideTimeZone
                                        granularity="minute"
                                        isDateUnavailable={(date) =>
                                            [...dataUnAvailable].some(
                                                (interval) =>
                                                    date.compare(interval[0]) >= 0 &&
                                                    date.compare(interval[1]) <= 0
                                            )
                                        }
                                        onChange={(range) => {
                                            if (range && range.start && range.end) {
                                                const error = validateReingresoDates(range.start, range.end);
                                                if (error) {
                                                    form.setError('dataRangeReingreso', {
                                                        type: 'manual',
                                                        message: error,
                                                    });
                                                    addToast({
                                                        title: 'Fecha de reingreso no válida',
                                                        description: error,
                                                        color: 'warning',
                                                    });
                                                } else {
                                                    form.clearErrors('dataRangeReingreso');
                                                }
                                                onChange({
                                                    start: range.start ? range.start : '',
                                                    end: range.end ? range.end : '',
                                                });
                                                const days = daysBetween(
                                                    new Date(
                                                        `${range.start.year}-${range.start.month}-${range.start.day}`
                                                    ),
                                                    new Date(`${range.end.year}-${range.end.month}-${range.end.day}`)
                                                );
                                                setDurarionReingreso(days);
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
                                        minValue={minReingresoValue}
                                        isInvalid={Boolean(form.formState.errors.dataRangeReingreso)}
                                        errorMessage={
                                            form.formState.errors.dataRangeReingreso?.message as string | undefined
                                        }
                                        visibleMonths={2}
                                        CalendarBottomContent={
                                            <div className="w-full border-t border-zinc-200 bg-white px-4 py-3">
                                                <RadioGroup
                                                    onChange={(e) => asignDateRange(Number(e.target.value))}
                                                    aria-label="Accesos directos de estadía reingreso"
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

                                    {value?.start && value?.end && (
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-px rounded-md border border-zinc-200 bg-zinc-200 overflow-hidden">
                                            <div className="bg-white px-3.5 py-2.5 flex items-center justify-between gap-2">
                                                <span className="text-xs font-medium text-zinc-600">
                                                    Check-in reingreso
                                                </span>
                                                <span className="text-xs font-semibold text-zinc-950 tabular-nums">
                                                    {formatTwoDigits(value.start.day)}/
                                                    {formatTwoDigits(value.start.month)}/
                                                    {value.start.year} ·{' '}
                                                    {formatTwoDigits(value.start.hour || 0)}:
                                                    {formatTwoDigits(value.start.minute || 0)} hrs
                                                </span>
                                            </div>
                                            <div className="bg-white px-3.5 py-2.5 flex items-center justify-between gap-2">
                                                <span className="text-xs font-medium text-zinc-600">
                                                    Check-out reingreso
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

                    {/* Financial Total & Advance */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="totalReingreso" className="block text-sm font-medium text-zinc-800 mb-2">
                                Total a pagar (reingreso)
                            </label>
                            <div className="h-10 flex items-center rounded-md border border-zinc-200 bg-white px-3">
                                <span className="text-xs font-medium text-zinc-500 mr-1.5 select-none">S/</span>
                                <Controller
                                    control={form.control}
                                    name="totalReingreso"
                                    render={({ field: { value } }) => (
                                        <input
                                            value={value || 0}
                                            disabled
                                            readOnly
                                            id="totalReingreso"
                                            name="totalReingreso"
                                            type="number"
                                            step="0.01"
                                            placeholder="0.00"
                                            className="w-full bg-transparent text-sm font-semibold text-zinc-950 outline-none tabular-nums"
                                        />
                                    )}
                                />
                                <span className="text-xs text-zinc-500 select-none ml-1.5">SOL</span>
                            </div>
                        </div>

                        <div>
                            <label
                                htmlFor="adelantoReingreso"
                                className="block text-sm font-medium text-zinc-800 mb-2"
                            >
                                Adelanto (reingreso)
                            </label>
                            <div
                                className={cn(
                                    'h-10 flex items-center rounded-md border border-zinc-300 bg-white px-3 transition-colors',
                                    isFaltaPagar
                                        ? 'bg-zinc-50 opacity-75 cursor-not-allowed'
                                        : 'hover:border-zinc-400 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900'
                                )}
                            >
                                <span className="text-xs font-medium text-zinc-500 mr-1.5 select-none">S/</span>
                                <Controller
                                    control={form.control}
                                    name="adelantoReingreso"
                                    render={({ field: { value, onChange } }) => (
                                        <input
                                            value={isFaltaPagar ? 0 : value}
                                            disabled={isFaltaPagar}
                                            onChange={(e) => {
                                                if (!form.watch('tipoPagoId') || form.watch('tipoPagoId').length === 0) {
                                                    addToast({
                                                        title: 'Atención',
                                                        description:
                                                            'Antes de agregar un monto de adelanto, seleccione un método de pago en el formulario principal',
                                                        color: 'warning',
                                                        shouldShowTimeoutProgress: true,
                                                    });
                                                    return;
                                                }
                                                onChange(Number(e.target.value));
                                            }}
                                            id="adelantoReingreso"
                                            name="adelantoReingreso"
                                            type="number"
                                            step="0.1"
                                            min="0"
                                            placeholder="0.00"
                                            className={cn(
                                                'w-full bg-transparent text-sm font-semibold text-zinc-950 placeholder:text-zinc-500 outline-none tabular-nums',
                                                isFaltaPagar && 'text-zinc-500 cursor-not-allowed'
                                            )}
                                        />
                                    )}
                                />
                                <span className="text-xs text-zinc-500 select-none ml-1.5">SOL</span>
                            </div>
                        </div>
                    </div>

                    {/* Recojo / Traslado Sub-panel */}
                    <div className="rounded-lg border border-zinc-200 bg-white p-4 space-y-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                                <TruckIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                                <div>
                                    <span className="block text-sm font-medium text-zinc-950">
                                        Movilidad para el reingreso
                                    </span>
                                    <span className="block text-xs text-zinc-600">
                                        Traslado hacia o desde terminal o aeropuerto.
                                    </span>
                                </div>
                            </div>

                            <Controller
                                control={form.control}
                                name="recojoReingreso"
                                render={({ field: { value, onChange } }) => (
                                    <div className="inline-flex rounded-md border border-zinc-200 bg-zinc-100 p-1 self-start sm:self-auto">
                                        {sides.map((side) => {
                                            const isSelected = value ? side.id === 2 : side.id === 1;
                                            return (
                                                <button
                                                    key={side.id}
                                                    type="button"
                                                    onClick={() => onChange(side.id === 2)}
                                                    className={cn(
                                                        'px-3 py-1 rounded text-xs font-medium transition-colors cursor-pointer select-none',
                                                        isSelected
                                                            ? 'bg-zinc-900 text-white'
                                                            : 'text-zinc-600 hover:text-zinc-950 bg-transparent'
                                                    )}
                                                >
                                                    {side.name}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            />
                        </div>

                        {form.watch('recojoReingreso') && (
                            <div className="space-y-4 pt-4 border-t border-zinc-200">
                                <div>
                                    <span className="block text-sm font-medium text-zinc-800 mb-2">
                                        Modalidad de transporte
                                    </span>
                                    <Controller
                                        name="servicioMobilidadReingreso"
                                        control={form.control}
                                        render={({ field: { value, onChange } }) => (
                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                {trasladoOption.map((traslado) => {
                                                    const isSelected = value === traslado.id;
                                                    return (
                                                        <button
                                                            key={traslado.id}
                                                            type="button"
                                                            aria-pressed={isSelected}
                                                            onClick={() =>
                                                                onChange(traslado.id as 'recojo' | 'traslado' | 'ambos')
                                                            }
                                                            className={cn(
                                                                'flex flex-col justify-between p-3 rounded-md border text-left transition-colors cursor-pointer select-none',
                                                                isSelected
                                                                    ? 'border-zinc-900 bg-zinc-50 ring-1 ring-zinc-900'
                                                                    : 'border-zinc-200 bg-white hover:border-zinc-300'
                                                            )}
                                                        >
                                                            <div className="flex items-center justify-between mb-1">
                                                                <span className="text-sm font-medium text-zinc-950">
                                                                    {traslado.title}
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
                                                            <span className="text-xs text-zinc-600 leading-snug">
                                                                {traslado.description}
                                                            </span>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    />
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <label
                                            htmlFor="precioRecojoReingreso"
                                            className="block text-sm font-medium text-zinc-800 mb-2"
                                        >
                                            Precio de transporte
                                        </label>
                                        <div className="h-10 flex items-center rounded-md border border-zinc-300 bg-white px-3 hover:border-zinc-400 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900 transition-colors">
                                            <span className="text-xs font-medium text-zinc-500 mr-1.5 select-none">
                                                S/
                                            </span>
                                            <Controller
                                                control={form.control}
                                                name="precioRecojoReingreso"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        value={value}
                                                        onChange={(e) => onChange(Number(e.target.value))}
                                                        id="precioRecojoReingreso"
                                                        name="precioRecojoReingreso"
                                                        type="number"
                                                        step="0.1"
                                                        placeholder="0.00"
                                                        className="w-full bg-transparent text-sm font-medium text-zinc-950 placeholder:text-zinc-500 outline-none tabular-nums"
                                                    />
                                                )}
                                            />
                                        </div>
                                        {form.formState.errors.precioRecojoReingreso && (
                                            <p className="text-rose-700 text-xs mt-1.5">
                                                {form.formState.errors.precioRecojoReingreso.message}
                                            </p>
                                        )}
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="tipoPagoRecojoReingresoId"
                                            className="block text-sm font-medium text-zinc-800 mb-2"
                                        >
                                            Medio de pago <span className="text-rose-700">*</span>
                                        </label>
                                        <div className="relative">
                                            <Controller
                                                control={form.control}
                                                name="tipoPagoRecojoReingresoId"
                                                render={({ field: { value, onChange } }) => (
                                                    <>
                                                        <select
                                                            onChange={onChange}
                                                            value={value}
                                                            id="tipoPagoRecojoReingresoId"
                                                            name="tipoPagoRecojoReingresoId"
                                                            className={selectClass}
                                                        >
                                                            <option value="">Seleccione método</option>
                                                            {tiposPago.map((tipo) => (
                                                                <option key={tipo.id} value={tipo.id}>
                                                                    {tipo.nombre}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <ChevronDownIcon
                                                            aria-hidden="true"
                                                            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                                                        />
                                                    </>
                                                )}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-zinc-800 mb-2">
                                            Hora coordinada
                                        </label>
                                        <Controller
                                            control={form.control}
                                            name="horaRecojoReingreso"
                                            render={({ field: { value, onChange } }) => (
                                                <TimeInput
                                                    name="horaRecojoReingreso"
                                                    aria-label="Hora de transporte reingreso"
                                                    value={value}
                                                    onChange={onChange}
                                                    classNames={{
                                                        base: 'w-full',
                                                        inputWrapper:
                                                            '!bg-white border border-zinc-300 hover:!bg-white hover:border-zinc-400 focus-within:!border-zinc-900 focus-within:!ring-1 focus-within:!ring-zinc-900 rounded-md h-10 min-h-10 px-3 transition-colors',
                                                        input: '!text-zinc-950 font-medium tabular-nums text-sm',
                                                        segment:
                                                            '!text-zinc-950 data-[editable=true]:!text-zinc-950 data-[placeholder=true]:!text-zinc-500 font-medium tabular-nums text-sm px-1 py-0.5 rounded focus:!bg-zinc-900 focus:!text-white focus:!outline-none transition-colors',
                                                    }}
                                                />
                                            )}
                                        />
                                        {form.formState.errors.horaRecojo && (
                                            <p className="text-rose-700 text-xs mt-1.5">
                                                {form.formState.errors.horaRecojo.message}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="observacionReingreso"
                                        className="block text-sm font-medium text-zinc-800 mb-2"
                                    >
                                        Observaciones de reingreso
                                    </label>
                                    <Controller
                                        control={form.control}
                                        name="observacionReingreso"
                                        render={({ field: { value, onChange } }) => (
                                            <textarea
                                                value={value}
                                                onChange={onChange}
                                                id="observacionReingreso"
                                                name="observacionReingreso"
                                                rows={2}
                                                placeholder="Detalles de vuelo, empresa de bus o solicitudes especiales..."
                                                className="w-full rounded-md border border-zinc-300 bg-white p-3 text-sm text-zinc-950 placeholder:text-zinc-500 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 focus:outline-none transition-colors resize-none"
                                            />
                                        )}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            ) : null}
        </div>
    );
};

export default FormReingreso;

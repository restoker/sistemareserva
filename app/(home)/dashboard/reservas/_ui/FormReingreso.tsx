'use client';

import React, { useEffect, useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Habitacion, TipoPago } from '@/interfaces';
import { priceBaseOnDate } from '@/lib/priceBaseOnDate';
import { getReservasByRoomAction } from '@/server/actions/reservas/get-reservas-by-room';
import { validatCodeAction } from '@/server/actions/validate-code-for-action';
import { CrearReservaInput } from '@/types/crear-reserva-schema';
import { CheckCircleIcon } from '@heroicons/react/20/solid';
import {
    ArrowPathIcon,
    BanknotesIcon,
    BuildingOfficeIcon,
    CalendarIcon,
    ChatBubbleBottomCenterTextIcon,
    ChevronDownIcon,
    ClockIcon,
    CreditCardIcon,
    CurrencyDollarIcon,
    PencilIcon,
    SparklesIcon,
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
import { now, parseAbsoluteToLocal, today, ZonedDateTime } from '@internationalized/date';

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

const FormReingreso: React.FC<FormReingresoProps> = ({
    roomId,
    habitaciones,
    // loading,
    setLoading,
    setOpen,
    tiposPago,
    setDurarionReingreso,
    durarionReingreso,
}) => {
    const form = useFormContext<CrearReservaInput>();
    const sortedHabitaciones = [...habitaciones].sort((a, b) => a.numero - b.numero);
    const [dataUnAvailable, setDataUnAvailable] = useState<ZonedDateTime[][]>([]);
    const [value, setValue] = useState('');
    const [isEditable, setIsEditable] = useState(false);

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

    const asignDateRange = (numberDays: number) => {
        setDurarionReingreso(numberDays);
        form.setValue('dataRangeReingreso', {
            start: now('America/Lima'),
            end: now('America/Lima').add({ days: numberDays }),
        });
        calculatePrice(numberDays);
    };

    useEffect(() => {
        if (value.length === 0) return;
        if (!roomId) return;
        let suscription: ReturnType<typeof form.watch>;
        if (value === roomId) {
            suscription = form.watch((value, { name }) => {
                if (name === 'dataRange') {
                    const start = value.dataRange?.start;
                    const end = value.dataRange?.end !== undefined ? value.dataRange.end : null;
                    if (start && end) {
                        setDataUnAvailable([...dataUnAvailable, [start, (end as any).add({ days: -1 })]]);
                    }
                }
            });
        }
        return () => {
            suscription?.unsubscribe();
        };
    }, [form.watch, value]);

    const searchreservationofRoom = async (id: string) => {
        setLoading(true);
        const idRoom = sortedHabitaciones[Number(id)].id;
        form.setValue('habitacionIdReingreso', idRoom, {
            shouldDirty: true,
            shouldValidate: true,
            shouldTouch: true,
        });
        const precioCurrentRoom = sortedHabitaciones[Number(id)].precio;
        setValue(idRoom);
        const { ok, data } = await getReservasByRoomAction(idRoom);
        if (ok) {
            form.setValue('precioHabitacionReingreso', precioCurrentRoom, {
                shouldDirty: true,
                shouldValidate: true,
                shouldTouch: true,
            });
            if (data) {
                if (data.length > 0) {
                    const dataNoDisponible = data.map((reserva) => {
                        const fechaEntrada = parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString());
                        const fechaSalida = parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()).add({
                            days: -1,
                        });
                        return [fechaEntrada, fechaSalida];
                    });
                    if (idRoom === roomId) {
                        setDataUnAvailable([
                            ...dataUnAvailable,
                            ...dataNoDisponible,
                            [form.getValues('dataRange').start, form.getValues('dataRange').end.add({ days: -1 })],
                        ]);
                    } else {
                        setDataUnAvailable(dataNoDisponible);
                    }
                } else {
                    if (idRoom === roomId) {
                        setDataUnAvailable([
                            [form.getValues('dataRange').start, form.getValues('dataRange').end.add({ days: -1 })],
                        ]);
                    } else {
                        setDataUnAvailable([]);
                    }
                }
            }
        }
        setLoading(false);
    };

    const selectedRange = form.watch('dataRangeReingreso');

    return (
        <div className="rounded-3xl bg-linear-to-b from-white/6 to-white/2 p-1.5 ring-1 ring-lime-400/30 shadow-2xl backdrop-blur-xl transition-all duration-300">
            <div className="rounded-[calc(1.5rem-0.375rem)] bg-zinc-950/95 p-5 md:p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.08)] space-y-6">

                {/* HEADER BLOCK */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-linear-to-br from-lime-400/20 to-emerald-500/10 border border-lime-400/30 text-lime-400 shadow-lg shadow-lime-500/10">
                            <ArrowPathIcon className="h-5 w-5" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                                    Reingreso / Extensión de Estadía
                                </h3>
                                <span className="inline-flex items-center gap-1 rounded-full bg-lime-500/10 px-2 py-0.5 text-[10px] font-bold text-lime-400 border border-lime-500/20">
                                    <SparklesIcon className="h-3 w-3" /> Secuencia 2
                                </span>
                            </div>
                            <p className="text-xs text-zinc-400">
                                Programe un segundo periodo o cambio de habitación para este huésped
                            </p>
                        </div>
                    </div>
                </div>

                {/* ROOM SELECTOR */}
                <div className="space-y-2">
                    <label htmlFor="locationReingreso" className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                        <BuildingOfficeIcon className="w-4 h-4 text-lime-400" />
                        Habitación Asignada para Reingreso <span className="text-lime-400">*</span>
                    </label>
                    <div className="relative grid grid-cols-1">
                        <select
                            onChange={async (e) => {
                                if (e.target.value.length === 0 || e.target.value.trim() === '') {
                                    setValue('');
                                    return;
                                }
                                await searchreservationofRoom(e.target.value);
                            }}
                            id="locationReingreso"
                            name="locationReingreso"
                            defaultValue=""
                            className="col-start-1 row-start-1 w-full appearance-none rounded-2xl bg-zinc-900/90 border border-white/10 hover:border-lime-400/50 focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 px-4 py-3 text-sm font-bold text-white outline-none cursor-pointer transition-all shadow-inner"
                        >
                            <option value="" className="bg-zinc-900 text-zinc-400">
                                — Seleccione la habitación de reingreso —
                            </option>
                            {sortedHabitaciones.map((habitacion, index) => (
                                <option key={habitacion.id} value={index} className="bg-zinc-900 text-white font-semibold py-1">
                                    Habitación {habitacion.numero} {habitacion.tipoHabitacion?.nombre ? `• ${habitacion.tipoHabitacion.nombre}` : ''} • S/ {Number(habitacion.precio).toFixed(2)}/noche
                                </option>
                            ))}
                        </select>
                        <ChevronDownIcon
                            aria-hidden="true"
                            className="pointer-events-none col-start-1 row-start-1 mr-3.5 size-5 self-center justify-self-end text-zinc-400"
                        />
                    </div>
                </div>

                {/* FORM BODY: SHOWN WHEN ROOM IS SELECTED */}
                {value.length !== 0 && value.trim() !== '' ? (
                    <div className="space-y-5 pt-1">

                        {/* PRICING & DURATION GRID */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4">

                            {/* Precio por noche */}
                            <div className="md:col-span-6 space-y-2">
                                <div className="flex items-center justify-between">
                                    <label htmlFor="precioHabitacionReingreso" className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                                        <BanknotesIcon className="w-4 h-4 text-lime-400" />
                                        Tarifa por Noche <span className="text-lime-400">*</span>
                                    </label>
                                    <span className="text-[10px] text-zinc-500 font-mono">
                                        {isEditable ? 'Edición Habilitada' : 'Bloqueado'}
                                    </span>
                                </div>
                                <div className="flex items-center rounded-2xl bg-zinc-900/90 border border-white/10 hover:border-white/25 focus-within:border-lime-400! focus-within:ring-2! focus-within:ring-lime-400/20! px-3.5 py-2.5 transition-all shadow-inner">
                                    <span className="text-xs font-mono font-bold text-lime-400 bg-lime-400/10 px-2 py-0.5 rounded-lg border border-lime-400/20 mr-2 select-none">
                                        S/
                                    </span>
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
                                                            new Date(`${range.start.year}-${range.start.month}-${range.start.day}`),
                                                            new Date(`${range.end.year}-${range.end.month}-${range.end.day}`)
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
                                                className="w-full bg-transparent text-sm font-mono font-bold text-white placeholder:text-zinc-500 outline-none tabular-nums"
                                            />
                                        )}
                                    />
                                    {!isEditable && (
                                        <Tooltip content="Solicitar código para modificar precio">
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    sendVerificationCode(true);
                                                }}
                                                className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-lime-500 hover:bg-lime-400 text-zinc-950 text-xs font-bold transition-all shadow-sm active:scale-95 cursor-pointer shrink-0 ml-1.5"
                                            >
                                                <PencilIcon className="w-3.5 h-3.5" />
                                                <span>Editar</span>
                                            </button>
                                        </Tooltip>
                                    )}
                                </div>
                            </div>

                            {/* Duración */}
                            <div className="md:col-span-6 space-y-2">
                                <label htmlFor="duracionReingresoDisplay" className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                                    <ClockIcon className="w-4 h-4 text-lime-400" />
                                    Duración de Reingreso
                                </label>
                                <div className="flex items-center justify-between rounded-2xl bg-zinc-900/90 border border-white/10 px-4 py-2.5 shadow-inner min-h-[46px]">
                                    <div className="flex items-center gap-2">
                                        <span className="text-base font-mono font-extrabold text-lime-400 tabular-nums">
                                            {durarionReingreso}
                                        </span>
                                        <span className="text-xs font-semibold text-zinc-400 select-none">
                                            {durarionReingreso === 1 ? 'noche' : 'noches'}
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 bg-white/5 px-2 py-0.5 rounded-md border border-white/5">
                                        Auto-calculado
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* DATE RANGE PICKER SECTION */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                                    <CalendarIcon className="w-4 h-4 text-lime-400" />
                                    Periodo de Fechas para Reingreso <span className="text-lime-400">*</span>
                                </label>
                                <span className="text-[10px] text-zinc-500 font-mono">
                                    Zona Horaria: Lima (UTC-5)
                                </span>
                            </div>

                            <Controller
                                control={form.control}
                                name="dataRangeReingreso"
                                rules={{ required: true }}
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-3">
                                        <DateRangePicker
                                            className="dark w-full"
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
                                                    onChange({
                                                        start: range.start ? range.start : '',
                                                        end: range.end ? range.end : '',
                                                    });
                                                    const days = daysBetween(
                                                        new Date(`${range.start.year}-${range.start.month}-${range.start.day}`),
                                                        new Date(`${range.end.year}-${range.end.month}-${range.end.day}`)
                                                    );
                                                    setDurarionReingreso(days);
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
                                                    onChange={(e) => asignDateRange(Number(e.target.value))}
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

                                        {/* Visual Confirmation Cards */}
                                        {value?.start && value?.end && (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                                <div className="flex items-center gap-2.5 rounded-xl bg-zinc-900/90 border border-white/10 px-3.5 py-2">
                                                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold font-mono">
                                                        IN
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="text-[10px] uppercase font-semibold text-zinc-400 tracking-wider">
                                                            Check-in Reingreso
                                                        </div>
                                                        <div className="text-xs font-mono font-bold text-zinc-100 truncate">
                                                            {String(value.start.day).padStart(2, '0')}/{String(value.start.month).padStart(2, '0')}/{value.start.year} • {String(value.start.hour || 0).padStart(2, '0')}:{String(value.start.minute || 0).padStart(2, '0')} hrs
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="flex items-center gap-2.5 rounded-xl bg-zinc-900/90 border border-white/10 px-3.5 py-2">
                                                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-lime-500/10 text-lime-400 border border-lime-500/20 text-xs font-bold font-mono">
                                                        OUT
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="text-[10px] uppercase font-semibold text-zinc-400 tracking-wider">
                                                            Check-out Reingreso
                                                        </div>
                                                        <div className="text-xs font-mono font-bold text-zinc-100 truncate">
                                                            {String(value.end.day).padStart(2, '0')}/{String(value.end.month).padStart(2, '0')}/{value.end.year} • {String(value.end.hour || 0).padStart(2, '0')}:{String(value.end.minute || 0).padStart(2, '0')} hrs
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            />
                        </div>

                        {/* FINANCIAL TOTAL & ADVANCE GRID */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4 pt-1">

                            {/* Total a pagar */}
                            <div className="md:col-span-6 space-y-2">
                                <label htmlFor="totalReingreso" className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                                    <CreditCardIcon className="w-4 h-4 text-lime-400" />
                                    Total a Pagar (Reingreso)
                                </label>
                                <div className="flex items-center rounded-2xl bg-zinc-900/90 border border-white/10 px-4 py-2.5 shadow-inner">
                                    <span className="text-xs font-mono font-bold text-lime-400 bg-lime-400/10 px-2 py-0.5 rounded-lg border border-lime-400/20 mr-2 select-none">
                                        S/
                                    </span>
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
                                                className="w-full bg-transparent text-base font-mono font-extrabold text-lime-400 placeholder:text-zinc-500 outline-none tabular-nums"
                                            />
                                        )}
                                    />
                                    <span className="text-xs font-mono font-semibold text-zinc-400 select-none ml-2">
                                        SOL
                                    </span>
                                </div>
                            </div>

                            {/* Adelanto */}
                            <div className="md:col-span-6 space-y-2">
                                <label htmlFor="adelantoReingreso" className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                                    <CurrencyDollarIcon className="w-4 h-4 text-lime-400" />
                                    Monto de Adelanto (Reingreso)
                                </label>
                                <div className="flex items-center rounded-2xl bg-zinc-900/90 border border-white/10 hover:border-white/25 focus-within:border-lime-400! focus-within:ring-2! focus-within:ring-lime-400/20! px-4 py-2.5 transition-all shadow-inner">
                                    <span className="text-xs font-mono font-bold text-lime-400 bg-lime-400/10 px-2 py-0.5 rounded-lg border border-lime-400/20 mr-2 select-none">
                                        S/
                                    </span>
                                    <Controller
                                        control={form.control}
                                        name="adelantoReingreso"
                                        render={({ field: { value, onChange } }) => (
                                            <input
                                                value={value}
                                                onChange={(e) => {
                                                    if (!form.watch('tipoPagoId') || form.watch('tipoPagoId').length === 0) {
                                                        addToast({
                                                            title: 'Atención',
                                                            description: 'Antes de agregar un monto de adelanto, seleccione un método de pago en el formulario principal',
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
                                                className="w-full bg-transparent text-sm font-mono font-bold text-white placeholder:text-zinc-500 outline-none tabular-nums"
                                            />
                                        )}
                                    />
                                    <span className="text-xs font-mono font-semibold text-zinc-400 select-none ml-2">
                                        SOL
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* RECOJO / TRASLADO SUB-BENTO */}
                        <div className="rounded-2xl bg-zinc-900/60 border border-white/10 p-4 sm:p-5 space-y-4 shadow-inner">

                            {/* Toggle Header */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3.5">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
                                        <TruckIcon className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <span className="text-sm font-bold text-white block">
                                            Servicio de Movilidad Reingreso
                                        </span>
                                        <span className="text-[11px] text-zinc-400 block">
                                            Traslado hacia o desde terminal/aeropuerto para el reingreso
                                        </span>
                                    </div>
                                </div>

                                <Controller
                                    control={form.control}
                                    name="recojoReingreso"
                                    render={({ field: { value, onChange } }) => (
                                        <div className="inline-flex rounded-xl bg-zinc-950 p-1 border border-white/10 shadow-inner">
                                            {sides.map((side) => {
                                                const isSelected = value ? side.id === 2 : side.id === 1;
                                                return (
                                                    <button
                                                        key={side.id}
                                                        type="button"
                                                        onClick={() => onChange(side.id === 2)}
                                                        className={cn(
                                                            "px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 cursor-pointer select-none",
                                                            isSelected
                                                                ? "bg-lime-500 text-zinc-950 shadow-md"
                                                                : "text-zinc-400 hover:text-white bg-transparent"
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

                            {/* Options when Recojo is enabled */}
                            {form.watch('recojoReingreso') && (
                                <div className="space-y-4 pt-1">

                                    {/* Modalidad Selector Cards */}
                                    <div className="space-y-2">
                                        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                                            Modalidad de Transporte
                                        </label>
                                        <Controller
                                            name="servicioMobilidadReingreso"
                                            control={form.control}
                                            render={({ field: { value, onChange } }) => (
                                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                                    {trasladoOption.map((traslado) => {
                                                        const isSelected = value === traslado.id;
                                                        return (
                                                            <div
                                                                key={traslado.id}
                                                                onClick={() =>
                                                                    onChange(traslado.id as 'recojo' | 'traslado' | 'ambos')
                                                                }
                                                                className={cn(
                                                                    "group relative flex flex-col justify-between p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer select-none",
                                                                    isSelected
                                                                        ? "bg-lime-500/10 border-lime-400 ring-1 ring-lime-400/30 text-white shadow-lg shadow-lime-500/5"
                                                                        : "bg-zinc-950/60 border-white/10 hover:border-white/20 text-zinc-300"
                                                                )}
                                                            >
                                                                <div className="flex items-center justify-between mb-1">
                                                                    <span className="text-xs font-bold text-white">
                                                                        {traslado.title}
                                                                    </span>
                                                                    <CheckCircleIcon
                                                                        className={cn(
                                                                            "size-4.5 text-lime-400 transition-opacity",
                                                                            isSelected ? "opacity-100" : "opacity-0"
                                                                        )}
                                                                    />
                                                                </div>
                                                                <span className="text-[11px] text-zinc-400 leading-snug">
                                                                    {traslado.description}
                                                                </span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        />
                                    </div>

                                    {/* Price, Payment & Hour Sub-Grid */}
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4">

                                        {/* Precio Recojo */}
                                        <div className="md:col-span-4 space-y-2">
                                            <label htmlFor="precioRecojoReingreso" className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                                                Precio de Transporte
                                            </label>
                                            <div className="flex items-center rounded-2xl bg-zinc-950/80 border border-white/10 hover:border-white/25 focus-within:border-lime-400! focus-within:ring-2! focus-within:ring-lime-400/20! px-3.5 py-2.5 transition-all shadow-inner">
                                                <span className="text-xs font-mono font-bold text-lime-400 bg-lime-400/10 px-2 py-0.5 rounded-lg border border-lime-400/20 mr-2 select-none">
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
                                                            className="w-full bg-transparent text-sm font-mono font-bold text-white placeholder:text-zinc-500 outline-none tabular-nums"
                                                        />
                                                    )}
                                                />
                                                <span className="text-xs font-mono font-semibold text-zinc-400 select-none ml-2">
                                                    SOL
                                                </span>
                                            </div>
                                            {form.formState.errors.precioRecojoReingreso && (
                                                <p className="text-rose-400 text-xs mt-1">
                                                    {form.formState.errors.precioRecojoReingreso.message}
                                                </p>
                                            )}
                                        </div>

                                        {/* Tipo de Pago Movilidad */}
                                        <div className="md:col-span-4 space-y-2">
                                            <label htmlFor="tipoPagoRecojoReingresoId" className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                                                Método de Pago Transporte <span className="text-lime-400">*</span>
                                            </label>
                                            <div className="relative grid grid-cols-1">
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
                                                                className="col-start-1 row-start-1 w-full appearance-none rounded-2xl bg-zinc-950/80 border border-white/10 hover:border-lime-400/50 focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 px-3.5 py-2.5 text-xs font-bold text-white outline-none cursor-pointer transition-all shadow-inner"
                                                            >
                                                                <option value="" className="bg-zinc-900 text-zinc-400">
                                                                    — Seleccione método —
                                                                </option>
                                                                {tiposPago.map((tipo) => (
                                                                    <option key={tipo.id} value={tipo.id} className="bg-zinc-900 text-white font-semibold">
                                                                        {tipo.nombre}
                                                                    </option>
                                                                ))}
                                                            </select>
                                                            <ChevronDownIcon
                                                                aria-hidden="true"
                                                                className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-zinc-400"
                                                            />
                                                        </>
                                                    )}
                                                />
                                            </div>
                                        </div>

                                        {/* Hora Recojo */}
                                        <div className="md:col-span-4 space-y-2">
                                            <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                                                Hora de Coordinación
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
                                                        variant="bordered"
                                                        className="dark w-full"
                                                        classNames={{
                                                            inputWrapper:
                                                                "!bg-zinc-950/80 border border-white/10 hover:border-lime-400/50 focus-within:!border-lime-400 focus-within:!ring-2 focus-within:!ring-lime-400/20 rounded-2xl h-[42px] px-3 transition-all",
                                                            input: "!text-white font-mono font-bold text-xs",
                                                            segment:
                                                                "!text-white data-[editable=true]:!text-white data-[placeholder=true]:!text-zinc-500 font-mono font-bold text-xs focus:!bg-lime-500 focus:!text-zinc-950 rounded px-0.5",
                                                        }}
                                                    />
                                                )}
                                            />
                                            {form.formState.errors.horaRecojo && (
                                                <p className="text-rose-400 text-xs mt-1">
                                                    {form.formState.errors.horaRecojo.message}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Observación Recojo */}
                                    <div className="space-y-2">
                                        <label htmlFor="observacionReingreso" className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                                            <ChatBubbleBottomCenterTextIcon className="w-4 h-4 text-lime-400" />
                                            Observaciones y Notas de Reingreso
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
                                                    placeholder="Ingrese detalles del vuelo, empresa de bus o solicitudes especiales..."
                                                    className="w-full rounded-2xl bg-zinc-950/80 border border-white/10 hover:border-white/20 focus:border-lime-400 focus:ring-2 focus:ring-lime-400/20 p-3.5 text-xs text-white placeholder:text-zinc-500 outline-none transition-all shadow-inner resize-none"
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
        </div>
    );
};

export default FormReingreso;
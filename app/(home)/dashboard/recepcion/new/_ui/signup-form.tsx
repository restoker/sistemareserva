'use client';

import React, { useState } from "react";
import {
  addToast,
  DateRangePicker,
  Radio,
  RadioGroup,
  Tooltip,
  cn,
} from "@heroui/react";
import { Habitacion } from "@/interfaces/habitacion";
import { Controller, useFormContext } from "react-hook-form";
import { now, parseAbsoluteToLocal, today } from "@internationalized/date";
import {
  BanknotesIcon,
  CalendarIcon,
  ChevronDownIcon,
  CreditCardIcon,
  LockClosedIcon,
  PencilIcon,
} from "@heroicons/react/24/outline";
import { Reserva, TipoPago } from "@/interfaces";
import { validatCodeAction } from "@/server/actions/validate-code-for-action";
import ModalValidateCode from "./ModalValidateCode";
import { priceBaseOnDate } from "@/lib/priceBaseOnDate";
import { hospedajeSchema } from "@/types/hospedaje-schema";
import z from "zod";
import {
  CHECKIN_LIGHT_CONTROL_WRAPPER_CLASS,
  CHECKIN_LIGHT_LABEL_CLASS,
  CHECKIN_LIGHT_SELECT_CLASS,
  CheckInStepShell,
  GuestCountField,
} from "../../_ui/CheckInStepShell";

export type SignUpFormProps = React.HTMLAttributes<HTMLDivElement> & {
  roomData: Habitacion;
  tiposPago: TipoPago[];
  reservas: Reserva[];
};

type FormData = z.infer<typeof hospedajeSchema>;

const SignUpForm = React.forwardRef<HTMLDivElement, SignUpFormProps>(
  ({ className, roomData, tiposPago, reservas, ...props }, ref) => {
    const [duracion, setDuracion] = useState(0);
    const [selectedPreset, setSelectedPreset] = useState('exact_dates');
    const [isEditable, setIsEditable] = useState(false);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);

    const dataUnAvailable = reservas.map((reserva) => {
      const fechaEntrada = parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString());
      const fechaSalida = parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()).add({ days: -1 });
      return [fechaEntrada, fechaSalida];
    });

    const { control, setValue, watch } = useFormContext<FormData>();

    const totalValue = Number(watch('total') || 0);
    const adelantoValue = Number(watch('adelanto') || 0);
    const saldoPendiente = Math.max(0, totalValue - adelantoValue);
    const tipoPagoIdValue = watch('tipoPagoId');
    const selectedTipoPago = tiposPago.find((tipo) => tipo.id === tipoPagoIdValue);
    const isFaltaPagar = selectedTipoPago?.nombre?.trim().toLowerCase() === 'falta pagar';

    const daysBetween = (date1: Date, date2: Date) => {
      const ONE_DAY_MS = 1000 * 60 * 60 * 24;
      const differenceMs = Math.abs(+date1 - +date2);
      return Math.round(differenceMs / ONE_DAY_MS);
    };

    const calculatePrice = (days: number) => {
      const totalPrice = days * watch('precioHabitacion') + priceBaseOnDate(watch('dataRange'), watch('precioHabitacion'));
      setValue('total', totalPrice);
    };

    const asignDateRange = (rawValue: string) => {
      const numberDays = Number(rawValue);
      if (Number.isNaN(numberDays) || numberDays <= 0) return;
      setDuracion(numberDays);
      setValue('dataRange', {
        start: now('America/Lima'),
        end: now('America/Lima').add({ days: numberDays }),
      });
      calculatePrice(numberDays);
    };

    const CustomRadio = (radioProps: React.ComponentProps<typeof Radio>) => {
      const { children, ...otherProps } = radioProps;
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

    const sendVerificationCode = async () => {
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
    };

    return (
      <CheckInStepShell
        ref={ref}
        {...props}
        theme="light"
        className={className}
        roomNumber={roomData.numero}
        roomCategory={roomData.tipoHabitacion?.nombre}
        roomCapacity={roomData.capacidad}
        modeLabel="Check-in directo"
        title={`Habitación ${roomData.numero}`}
        subtitle="Configure fechas, tarifa, huéspedes y método de pago para iniciar el alojamiento."
        loading={loading}
        loadingText="Enviando código de verificación..."
      >
        <ModalValidateCode open={open} setOpen={setOpen} setIsEditable={setIsEditable} />

        {/* Fechas de estancia */}
        <div className="flex flex-col gap-1.5 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
            <span className={CHECKIN_LIGHT_LABEL_CLASS}>
              <CalendarIcon className="w-4 h-4 text-zinc-500 shrink-0" />
              <span>
                Fechas de entrada y salida <span className="text-rose-700">*</span>
              </span>
            </span>
            <span className="text-xs text-zinc-600 tabular-nums shrink-0">
              {duracion > 0 ? `${duracion} ${duracion === 1 ? 'noche' : 'noches'} seleccionada${duracion === 1 ? '' : 's'}` : 'Seleccione rango'}
            </span>
          </div>

          <Controller
            control={control}
            name="dataRange"
            rules={{ required: true }}
            render={({ field: { value, onChange } }) => (
              <DateRangePicker
                className="w-full"
                value={value}
                labelPlacement="outside-top"
                pageBehavior="single"
                aria-label="Seleccionar fechas"
                hideTimeZone
                granularity="minute"
                isDateUnavailable={(date) =>
                  dataUnAvailable.some(
                    (interval) => date.compare(interval[0]) >= 0 && date.compare(interval[1]) <= 0
                  )
                }
                onChange={(range) => {
                  if (range && range.start && range.end) {
                    setSelectedPreset('exact_dates');
                    onChange({
                      start: range.start || '',
                      end: range.end || '',
                    });
                    const days = daysBetween(
                      new Date(`${range.start.year}-${range.start.month}-${range.start.day}`),
                      new Date(`${range.end.year}-${range.end.month}-${range.end.day}`)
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
                    input:
                      '!text-zinc-950 font-medium tabular-nums text-xs sm:text-sm flex items-center justify-center w-full whitespace-nowrap',
                    innerWrapper: '!text-zinc-950 gap-1 justify-center items-center w-full',
                    segment:
                      '!text-zinc-950 data-[editable=true]:!text-zinc-950 data-[placeholder=true]:!text-zinc-500 font-medium tabular-nums text-xs sm:text-sm px-1 py-0.5 rounded focus:!bg-zinc-900 focus:!text-white whitespace-nowrap transition-colors',
                  },
                }}
                minValue={today('America/Lima')}
                visibleMonths={2}
                CalendarBottomContent={
                  <div
                    data-ui="checkin-calendar-presets"
                    className="w-full border-t border-zinc-200 bg-white px-4 py-3"
                  >
                    <RadioGroup
                      aria-label="Duración rápida de estadía"
                      value={selectedPreset}
                      onValueChange={(val) => {
                        setSelectedPreset(val);
                        asignDateRange(val);
                      }}
                      orientation="horizontal"
                      classNames={{
                        base: 'w-full',
                        wrapper:
                          'flex-nowrap overflow-x-auto gap-1 rounded-md border border-zinc-200 bg-zinc-100 p-1',
                      }}
                    >
                      <CustomRadio value="exact_dates" isDisabled>Noches</CustomRadio>
                      <CustomRadio value="1">1 noche</CustomRadio>
                      <CustomRadio value="2">2 noches</CustomRadio>
                      <CustomRadio value="3">3 noches</CustomRadio>
                      <CustomRadio value="7">7 noches</CustomRadio>
                      <CustomRadio value="14">14 noches</CustomRadio>
                    </RadioGroup>
                  </div>
                }
              />
            )}
          />
        </div>

        {/* Campos editables principales */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Precio por noche */}
          <div className="md:col-span-6 flex flex-col gap-1.5 min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
              <label htmlFor="precioHabitacion" className={CHECKIN_LIGHT_LABEL_CLASS}>
                <BanknotesIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                <span>
                  Precio por noche <span className="text-rose-700">*</span>
                </span>
              </label>
              <span className="text-xs text-zinc-500 flex items-center gap-1 shrink-0">
                {!isEditable ? (
                  <>
                    <LockClosedIcon className="w-3 h-3" />
                    <span>Tarifa base</span>
                  </>
                ) : (
                  <span className="text-emerald-700 font-medium">Edición habilitada</span>
                )}
              </span>
            </div>

            <div className="flex items-stretch min-w-0">
              <div
                className={cn(
                  'h-10 flex items-center flex-1 min-w-0 border border-zinc-300 px-3 transition-colors',
                  isEditable
                    ? 'bg-white rounded-md hover:border-zinc-400 focus-within:border-zinc-900 focus-within:ring-1 focus-within:ring-zinc-900'
                    : 'bg-zinc-50 rounded-l-md border-r-0'
                )}
              >
                <span className="text-xs font-medium text-zinc-500 select-none mr-1.5">S/</span>
                <Controller
                  control={control}
                  name="precioHabitacion"
                  render={({ field: { value, onChange } }) => (
                    <input
                      value={value ?? 0}
                      onChange={(e) => {
                        const raw = parseFloat(e.target.value);
                        const newValue = Number.isNaN(raw) ? 0 : raw;
                        onChange(newValue);
                        const range = watch('dataRange');
                        if (range && range.start && range.end) {
                          const days = daysBetween(
                            new Date(`${range.start.year}-${range.start.month}-${range.start.day}`),
                            new Date(`${range.end.year}-${range.end.month}-${range.end.day}`)
                          );
                          calculatePrice(days);
                        }
                      }}
                      id="precioHabitacion"
                      name="precioHabitacion"
                      type="number"
                      step="0.1"
                      min="0"
                      readOnly={!isEditable}
                      placeholder="0.00"
                      className={cn(
                        'w-full bg-transparent text-sm font-medium outline-none tabular-nums placeholder:text-zinc-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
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
                    onClick={() => sendVerificationCode()}
                    className="h-10 flex items-center justify-center gap-1.5 rounded-r-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 px-3.5 text-xs font-medium transition-colors cursor-pointer shrink-0"
                  >
                    <PencilIcon className="w-3.5 h-3.5 text-zinc-600" />
                    <span>Editar</span>
                  </button>
                </Tooltip>
              )}
            </div>
          </div>

          {/* Cantidad de personas */}
          <div className="md:col-span-6 min-w-0">
            <Controller
              control={control}
              name="numHuespedes"
              render={({ field: { value, onChange } }) => (
                <GuestCountField
                  theme="light"
                  value={value}
                  capacity={roomData.capacidad}
                  onChange={onChange}
                />
              )}
            />
          </div>

          {/* Tipo de pago */}
          <div className="md:col-span-6 flex flex-col gap-1.5 min-w-0">
            <label htmlFor="tipoPagoId" className={CHECKIN_LIGHT_LABEL_CLASS}>
              <CreditCardIcon className="w-4 h-4 text-zinc-500 shrink-0" />
              <span>
                Tipo de pago <span className="text-rose-700">*</span>
              </span>
            </label>
            <div className="relative grid grid-cols-1">
              <Controller
                control={control}
                name="tipoPagoId"
                render={({ field: { value, onChange } }) => (
                  <select
                    onChange={(e) => {
                      onChange(e);
                      const nextTipo = tiposPago.find((tipo) => tipo.id === e.target.value);
                      if (nextTipo?.nombre?.trim().toLowerCase() === 'falta pagar') {
                        setValue('adelanto', 0, { shouldValidate: true });
                      }
                    }}
                    value={value || ''}
                    id="tipoPagoId"
                    name="tipoPagoId"
                    className={CHECKIN_LIGHT_SELECT_CLASS}
                  >
                    <option value="" disabled>
                      Seleccione un tipo de pago
                    </option>
                    {tiposPago.map((tipo) => (
                      <option key={tipo.id} value={tipo.id}>
                        {tipo.nombre}
                      </option>
                    ))}
                  </select>
                )}
              />
              <ChevronDownIcon
                aria-hidden="true"
                className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-zinc-500"
              />
            </div>
          </div>

          {/* Adelanto */}
          <div className="md:col-span-6 flex flex-col gap-1.5 min-w-0">
            <label htmlFor="adelanto" className={CHECKIN_LIGHT_LABEL_CLASS}>
              <BanknotesIcon className="w-4 h-4 text-zinc-500 shrink-0" />
              <span>Adelanto</span>
            </label>
            <div
              className={cn(
                CHECKIN_LIGHT_CONTROL_WRAPPER_CLASS,
                isFaltaPagar && 'bg-zinc-50 opacity-75 cursor-not-allowed'
              )}
            >
              <span className="text-xs font-medium text-zinc-500 select-none mr-1.5 shrink-0">S/</span>
              <Controller
                control={control}
                name="adelanto"
                render={({ field: { value, onChange } }) => (
                  <input
                    value={isFaltaPagar ? 0 : (value ?? 0)}
                    disabled={isFaltaPagar}
                    onChange={(e) => {
                      if (!watch('tipoPagoId')) {
                        addToast({
                          title: 'Error',
                          description: 'Antes de agregar una cantidad debe seleccionar un tipo de pago',
                          color: 'warning',
                        });
                        return;
                      }
                      const raw = Number(e.target.value);
                      onChange(Number.isNaN(raw) ? 0 : raw);
                    }}
                    id="adelanto"
                    name="adelanto"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className={cn(
                      'flex-1 min-w-0 bg-transparent text-sm text-zinc-950 placeholder:text-zinc-500 outline-none tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none',
                      isFaltaPagar && 'text-zinc-500 cursor-not-allowed'
                    )}
                  />
                )}
              />
              <span className="text-xs text-zinc-500 select-none ml-1.5 shrink-0">SOL</span>
            </div>
          </div>
        </div>

        {/* Resumen calculado de estadía */}
        <section
          aria-label="Resumen calculado de la estadía"
          className="rounded-md border border-zinc-200 overflow-hidden grid grid-cols-1 sm:grid-cols-3 gap-px bg-zinc-200"
        >
          <div className="bg-zinc-50 px-4 py-3 flex flex-col gap-0.5">
            <span className="text-xs text-zinc-600">Duración</span>
            <input id="duracion" type="hidden" value={duracion.toString()} readOnly />
            <p className="text-base font-semibold text-zinc-950 tabular-nums">
              {duracion}{' '}
              <span className="text-xs font-normal text-zinc-600">
                {duracion === 1 ? 'día' : 'días'}
              </span>
            </p>
          </div>

          <div className="bg-zinc-50 px-4 py-3 flex flex-col gap-0.5">
            <span className="text-xs text-zinc-600">Total a pagar</span>
            <Controller
              control={control}
              name="total"
              render={({ field: { value } }) => (
                <input id="total" type="hidden" value={value || 0} readOnly />
              )}
            />
            <p className="text-base font-semibold text-zinc-950 tabular-nums">
              S/{totalValue.toFixed(2)}{' '}
              <span className="text-xs font-normal text-zinc-600">SOL</span>
            </p>
          </div>

          <div className="bg-zinc-50 px-4 py-3 flex flex-col gap-0.5">
            <span className="text-xs text-zinc-600">Saldo restante</span>
            <p
              className={cn(
                'text-base font-semibold tabular-nums',
                saldoPendiente > 0 ? 'text-amber-800' : 'text-emerald-700'
              )}
            >
              S/{saldoPendiente.toFixed(2)}{' '}
              <span className="text-xs font-normal text-zinc-600">SOL</span>
            </p>
          </div>
        </section>
      </CheckInStepShell>
    );
  }
);

SignUpForm.displayName = "SignUpForm";

export default SignUpForm;

'use client';

import React, { useState } from "react";
import {
  addToast,
  DateRangePicker,
  Radio,
  RadioGroup,
  Spinner,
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
  ClockIcon,
  CreditCardIcon,
  IdentificationIcon,
  PencilIcon,
  SparklesIcon,
  UsersIcon,
} from "@heroicons/react/24/outline";
import { Reserva, TipoPago } from "@/interfaces";
import { validatCodeAction } from "@/server/actions/validate-code-for-action";
import ModalValidateCode from "./ModalValidateCode";
import { priceBaseOnDate } from "@/lib/priceBaseOnDate";
import { hospedajeSchema } from "@/types/hospedaje-schema";
import z from "zod";

export type SignUpFormProps = React.HTMLAttributes<HTMLDivElement> & {
  roomData: Habitacion;
  tiposPago: TipoPago[];
  reservas: Reserva[];
};

type FormData = z.infer<typeof hospedajeSchema>;

const SignUpForm = React.forwardRef<HTMLDivElement, SignUpFormProps>(
  ({ roomData, tiposPago, reservas, ...props }, ref) => {
    const [duracion, setDuracion] = useState(0);
    const [isEditable, setIsEditable] = useState(false);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);

    const dataUnAvailable = reservas.map((reserva) => {
      const fechaEntrada = parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString());
      const fechaSalida = parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()).add({ days: -1 });
      return [fechaEntrada, fechaSalida];
    });

    const { control, setValue, watch } = useFormContext<FormData>();

    const daysBetween = (date1: Date, date2: Date) => {
      const ONE_DAY_MS = 1000 * 60 * 60 * 24;
      const differenceMs = Math.abs(+date1 - +date2);
      return Math.round(differenceMs / ONE_DAY_MS);
    };

    const calculatePrice = (days: number) => {
      const totalPrice = days * watch('precioHabitacion') + priceBaseOnDate(watch('dataRange'), watch('precioHabitacion'));
      setValue('total', totalPrice);
    };

    const asignDateRange = (numberDays: number) => {
      setDuracion(numberDays);
      setValue('dataRange', {
        start: now('America/Lima'),
        end: now('America/Lima').add({ days: numberDays }),
      });
      calculatePrice(numberDays);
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
              "data-[selected=true]:border-lime-300 data-[selected=true]:bg-linear-to-r data-[selected=true]:from-lime-400 data-[selected=true]:via-emerald-400 data-[selected=true]:to-teal-400 data-[selected=true]:text-slate-950 data-[selected=true]:font-extrabold data-[selected=true]:shadow-[0_4px_16px_rgba(132,204,22,0.4)] data-[selected=true]:scale-[1.02]"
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
      <div
        ref={ref}
        {...props}
        className="bg-zinc-950 border border-zinc-800 text-zinc-100 shadow-2xl rounded-2xl w-full max-w-4xl mx-auto my-auto"
      >
        {loading && (
          <div className="absolute inset-0 bg-zinc-950/70 backdrop-blur-xs z-50 flex items-center justify-center flex-col gap-2 rounded-2xl">
            <Spinner size="lg" color="primary" />
            <span className="text-sm font-medium text-slate-300">Enviando código de verificación...</span>
          </div>
        )}

        <ModalValidateCode open={open} setOpen={setOpen} setIsEditable={setIsEditable} />

        {/* HEADER BLOCK MATCHING FormInfoNewHuesped.tsx */}
        <div className="flex items-center gap-3 border-b border-zinc-800/80 bg-zinc-900/60 px-5 py-3.5 sm:px-6 sm:py-4">
          <div className="w-9 h-9 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center shrink-0">
            <BanknotesIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold bg-linear-to-r from-lime-100 via-indigo-100 to-purple-100 bg-clip-text text-transparent">
              Check In - Habitación {roomData.numero}
            </h2>
            <p className="text-xs text-slate-400 font-normal">
              Agregue los datos para iniciar el alojamiento en la habitación seleccionada.
            </p>
          </div>
        </div>

        {/* FORM BODY GRID */}
        <div className="p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-4 text-left">
            {/* Precio por noche */}
            <div className="md:col-span-6 flex flex-col gap-1">
              <label htmlFor="precioHabitacion" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <BanknotesIcon className="w-4 h-4 text-lime-400" />
                Precio por Noche <span className="text-rose-400">*</span>
              </label>
              <div className="flex items-center">
                <div className="flex items-center w-full rounded-l-xl bg-slate-900 border border-r-0 border-slate-700/80 py-1 px-3 focus-within:border-lime-500 focus-within:ring-1 focus-within:ring-lime-500 transition-colors">
                  <span className="text-xs font-semibold text-lime-400 select-none mr-1.5">S/</span>
                  <Controller
                    control={control}
                    name="precioHabitacion"
                    render={({ field: { value, onChange } }) => (
                      <input
                        value={value || 0}
                        onChange={(e) => {
                          const newValue = parseFloat(e.target.value);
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
                        placeholder="0.0"
                        className="w-full bg-transparent py-1 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none tabular-nums"
                      />
                    )}
                  />
                </div>
                {!isEditable && (
                  <Tooltip content="Solicitar código para modificar precio">
                    <button
                      type="button"
                      onClick={() => sendVerificationCode()}
                      className="flex items-center justify-center gap-1.5 rounded-r-xl bg-lime-600 hover:bg-lime-500 text-white px-3 py-2 text-xs font-semibold border border-lime-600 hover:border-lime-500 transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                    >
                      <PencilIcon className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>
                  </Tooltip>
                )}
              </div>
            </div>

            {/* Duración */}
            <div className="md:col-span-6 flex flex-col gap-1">
              <label htmlFor="duracion" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <ClockIcon className="w-4 h-4 text-amber-400" />
                Duración
              </label>
              <div className="flex items-center rounded-xl bg-slate-900 border border-slate-700/80 px-3 py-1">
                <input
                  value={duracion.toString()}
                  disabled
                  readOnly
                  id="duracion"
                  type="text"
                  className="w-full bg-transparent py-1 text-xs sm:text-sm font-bold text-slate-100 outline-none tabular-nums"
                />
                <span className="text-xs font-semibold text-slate-400 select-none ml-1.5">día(s)</span>
              </div>
            </div>

            {/* Date Range Picker */}
            <div className="md:col-span-12 flex flex-col gap-1">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <CalendarIcon className="w-4 h-4 text-cyan-400" />
                Seleccione el rango de fechas <span className="text-rose-400">*</span>
              </label>
              <Controller
                control={control}
                name="dataRange"
                rules={{ required: true }}
                render={({ field: { value, onChange } }) => (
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
                        (interval) => date.compare(interval[0]) >= 0 && date.compare(interval[1]) <= 0
                      )
                    }
                    onChange={(range) => {
                      if (range && range.start && range.end) {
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
                      label: "hidden",
                      inputWrapper: "!bg-slate-900 border border-slate-700/80 !text-white hover:border-slate-600 focus-within:!border-lime-500 focus-within:!ring-1 text-black rounded-xl [&_*]:!text-white [&_span]:!text-white",
                      innerWrapper: "!text-white [&_*]:!text-white",
                      segment: "!text-white font-medium [&_*]:!text-white",
                      separator: "!text-white font-bold [&_*]:!text-white",
                    }}
                    minValue={today('America/Lima')}
                    visibleMonths={2}
                    CalendarBottomContent={
                      <RadioGroup
                        onChange={(e) => asignDateRange(Number(e.target.value))}
                        aria-label="Accesos directos de estadia"
                        classNames={{
                          base: "w-full pt-2 pb-1 border-t border-slate-800/80 mt-2 [&_*]:!text-white",
                          wrapper: "-my-1 py-1 px-2 gap-2 flex-nowrap overflow-x-auto bg-slate-950/90 p-1.5 rounded-2xl border border-lime-500/30 backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.6)]",
                        }}
                        defaultValue="exact_dates"
                        orientation="horizontal"
                      >
                        <CustomRadio value="exact_dates">Personalizada</CustomRadio>
                        <CustomRadio value="1">1 día</CustomRadio>
                        <CustomRadio value="2">2 días</CustomRadio>
                        <CustomRadio value="3">3 días</CustomRadio>
                        <CustomRadio value="7">7 días</CustomRadio>
                        <CustomRadio value="14">14 días</CustomRadio>
                      </RadioGroup>
                    }
                  />
                )}
              />
            </div>

            {/* Total a pagar */}
            <div className="md:col-span-6 flex flex-col gap-1">
              <label htmlFor="total" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <CreditCardIcon className="w-4 h-4 text-emerald-400" />
                Total a pagar
              </label>
              <div className="flex items-center rounded-xl bg-slate-900 border border-slate-700/80 px-3 py-1">
                <span className="text-xs font-semibold text-lime-400 select-none mr-1.5">S/</span>
                <Controller
                  control={control}
                  name="total"
                  render={({ field: { value } }) => (
                    <input
                      value={value || 0}
                      disabled
                      readOnly
                      id="total"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      className="w-full bg-transparent py-1 text-sm font-extrabold text-lime-400 placeholder:text-slate-500 outline-none tabular-nums"
                    />
                  )}
                />
                <span className="text-xs font-semibold text-slate-400 select-none ml-1.5">SOL</span>
              </div>
            </div>

            {/* Tipo de pago */}
            <div className="md:col-span-6 flex flex-col gap-1">
              <label htmlFor="tipoPagoId" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <IdentificationIcon className="w-4 h-4 text-indigo-400" />
                Seleccione el tipo de pago <span className="text-rose-400">*</span>
              </label>
              <div className="relative grid grid-cols-1">
                <Controller
                  control={control}
                  name="tipoPagoId"
                  render={({ field: { value, onChange } }) => (
                    <select
                      onChange={onChange}
                      value={value || ''}
                      id="tipoPagoId"
                      name="tipoPagoId"
                      className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2 pr-8 pl-3 text-xs sm:text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                    >
                      <option value="" disabled className="bg-slate-900 text-slate-400">Seleccione un tipo de pago</option>
                      {tiposPago.map((tipo) => (
                        <option key={tipo.id} value={tipo.id} className="bg-slate-900 text-slate-100">
                          {tipo.nombre}
                        </option>
                      ))}
                    </select>
                  )}
                />
                <ChevronDownIcon
                  aria-hidden="true"
                  className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-slate-400"
                />
              </div>
            </div>

            {/* Adelanto */}
            <div className="md:col-span-6 flex flex-col gap-1">
              <label htmlFor="adelanto" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <SparklesIcon className="w-4 h-4 text-purple-400" />
                Adelanto
              </label>
              <div className="flex items-center rounded-xl bg-slate-900 border border-slate-700/80 px-3 py-1 focus-within:border-lime-500 focus-within:ring-1 focus-within:ring-lime-500 transition-colors">
                <span className="text-xs font-semibold text-lime-400 select-none mr-1.5">S/</span>
                <Controller
                  control={control}
                  name="adelanto"
                  render={({ field: { value, onChange } }) => (
                    <input
                      value={value ?? 0}
                      onChange={(e) => {
                        if (!watch('tipoPagoId')) {
                          addToast({
                            title: 'Error',
                            description: 'Antes de agregar una cantidad debe seleccionar un tipo de pago',
                            color: 'warning',
                          });
                          return;
                        }
                        onChange(Number(e.target.value));
                      }}
                      id="adelanto"
                      name="adelanto"
                      type="number"
                      step="0.01"
                      // min="0"
                      // max={watch('total')}
                      placeholder="0.00"
                      className="w-full bg-transparent py-1 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none tabular-nums"
                    />
                  )}
                />
                <span className="text-xs font-semibold text-slate-400 select-none ml-1.5">SOL</span>
              </div>
            </div>

            {/* Cantidad de Huéspedes */}
            <div className="md:col-span-6 flex flex-col gap-1">
              <label htmlFor="numHuespedes" className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <UsersIcon className="w-4 h-4 text-teal-400" />
                Cantidad de personas en la habitación <span className="text-rose-400">*</span>
              </label>
              <div className="flex items-center rounded-xl bg-slate-900 border border-slate-700/80 px-3 py-1 focus-within:border-lime-500 focus-within:ring-1 focus-within:ring-lime-500 transition-colors">
                <Controller
                  control={control}
                  name="numHuespedes"
                  render={({ field: { value, onChange } }) => (
                    <input
                      value={value || 0}
                      onChange={(e) => onChange(Number(e.target.value))}
                      id="numHuespedes"
                      name="numHuespedes"
                      type="number"
                      placeholder="1"
                      className="w-full bg-transparent py-1 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 outline-none tabular-nums"
                    />
                  )}
                />
                <span className="text-xs font-semibold text-slate-400 select-none ml-1.5">persona(s)</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    );
  }
);

SignUpForm.displayName = "SignUpForm";

export default SignUpForm;

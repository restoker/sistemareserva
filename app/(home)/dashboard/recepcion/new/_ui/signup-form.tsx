'use client';

import React, { useState } from "react";
import { addToast, DateRangePicker, Input, Radio, RadioGroup, Tooltip } from "@heroui/react";
import { cn } from "@heroui/react";
import { Habitacion } from "@/interfaces/habitacion";
import { Controller, useFormContext } from "react-hook-form";
import { now, parseAbsoluteToLocal, today } from "@internationalized/date";
import { ChevronDownIcon, PencilIcon } from "@heroicons/react/24/outline";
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

const SignUpForm = React.forwardRef<HTMLDivElement, SignUpFormProps>(
  ({ className, roomData, tiposPago, reservas, ...props }, ref) => {
    const [duracion, setDuracion] = useState(0);
    const [isEditable, setIsEditable] = useState(false);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    // const inputProps: Pick<InputProps, "labelPlacement" | "classNames"> = {
    //   labelPlacement: "outside",
    //   classNames: {
    //     label:
    //       "text-small font-medium text-default-700 group-data-[filled-within=true]:text-default-700",
    //   },
    // };
    const dataUnAvailable = reservas.map((reserva) => {
      const fechaEntrada = parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString());
      const fechaSalida = parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()).add({ days: -1 });
      return [fechaEntrada, fechaSalida]
    })
    type FormData = z.infer<typeof hospedajeSchema>;
    const { control, setValue, watch, formState: { errors } } = useFormContext<FormData>();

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

    const asignDateRange = (numberDays: number) => {
      // Calculate start and end dates based on number of days
      // const startDate = today(getLocalTimeZone());
      // const endDate = today(getLocalTimeZone());
      setDuracion(numberDays);
      setValue('dataRange', {
        start: now('America/Lima'),
        end: now('America/Lima').add({ days: numberDays }),
      });
      // calculate the new price
      calculatePrice(numberDays);
    };

    const calculatePrice = (days: number) => {
      //  const totalPrice = days * form.watch('precioHabitacion') + priceBaseOnDate(form.watch('dataRange'), form.watch('precioHabitacion'))
      // form.setValue('total', totalPrice);
      const totalPrice = days * watch('precioHabitacion') + priceBaseOnDate(watch('dataRange'), watch('precioHabitacion'));
      setValue('total', totalPrice);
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

    const sendVerificationCode = async () => {
      // if (currentReservation.length === 0 || currentReservation === '') {
      //   addToast({
      //     title: 'Error',
      //     description: 'No se ha seleccionado una reserva',
      //     color: 'danger',
      //     shouldShowTimeoutProgress: true,
      //   });
      //   return;
      // }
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

    return (
      <>
        {loading
          ?
          // add loader
          <div className="fixed inset-0 z-40 w-screen overflow-y-auto bg-black/5 backdrop-blur-2xl">
            <div className="flex min-h-full items-center justify-center p-4 text-center sm:items-center sm:p-0">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-400"></div>
            </div>
          </div>
          :
          null
        }
        <ModalValidateCode open={open} setOpen={setOpen} setIsEditable={setIsEditable} />
        <div className="text-3xl font-bold leading-9 text-default-foreground">
          Check In - habitación {roomData.numero}
        </div>
        <div className="py-2 text-medium text-default-500">
          Agregue los datos para iniciar el alojamiento
        </div>
        <div
          ref={ref}
          {...props}
        // className={cn("flex gap-4 py-8", className)}
        >
          {/* precio sugerido */}
          <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2 mt-2'>
            <label htmlFor="precioHabitacion" className="block text-sm/6 font-bold text-white text-start">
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
                  onClick={() => sendVerificationCode()}
                  id="price-currency"
                  className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6"
                >
                  <PencilIcon className="text-zinc-950 size-5 cursor-pointer" />
                </div>
              </Tooltip> : null}
            </div>
            {/* </div> */}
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
                    labelPlacement='outside-top'
                    pageBehavior="single"
                    aria-label="Select dates"
                    hideTimeZone
                    granularity='minute'
                    isDateUnavailable={(date) =>
                      dataUnAvailable.some(
                        (interval) => date.compare(interval[0]) >= 0 && date.compare(interval[1]) <= 0,
                      )}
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
                        setDuracion(days);
                        calculatePrice(days);
                      }
                    }}
                    classNames={{
                      label: "text-white text-sm text-start mt-2 font-bold",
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
            <label htmlFor="total" className="block text-sm/6 font-bold text-white text-start">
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
            <label htmlFor="total" className="block text-sm/6 font-bold text-white text-start">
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
            <label htmlFor="tipoPagoId" className="block text-sm/6 font-bold text-white text-start">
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
                      <option value="" disabled>Seleccione un tipo de pago</option>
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

          {/* {errors.root && (
            <p className="text-red-500 text-sm">{errors.root?.message}</p>
          )} */}

          {/* adelanto */}
          <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
            <label htmlFor="adelanto" className="block text-sm/6 font-bold text-white text-start">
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

          <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
            <label htmlFor="numHuespedes" className="block text-sm/6 font-bold text-white text-start">
              Cantidad de personas en la habitación
            </label>
            <div className="flex items-center rounded-xl bg-white px-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-400">
              <Controller
                control={control}
                name='numHuespedes'
                render={({ field: { value, onChange } }) => (
                  <input
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value))}
                    id="numHuespedes"
                    name="numHuespedes"
                    type="number"
                    //step="1"
                    //min="1"
                    placeholder="1"
                    aria-describedby="price-currency"
                    className="rounded-xl px-4 block min-w-0 grow bg-white py-2 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                  />
                )}
              />
            </div>
          </ div>
        </div>
      </>
    );
  },
);

SignUpForm.displayName = "SignUpForm";

export default SignUpForm;

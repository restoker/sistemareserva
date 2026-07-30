'use client';

import React, { useState } from "react";
import { addToast, DateRangePicker, Input, Radio } from "@heroui/react";
import { cn } from "@heroui/react";
import { Habitacion } from "@/interfaces/habitacion";
import { Controller, useFormContext } from "react-hook-form";
import { now, parseAbsoluteToLocal, today } from "@internationalized/date";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { Reserva, TipoPago } from "@/interfaces";
import { priceBaseOnDate } from "@/lib/priceBaseOnDate";
// import { useDateFormatter } from "@react-aria/i18n";
// import Image from "next/image";


export type SignUpFormProps = React.HTMLAttributes<HTMLDivElement> & {
  roomData: Habitacion;
  tiposPago: TipoPago[];
  reservas: Reserva[];
  reserva: Reserva
};

const SignUpForm = React.forwardRef<HTMLDivElement, SignUpFormProps>(
  ({ className, roomData, tiposPago, reservas, reserva, ...props }, ref) => {
    const [duracion, setDuracion] = useState(0);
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

    const { control, setValue, watch, formState: { errors } } = useFormContext();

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
    // console.log(reserva);
    function format_time(s: string) {
      const dtFormat = new Date(s);
      const fecha = dtFormat.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      })

      const hora = dtFormat.toLocaleTimeString('es-ES', {
        hour: 'numeric',
        minute: 'numeric',
        hour12: true,
      })
      return `${fecha} ${hora}`;
    }

    return (
      <>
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
          {/* <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2 mt-2'>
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
                      const range = watch('dataRange');
                      const days = daysBetween(new Date(`${range.start.year}-${range.start.month}-${range.start.day}`), new Date(`${range.end.year}-${range.end.month}-${range.end.day}`));
                      calculatePrice(days);
                    }}
                    id="precioHabitacion"
                    name="precioHabitacion"
                    type="number"
                    step="0.1"
                    min="0"
                    placeholder="0.0"
                    aria-describedby="price-currency"
                    className="block min-w-0 grow bg-transparent py-2 pr-3 pl-1 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                  />
                )}
              />
              <div id="price-currency" className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">
                SOL
              </div>
            </div>
          </div> */}

          {/* date range picker */}
          <div className="flex w-full flex-wrap md:flex-nowrap gap-4 flex-col relative overflow-hidden">
            <label htmlFor="dataRange" className="block text-sm/6 font-bold text-white text-start">
              Fecha de entrada y salida
            </label>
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
                  <div className="w-full hidden">
                    <DateRangePicker
                      value={value}
                      // value={{
                      //   start: parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString()),
                      //   end: parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()),
                      // }}
                      labelPlacement='outside-top'
                      pageBehavior="single"
                      aria-label="Select dates"
                      hideTimeZone
                      granularity='minute'
                      isDisabled={true}
                      // defaultValue={{
                      //   start: parseAbsoluteToLocal(new Date(reserva.fechaEntrada).toISOString()),
                      //   end: parseAbsoluteToLocal(new Date(reserva.fechaSalida).toISOString()),
                      // }}
                      // isDateUnavailable={(date) =>
                      //   dataUnAvailable.some(
                      //     (interval) => date.compare(interval[0]) >= 0 && date.compare(interval[1]) <= 0,
                      //   )}
                      // onChange={(range) => {
                      //   if (range && range.start && range.end) {
                      //     onChange({
                      //       start: range.start ? range.start : '',
                      //       end: range.end ? range.end : '',
                      //     });
                      //     const days = daysBetween(new Date(`${range.start.year}-${range.start.month}-${range.start.day}`), new Date(`${range.end.year}-${range.end.month}-${range.end.day}`));
                      //     setDuracion(days);
                      //     calculatePrice(days);
                      //   }
                      // }}
                      classNames={{
                        label: "text-white text-sm text-start mt-2 font-bold",
                        inputWrapper: "!bg-white text-white",
                      }}
                      minValue={today('America/Lima')}
                      label="Fecha de entrada y salida"
                      visibleMonths={2}
                    // CalendarBottomContent={
                    //   <RadioGroup
                    //     onChange={(value) => asignDateRange(Number(value.target.value))}
                    //     aria-label="Date precision"
                    //     classNames={{
                    //       base: "w-full pb-2",
                    //       wrapper:
                    //         "-my-2.5 py-2.5 px-3 gap-1 flex-nowrap max-w-[w-[calc(var(--visible-months)_*_var(--calendar-width))]] overflow-scroll",
                    //     }}
                    //     defaultValue="exact_dates"
                    //     orientation="horizontal"
                    //   >
                    //     <CustomRadio value="exact_dates">Estadia</CustomRadio>
                    //     <CustomRadio value="1">1 dia</CustomRadio>
                    //     <CustomRadio value="2">2 dias</CustomRadio>
                    //     <CustomRadio value="3">3 dias</CustomRadio>
                    //     <CustomRadio value="7">7 dias</CustomRadio>
                    //     <CustomRadio value="14">14 dias</CustomRadio>
                    //   </RadioGroup>
                    // }
                    />

                  </div>
                )
              }}
            />
            <div className="flex w-full text-white rounded-md relative overflow-hidden mix-blend-difference">
              {/* <video autoPlay loop muted src="https://cdn.cosmos.so/4fcb5adb-aef1-47ac-95f4-08eb34de7f28.mp4" className="absolute top-0 left-0 w-full h-full object-cover object-center -z-10 blur-lg" /> */}
              {/* <video autoPlay loop muted src="https://cdn.cosmos.so/8462b829-f2bc-43ea-be35-8a9a972b9a25.mp4" className="absolute top-0 left-0 w-full h-full object-cover object-center -z-10 blur-lg" /> */}
              <video autoPlay loop muted src="https://cdn.cosmos.so/646e48cd-510e-4164-973a-818fa573591d.mp4" className="absolute top-0 left-0 w-full h-full object-cover object-center -z-10 blur-lg" />

              <p className="text-white w-full text-sm">
                {format_time(reserva.fechaEntrada as string)}
              </p>
              {'-'}
              <p className="text-white w-full text-sm">
                {format_time(reserva.fechaSalida as string)}
              </p>
            </div>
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
                    value={reserva.pago}
                    // defaultValue={reserva.pago}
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
              value={reserva.duracion?.toString()}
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
                      value={reserva.tipoPagoId}
                      disabled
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
                    disabled
                    value={Number(reserva.adelanto)}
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
                      onChange(Number(e.target.value));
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
                    step="1"
                    min="1"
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

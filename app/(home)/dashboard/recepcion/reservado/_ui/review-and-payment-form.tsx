"use client";

import React from "react";
import { cn, TimeInput } from "@heroui/react";
import { Recojo, Reserva, TipoPago } from "@/interfaces";
import { Controller, useFormContext } from "react-hook-form";
import z from "zod";
import { hospedajeSchema } from "@/types/hospedaje-schema";
import { ChevronDownIcon } from "@heroicons/react/24/outline";


export type ReviewAndPaymentFormProps = React.HTMLAttributes<HTMLDivElement> & {
  reserva: Reserva;
  tiposPago: TipoPago[];
};

type FormData = z.infer<typeof hospedajeSchema>;

const sides = [
  { id: 1, name: 'Sin Traslado' },
  { id: 2, name: 'Con Traslado' },
];

const ReviewAndPaymentForm = React.forwardRef<HTMLDivElement, ReviewAndPaymentFormProps>(
  ({ className, reserva, tiposPago, ...props }, ref) => {

    const form = useFormContext<FormData>();


    return (
      <>
        <div className="text-3xl font-bold leading-9 text-default-foreground">Finalizar reserva 😎</div>
        <div
          ref={ref}
          className={cn("grid grid-cols-12 flex-col gap-4 py-8", className)}
          {...props}
        >
          {
            Object.keys(reserva.recojo || {}).length === 0
              ?
              <div className="col-span-12">
                <h2 className="text-lg font-bold dark:text-white">¿Desea agregar traslado?</h2>
                <div className="">

                  {/* recojo */}
                  <fieldset className='mt-5 bg-zinc-800 border border-dotted border-white/60 py-5 px-4 relative rounded-2xl'>
                    <legend className="text-md font-bold text-gray-900 dark:text-white absolute top-1">Agregar recojo</legend>
                    <Controller
                      control={form.control}
                      name='incluyeTraslado'
                      render={({ field: { value, onChange } }) => {
                        return (
                          <div className="mt-2 divide-y divide-gray-200 border-t border-b border-gray-200 dark:divide-white/10 dark:border-white/10">
                            {sides.map((side, sideIdx) => (
                              <div key={sideIdx} className="relative flex items-start py-4">
                                <div className="min-w-0 flex-1 text-sm/6">
                                  <label htmlFor={`side-${side.id}`} className="font-medium text-gray-900 select-none dark:text-white flex">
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
                    form.watch('incluyeTraslado')
                      ?
                      <>
                        <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                          <label htmlFor="precioTraslado" className="text-sm/6 font-bold text-white flex">
                            Precio traslado
                          </label>
                          <div className="flex items-center rounded-xl bg-white px-3 outline-1 -outline-offset-1 outline-white/10 focus-within:outline-2 focus-within:-outline-offset-2 focus-within:outline-lime-400">
                            <div className="shrink-0 text-base text-zinc-950 select-none sm:text-sm/6">.s/</div>
                            <Controller
                              control={form.control}
                              name='precioTraslado'
                              render={({ field: { value, onChange } }) => (
                                <input
                                  value={value}
                                  onChange={(e) => onChange(Number(e.target.value))}
                                  id="precioTraslado"
                                  name="precioTraslado"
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
                          <label htmlFor="tipoPagoTraslado" className="flex text-sm/6 font-bold text-white">
                            Seleccione el tipo de pago  <span className="text-red-500 text-xl">*</span>
                          </label>
                          <Controller
                            control={form.control}
                            name='tipoPagoTraslado'
                            render={({ field: { value, onChange } }) => {
                              return (
                                <div className="grid grid-cols-1">
                                  <select
                                    onChange={onChange}
                                    value={value}
                                    id="tipoPagoTraslado"
                                    name="tipoPagoTraslado"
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
                            name='horaTraslado'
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
                                name='horaTraslado'
                                label="Hora traslado"
                                value={value}
                                onChange={onChange}
                                variant="bordered"
                                // minValue={now('America/Lima')}
                                labelPlacement='outside'
                                classNames={{
                                  label: "text-white text-sm flex",
                                  inputWrapper: "bg-white",
                                }}
                              />
                            )}
                          />
                          {/* {form.formState.errors.horaTraslado && <p className="text-red-500 text-sm">{form.formState.errors.horaTraslado.message}</p>} */}
                          {/* </div> */}
                        </div>
                        {/* observación */}
                        <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1 py-2'>
                          <label htmlFor="observacionesTraslado" className="flex text-sm/6 font-bold text-white">
                            Observación
                          </label>
                          <Controller
                            control={form.control}
                            name='observacionesTraslado'
                            render={({ field: { value, onChange } }) => (
                              <textarea
                                value={value}
                                onChange={onChange}
                                id="observacionesTraslado"
                                name="observacionesTraslado"
                                className="block min-w-0 grow bg-white py-2 px-4 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6 rounded-xl"
                              />
                            )}
                          />
                          {/* </div> */}
                        </div>

                        {/* <div>
                      <Controller
                        control={form.control}
                        name='trasladoPagado'
                        render={({ field: { value, onChange } }) => (
                          <div className="flex items-center justify-between">
                            <span className="flex grow flex-col items-start">
                              <label id="trasladoPagado" className="text-sm/6 font-medium text-gray-900 dark:text-white">
                                Traslado Pagado
                              </label>
                              <span id="trasladoPagado-description" className="text-sm text-gray-500 dark:text-gray-400">
                                Marque esta casilla si el cliente ya pagó el traslado.
                              </span>
                            </span>
                            <div className="group relative inline-flex w-11 shrink-0 rounded-full bg-gray-200 p-0.5 inset-ring inset-ring-gray-900/5 outline-offset-2 outline-lime-600 transition-colors duration-200 ease-in-out has-checked:bg-lime-600 has-focus-visible:outline-2 dark:bg-white/5 dark:inset-ring-white/10 dark:outline-lime-500 dark:has-checked:bg-lime-500">
                              <span className="relative size-5 rounded-full bg-white shadow-xs ring-1 ring-gray-900/5 transition-transform duration-200 ease-in-out group-has-checked:translate-x-5">
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-0 flex size-full items-center justify-center opacity-100 transition-opacity duration-200 ease-in group-has-checked:opacity-0 group-has-checked:duration-100 group-has-checked:ease-out"
                                >
                                  <svg fill="none" viewBox="0 0 12 12" className="size-3 text-gray-400 dark:text-gray-600">
                                    <path
                                      d="M4 8l2-2m0 0l2-2M6 6L4 4m2 2l2 2"
                                      stroke="currentColor"
                                      strokeWidth={2}
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </span>
                                <span
                                  aria-hidden="true"
                                  className="absolute inset-0 flex size-full items-center justify-center opacity-0 transition-opacity duration-100 ease-out group-has-checked:opacity-100 group-has-checked:duration-200 group-has-checked:ease-in"
                                >
                                  <svg fill="currentColor" viewBox="0 0 12 12" className="size-3 text-lime-600 dark:text-lime-500">
                                    <path d="M3.707 5.293a1 1 0 00-1.414 1.414l1.414-1.414zM5 8l-.707.707a1 1 0 001.414 0L5 8zm4.707-3.293a1 1 0 00-1.414-1.414l1.414 1.414zm-7.414 2l2 2 1.414-1.414-2-2-1.414 1.414zm3.414 2l4-4-1.414-1.414-4 4 1.414 1.414z" />
                                  </svg>
                                </span>
                              </span>
                              <input
                                value={value ? 'true' : 'false'}
                                onChange={(e) => {
                                  onChange(e.target.checked)
                                }}
                                id="trasladoPagado"
                                name="trasladoPagado"
                                type="checkbox"
                                aria-labelledby="availability-label"
                                aria-describedby="availability-description"
                                className="absolute inset-0 size-full appearance-none focus:outline-hidden"
                              />
                            </div>
                          </div>
                        )}
                      />
                    </div> */}
                      </>
                      :
                      null
                  }

                </div>

              </div>
              :
              <div className="col-span-12">
                Terminar hospedaje
              </div>
          }
        </div>
      </>
    );
  },
);

ReviewAndPaymentForm.displayName = "ReviewAndPaymentForm";

export default ReviewAndPaymentForm;

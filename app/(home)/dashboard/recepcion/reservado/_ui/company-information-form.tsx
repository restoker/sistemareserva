"use client";

import React from "react";
import { Accordion, AccordionItem, addToast, Button, useDisclosure } from "@heroui/react";
import { cn } from "@heroui/react";

// import companyIndustries from "./company-industries";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
// import PaymentMethodRadio from "./payment-method-radio";
import { Pais, TipoDocumento } from "@/interfaces";
import { ChevronDownIcon, MagnifyingGlassIcon, UsersIcon } from "@heroicons/react/24/outline";
import { getInfoDocumento } from "@/server/actions/get-info-reservante";
import FormInfoNewHuesped from "./FormInfoNewHuesped";

export type CompanyInformationFormProps = React.HTMLAttributes<HTMLDivElement> & {
  tiposDocumento: TipoDocumento[];
  paises: Pais[];
  setLoading: (loading: boolean) => void;
};

const CompanyInformationForm = React.forwardRef<HTMLDivElement, CompanyInformationFormProps>(
  ({ className, tiposDocumento, paises, setLoading, ...props }, ref) => {
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const { watch, control, formState: { errors }, setValue } = useFormContext();

    const { fields, append, remove, update, replace, move, swap } = useFieldArray({
      name: 'huespedes',
      rules: {
        validate: (value) => {
          // Custom validation logic here
          if (!value || value.length === 0) {
            return 'At least one item is required';
          }
          // if (value.length !== watch('numHuespedes')) {
          //   return 'The number of items must match the number of guests';
          // }
          // for (const item in value) {
          //   if (!item.numeroDocumento) return 'All items must have a name';
          // }
          return true; // Return true if valid
        },
      },
    });
    // console.log(fields);
    // const numberOfforms = Array.from({ length: watch('numHuespedes') }, (_, index) => index);
    // const NumberInput = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
    //   <input
    //     className="w-11 rounded-sm bg-transparent text-small outline-none placeholder:text-default-400"
    //     min={0}
    //     minLength={0}
    //     type="number"
    //     {...props}
    //   />
    // );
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
    // console.log(errors);
    return (
      <>
        <FormInfoNewHuesped append={append} isOpen={isOpen} onOpen={onOpen} onOpenChange={onOpenChange} tiposDocumento={tiposDocumento} paises={paises} />

        <div className="text-3xl font-bold leading-9 text-default-foreground">
          Ingrese la información del huesped(es)
        </div>
        <div className="py-4 text-default-500">
          Una vez ingrese todos los datos de los huespedes, puede continuar
        </div>
        <div
          ref={ref}
          className={cn("", className)}
          {...props}
        >
          <div className="flex flex-col gap-4 bg-zinc-950 p-4 rounded-xl">
            <div className="flex flex-col gap-2">
              <Accordion
                keepContentMounted
                aria-label="Select or add payment method"
                defaultExpandedKeys={["select_existing_payment"]}
                itemClasses={{
                  title: "text-medium text-foreground-500",
                  indicator: "text-foreground",
                }}
                selectionMode="multiple"
                showDivider={false}
              >
                {fields.map((field, index) => (
                  <AccordionItem key={index} title={`Info Huesped ${index + 1}`} classNames={{ indicator: 'text-white' }}>
                    <div className={cn("flex flex-col gap-4", className)} {...props}>
                      {/* tipo documento */}
                      <div className="flex w-full flex-col flex-wrap md:flex-nowrap gap-1">
                        <label htmlFor="tipoDocumentoId" className="flex text-sm/6 font-bold text-white">
                          Tipo de documento
                        </label>
                        <Controller
                          control={control}
                          name={`huespedes.${index}.tipoDocumentoId`}
                          render={({ field: { value, onChange } }) => {
                            return (
                              <div className="grid grid-cols-1">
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
                            )
                          }}
                        />
                      </div>

                      {/* número de documento */}
                      <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1'>
                        <label htmlFor="numeroDocumento" className="flex text-sm/6 font-medium text-white">
                          Número de documento
                        </label>
                        <div className="flex">
                          <Controller
                            control={control}
                            name={`huespedes.${index}.numeroDocumento`}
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
                        {/* {errors.numeroDocumento && <p className="text-red-500 text-sm">{errors.root?.message}</p>} */}
                      </div>

                      {/* nombre completo */}
                      <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1'>
                        <label htmlFor="nombreCompleto" className="flex text-sm/6 font-bold text-white">
                          Nombre
                        </label>
                        <Controller
                          control={control}
                          name={`huespedes.${index}.nombreCompleto`}
                          render={({ field: { value, onChange } }) => (
                            <input
                              value={String(value)}
                              onChange={onChange}
                              id="nombreCompleto"
                              name="nombreCompleto"
                              type="text"
                              aria-describedby="price-currency"
                              className="rounded-xl px-4 block min-w-0 grow bg-white py-2 text-base text-zinc-950 placeholder:text-gray-500 focus:outline-none sm:text-sm/6"
                              title="Ingrese la dirección"
                              placeholder="Juan Perez Paz"
                            />
                          )}
                        />
                      </div>

                      {/* dirección */}
                      <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1'>
                        <label htmlFor="direccion" className="flex text-sm/6 font-bold text-white">
                          Dirección
                        </label>
                        <Controller
                          control={control}
                          name={`huespedes.${index}.direccion`}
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
                      <div className='flex w-full flex-col flex-wrap md:flex-nowrap gap-1'>
                        <label htmlFor="telefono" className="flex text-sm/6 font-bold text-white">
                          Teléfono
                        </label>
                        <Controller
                          control={control}
                          name={`huespedes.${index}.telefono`}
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
                        {/* {errors.huespedes?.message && <p className="text-red-500 text-sm">{errors.huespedes?.message}</p>} */}
                      </div>
                    </div>
                  </AccordionItem>
                ))}
              </Accordion>

              {
                watch('huespedes').length < watch('numHuespedes')
                  ?
                  <Button
                    color="success"
                    className="mt-4 text-white font-bold"
                    onPress={() => onOpen()}
                  // onPress={() => append({
                  //   tipoDocumentoId: '',
                  //   numeroDocumento: '',
                  //   nombreCompleto: '',
                  //   direccion: '',
                  //   saldo: 0,
                  //   agenciaViaje: '',
                  //   observaciones: '',
                  //   tipoHuesped: 'natural',
                  //   pais: '',
                  //   telefono: '',
                  //   email: '',
                  // })}
                  >
                    Agregar huesped
                  </Button>
                  :
                  null
              }
            </div>
          </div>
        </div>
      </>
    );
  },
);

CompanyInformationForm.displayName = "CompanyInformationForm";

export default CompanyInformationForm;

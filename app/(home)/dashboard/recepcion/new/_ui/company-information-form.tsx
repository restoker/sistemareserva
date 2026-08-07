"use client";

import React from "react";
import { Accordion, AccordionItem, addToast, Button, Chip, useDisclosure } from "@heroui/react";
import { cn } from "@heroui/react";
import { Controller, useFieldArray, useFormContext } from "react-hook-form";
import { Pais, TipoDocumento } from "@/interfaces";
import {
  ChevronDownIcon,
  MagnifyingGlassIcon,
  UsersIcon,
  UserIcon,
  PhoneIcon,
  HomeIcon,
  TrashIcon,
  UserPlusIcon,
  SparklesIcon,
  IdentificationIcon,
  CalendarIcon,
} from "@heroicons/react/24/outline";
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
    const { watch, control, setValue } = useFormContext();

    const { fields, append, remove } = useFieldArray({
      name: "huespedes",
    });

    const searchDocument = async (index: number, tipo: string, numero: string) => {
      if (!tipo || !numero) {
        addToast({
          title: "Campos requeridos",
          description: "Seleccione un tipo de documento e ingrese el número antes de buscar.",
          color: "warning",
        });
        return;
      }
      setLoading(true);
      try {
        const response = await getInfoDocumento(tipo, numero);
        if (response && response.ok) {
          if (response.isDNI) {
            setValue(`huespedes.${index}.nombreCompleto`, `${response.data.nombres} ${response.data.apellidos}`);
          } else if (response.isRuc) {
            setValue(`huespedes.${index}.nombreCompleto`, response.data.name);
            setValue(`huespedes.${index}.direccion`, response.data.address || "");
          } else if (response.isCurrent) {
            setValue(`huespedes.${index}.nombreCompleto`, response.data.nombreCompleto || "");
            setValue(`huespedes.${index}.direccion`, response.data.direccion || "");
            setValue(`huespedes.${index}.telefono`, response.data.telefono || "");
            const resData = response.data as any;
            if (resData.edad) setValue(`huespedes.${index}.edad`, Number(resData.edad));
            if (resData.genero) setValue(`huespedes.${index}.genero`, resData.genero);
          }
          addToast({
            title: "Búsqueda exitosa",
            description: "Información del huésped cargada correctamente.",
            color: "success",
          });
        } else {
          addToast({
            title: "Sin resultados",
            description: "No se encontró información para el documento ingresado.",
            color: "warning",
          });
        }
      } catch (err) {
        console.error("Error al buscar documento:", err);
      } finally {
        setLoading(false);
      }
    };

    const numHuespedesEsperados = Number(watch("numHuespedes")) || 1;

    return (
      <>
        <FormInfoNewHuesped
          append={append}
          isOpen={isOpen}
          onOpen={onOpen}
          onOpenChange={onOpenChange}
          tiposDocumento={tiposDocumento}
          paises={paises}
        />

        <div className="flex flex-col gap-6 text-left max-w-4xl mx-auto w-full">
          {/* Header Section */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl backdrop-blur-md">
            <div>
              <div className="flex items-center gap-2">
                <UsersIcon className="w-7 h-7 text-blue-400" />
                <h1 className="text-xl sm:text-2xl font-bold bg-linear-to-r from-blue-400 via-indigo-300 to-purple-400 bg-clip-text text-transparent">
                  Información del Huésped(es)
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Complete los datos obligatorios de cada huésped para continuar con el registro de alojamiento.
              </p>
            </div>
            <Chip color="primary" variant="shadow" className="font-semibold self-start sm:self-center">
              {fields.length} / {numHuespedesEsperados} {fields.length === 1 ? "Huésped" : "Huéspedes"}
            </Chip>
          </div>

          <div ref={ref} className={cn("w-full", className)} {...props}>
            <div className="flex flex-col gap-4 bg-slate-900/80 border border-slate-800/80 p-5 rounded-2xl shadow-2xl backdrop-blur-md">
              <Accordion
                keepContentMounted
                aria-label="Información de huéspedes"
                defaultExpandedKeys={fields.map((_, i) => String(i))}
                selectionMode="multiple"
                showDivider={false}
                className="gap-3 flex flex-col px-0"
              >
                {fields.map((fieldItem, index) => {
                  const guestNombre = watch(`huespedes.${index}.nombreCompleto`);
                  const guestDoc = watch(`huespedes.${index}.numeroDocumento`);

                  return (
                    <AccordionItem
                      key={fieldItem.id || index}
                      aria-label={`Huésped ${index + 1}`}
                      classNames={{
                        base: "bg-slate-950/80 border border-slate-800/90 rounded-xl overflow-hidden shadow-md transition-all hover:border-slate-700",
                        heading: "px-4 py-3 bg-slate-900/60 border-b border-slate-800/60",
                        title: "text-sm font-semibold text-slate-200",
                        indicator: "text-slate-300",
                        content: "p-5 bg-slate-950/50",
                      }}
                      title={
                        <div className="flex items-center justify-between w-full pr-2">
                          <div className="flex items-center gap-3">
                            <div className="w-7 h-7 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-xs">
                              #{index + 1}
                            </div>
                            <div className="flex flex-col">
                              <span className="text-sm font-bold text-slate-100">
                                {guestNombre ? guestNombre : `Huésped ${index + 1}`}
                              </span>
                              {guestDoc && (
                                <span className="text-[11px] text-slate-400 font-normal">
                                  Doc: {guestDoc}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Chip size="sm" variant="dot" color={index === 0 ? "primary" : "secondary"}>
                              {index === 0 ? "Titular" : "Acompañante"}
                            </Chip>
                            {fields.length > 1 && (
                              <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                color="danger"
                                className="rounded-lg opacity-80 hover:opacity-100"
                                onPress={() => remove(index)}
                              >
                                <TrashIcon className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </div>
                      }
                    >
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        {/* Tipo de Documento */}
                        <div className="md:col-span-5 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <IdentificationIcon className="w-4 h-4 text-blue-400" />
                            Tipo de Documento <span className="text-rose-400">*</span>
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.tipoDocumentoId`}
                            render={({ field: { value, onChange } }) => (
                              <div className="relative grid grid-cols-1">
                                <select
                                  id={`tipoDocumentoId-${index}`}
                                  className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                  value={value || ""}
                                  onChange={onChange}
                                >
                                  <option value="" disabled className="bg-slate-900 text-slate-400">
                                    Seleccione documento...
                                  </option>
                                  {tiposDocumento.map((tipo) => (
                                    <option key={tipo.id} value={tipo.id} className="bg-slate-900 text-slate-100">
                                      {tipo.nombre}
                                    </option>
                                  ))}
                                </select>
                                <ChevronDownIcon
                                  aria-hidden="true"
                                  className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-slate-400"
                                />
                              </div>
                            )}
                          />
                        </div>

                        {/* Número de Documento + Search */}
                        <div className="md:col-span-7 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <UserIcon className="w-4 h-4 text-indigo-400" />
                            Número de Documento <span className="text-rose-400">*</span>
                          </label>
                          <div className="flex items-center">
                            <Controller
                              control={control}
                              name={`huespedes.${index}.numeroDocumento`}
                              render={({ field: { value, onChange } }) => (
                                <div className="relative grow">
                                  <input
                                    id={`numeroDocumento-${index}`}
                                    type="text"
                                    placeholder="Ej: 70654321"
                                    className="w-full rounded-l-xl bg-slate-900 border border-r-0 border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                    value={value || ""}
                                    onChange={(e) => {
                                      const tipoDoc = watch(`huespedes.${index}.tipoDocumentoId`);
                                      if (!tipoDoc) {
                                        addToast({
                                          title: "Atención",
                                          description: "Seleccione un tipo de documento primero.",
                                          color: "warning",
                                        });
                                      }
                                      onChange(e.target.value);
                                    }}
                                  />
                                </div>
                              )}
                            />
                            <button
                              type="button"
                              onClick={() => {
                                const tipo = watch(`huespedes.${index}.tipoDocumentoId`);
                                const num = watch(`huespedes.${index}.numeroDocumento`);
                                searchDocument(index, tipo, num);
                              }}
                              className="flex items-center justify-center gap-1.5 rounded-r-xl bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 text-sm font-semibold border border-blue-600 hover:border-blue-500 transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                              title="Buscar datos del documento"
                            >
                              <MagnifyingGlassIcon className="w-4 h-4" />
                              <span className="hidden sm:inline text-xs">Buscar</span>
                            </button>
                          </div>
                        </div>

                        {/* Nombre Completo */}
                        <div className="md:col-span-12 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <UserIcon className="w-4 h-4 text-purple-400" />
                            Nombre Completo <span className="text-rose-400">*</span>
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.nombreCompleto`}
                            render={({ field: { value, onChange } }) => (
                              <input
                                id={`nombreCompleto-${index}`}
                                type="text"
                                placeholder="Nombres y Apellidos del huésped"
                                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                value={value ?? ""}
                                onChange={onChange}
                              />
                            )}
                          />
                        </div>

                        {/* Edad (Input) */}
                        <div className="md:col-span-6 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <CalendarIcon className="w-4 h-4 text-amber-400" />
                            Edad <span className="text-rose-400">*</span>
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.edad`}
                            render={({ field: { value, onChange } }) => (
                              <input
                                id={`edad-${index}`}
                                type="number"
                                min={0}
                                max={120}
                                placeholder="Ej: 30"
                                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                value={value ?? ""}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  onChange(val === "" ? undefined : Number(val));
                                }}
                              />
                            )}
                          />
                        </div>

                        {/* Género (Select: M y F únicamente) */}
                        <div className="md:col-span-6 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <SparklesIcon className="w-4 h-4 text-emerald-400" />
                            Género <span className="text-rose-400">*</span>
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.genero`}
                            render={({ field: { value, onChange } }) => (
                              <div className="relative grid grid-cols-1">
                                <select
                                  id={`genero-${index}`}
                                  className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                  value={value || ""}
                                  onChange={onChange}
                                >
                                  <option value="" disabled className="bg-slate-900 text-slate-400">
                                    Seleccione género...
                                  </option>
                                  <option value="M" className="bg-slate-900 text-slate-100">
                                    M - Masculino
                                  </option>
                                  <option value="F" className="bg-slate-900 text-slate-100">
                                    F - Femenino
                                  </option>
                                </select>
                                <ChevronDownIcon
                                  aria-hidden="true"
                                  className="pointer-events-none col-start-1 row-start-1 mr-3 size-4 self-center justify-self-end text-slate-400"
                                />
                              </div>
                            )}
                          />
                        </div>

                        {/* Dirección */}
                        <div className="md:col-span-6 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <HomeIcon className="w-4 h-4 text-teal-400" />
                            Dirección
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.direccion`}
                            render={({ field: { value, onChange } }) => (
                              <input
                                id={`direccion-${index}`}
                                type="text"
                                placeholder="Av. Principal 123"
                                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                value={value ?? ""}
                                onChange={onChange}
                              />
                            )}
                          />
                        </div>

                        {/* Teléfono */}
                        <div className="md:col-span-6 flex flex-col gap-1.5">
                          <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                            <PhoneIcon className="w-4 h-4 text-cyan-400" />
                            Teléfono <span className="text-rose-400">*</span>
                          </label>
                          <Controller
                            control={control}
                            name={`huespedes.${index}.telefono`}
                            render={({ field: { value, onChange } }) => (
                              <input
                                id={`telefono-${index}`}
                                type="tel"
                                placeholder="912345678"
                                className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                                value={value ?? ""}
                                onChange={onChange}
                              />
                            )}
                          />
                        </div>
                      </div>
                    </AccordionItem>
                  );
                })}
              </Accordion>

              {/* Botón para agregar huésped adicional */}
              {fields.length < numHuespedesEsperados && (
                <Button
                  color="primary"
                  variant="flat"
                  startContent={<UserPlusIcon className="w-5 h-5" />}
                  className="mt-2 w-full font-semibold rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 py-6"
                  onPress={() => onOpen()}
                >
                  Agregar Huésped ({fields.length} de {numHuespedesEsperados})
                </Button>
              )}
            </div>
          </div>
        </div>
      </>
    );
  }
);

CompanyInformationForm.displayName = "CompanyInformationForm";

export default CompanyInformationForm;


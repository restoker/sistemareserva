'use client';

import React, { useState } from 'react';
import {
    addToast,
    Autocomplete,
    AutocompleteItem,
    Avatar,
    Button,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
    Spinner,
} from '@heroui/react';
import { TipoDocumento, Pais } from '@/interfaces';
import {
    PhoneIcon,
    MagnifyingGlassIcon,
    UserIcon,
    HomeIcon,
    EnvelopeIcon,
    IdentificationIcon,
    CalendarIcon,
    SparklesIcon,
    GlobeAmericasIcon,
    ChevronDownIcon,
} from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { newHuespedSchema } from '@/types/new-huesped-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';

interface FormInfoNewHuespedProps {
    isOpen: boolean;
    onOpen: () => void;
    onOpenChange: (open: boolean) => void;
    tiposDocumento: TipoDocumento[];
    paises: Pais[];
    append: (data: z.input<typeof newHuespedSchema>) => void;
}

const FormInfoNewHuesped = ({
    isOpen,
    onOpenChange,
    tiposDocumento,
    paises,
    append,
}: FormInfoNewHuespedProps) => {
    const [loading, setLoading] = useState(false);

    const {
        reset,
        formState: { errors },
        setValue,
        handleSubmit,
        control,
        watch,
    } = useForm<z.input<typeof newHuespedSchema>>({
        mode: 'onChange',
        resolver: zodResolver(newHuespedSchema),
        defaultValues: {
            tipoHuesped: 'natural',
            tipoDocumentoId: '',
            nombreCompleto: '',
            numeroDocumento: '',
            edad: 0,
            genero: 'M',
            telefono: '',
            duracion: 0,
            email: '',
            direccion: '',
            pais: '',
            saldo: 0,
        },
    });

    const searchDocument = async (tipo: string, numero: string) => {
        if (!tipo || !numero) {
            addToast({
                title: 'Campos requeridos',
                description: 'Debe seleccionar un tipo de documento e ingresar el número antes de buscar',
                color: 'warning',
            });
            return;
        }
        setLoading(true);
        try {
            const response = await getInfoDocumento(tipo, numero);
            if (response && response.ok) {
                if (response.isDNI) {
                    setValue('nombreCompleto', `${response.data.nombres} ${response.data.apellidos}`);
                } else if (response.isRuc) {
                    setValue('nombreCompleto', response.data.name);
                    setValue('direccion', response.data.address || '');
                } else if (response.isCurrent) {
                    setValue('nombreCompleto', response.data.nombreCompleto || '');
                    setValue('direccion', response.data.direccion || '');
                    setValue('email', response.data.email || '');
                    setValue('telefono', response.data.telefono || '');
                    const resData = response.data as any;
                    if (resData.edad) setValue('edad', Number(resData.edad));
                    if (resData.genero) setValue('genero', resData.genero);
                }
                addToast({
                    title: 'Búsqueda exitosa',
                    description: 'Información cargada correctamente',
                    color: 'success',
                });
            } else {
                addToast({
                    title: 'Sin resultados',
                    description: 'No se encontró información para el documento',
                    color: 'warning',
                });
            }
        } catch (err) {
            console.error('Error al buscar documento:', err);
        } finally {
            setLoading(false);
        }
    };

    const onSubmit = (data: z.input<typeof newHuespedSchema>) => {
        append(data);
        reset();
        onOpenChange(false);
    };

    return (
        <Modal
            isOpen={isOpen}
            onOpenChange={onOpenChange}
            size="2xl"
            placement="center"
            backdrop="blur"
            classNames={{
                base: 'bg-zinc-950 border border-zinc-800 text-zinc-100 shadow-2xl rounded-2xl overflow-hidden',
                header: 'border-b border-zinc-800/80 bg-zinc-900/60 px-6 py-4',
                body: 'p-6 max-h-[80vh] overflow-y-auto',
                footer: 'border-t border-zinc-800/80 bg-zinc-900/40 px-6 py-3',
            }}
        >
            <ModalContent>
                {(onClose) => (
                    <>
                        {loading && (
                            <div className="absolute inset-0 bg-zinc-950/70 backdrop-blur-xs z-50 flex items-center justify-center flex-col gap-2">
                                <Spinner size="lg" color="primary" />
                                <span className="text-sm font-medium text-slate-300">Buscando información...</span>
                            </div>
                        )}

                        <ModalHeader className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 flex items-center justify-center">
                                <UserIcon className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold bg-linear-to-r from-lime-100 via-indigo-100 to-purple-100 bg-clip-text text-transparent">
                                    Registrar Nuevo Huésped
                                </h2>
                                <p className="text-xs text-slate-400 font-normal">
                                    Complete los campos en el orden en el que aparecen para registrar al nuevo huésped.
                                </p>
                            </div>
                        </ModalHeader>

                        <ModalBody>
                            <form id="newHuespedForm" onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                                    {/* Tipo Huésped & Tipo Documento */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <UserIcon className="w-4 h-4 text-lime-400" />
                                            Tipo de Huésped <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="tipoHuesped"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="relative grid grid-cols-1">
                                                    <select
                                                        id="tipoHuesped"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                        value={value || "natural"}
                                                        onChange={onChange}
                                                    >
                                                        <option value="natural" className="bg-slate-900 text-slate-100">
                                                            Persona Natural
                                                        </option>
                                                        <option value="empresa" className="bg-slate-900 text-slate-100">
                                                            Empresa / Jurídico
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

                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <IdentificationIcon className="w-4 h-4 text-indigo-400" />
                                            Tipo de Documento <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="tipoDocumentoId"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="relative grid grid-cols-1">
                                                    <select
                                                        id="tipoDocumentoIdModal"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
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

                                    {/* Número de Documento con botón Búsqueda */}
                                    <div className="md:col-span-12 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <IdentificationIcon className="w-4 h-4 text-purple-400" />
                                            Número de Documento <span className="text-rose-400">*</span>
                                        </label>
                                        <div className="flex items-center">
                                            <Controller
                                                control={control}
                                                name="numeroDocumento"
                                                render={({ field: { value, onChange } }) => (
                                                    <input
                                                        type="text"
                                                        placeholder="Ej: 70654321"
                                                        className="w-full rounded-l-xl bg-slate-900 border border-r-0 border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                        value={value || ""}
                                                        onChange={(e) => {
                                                            const tipo = watch("tipoDocumentoId");
                                                            if (!tipo) {
                                                                addToast({
                                                                    title: "Atención",
                                                                    description: "Seleccione un tipo de documento primero.",
                                                                    color: "warning",
                                                                });
                                                            }
                                                            onChange(e.target.value);
                                                        }}
                                                    />
                                                )}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const tipo = watch("tipoDocumentoId");
                                                    const num = watch("numeroDocumento");
                                                    searchDocument(tipo, num);
                                                }}
                                                className="flex items-center justify-center gap-1.5 rounded-r-xl bg-lime-600 hover:bg-lime-500 text-white px-4 py-2.5 text-sm font-semibold border border-lime-600 hover:border-lime-500 transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
                                            >
                                                <MagnifyingGlassIcon className="w-4 h-4" />
                                                <span className="text-xs">Buscar</span>
                                            </button>
                                        </div>
                                    </div>

                                    {/* Nombre Completo */}
                                    <div className="md:col-span-12 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <UserIcon className="w-4 h-4 text-emerald-400" />
                                            Nombre Completo <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="nombreCompleto"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="text"
                                                    placeholder="Nombres y Apellidos completados"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ""}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                        {errors.nombreCompleto && (
                                            <span className="text-xs text-rose-400">{errors.nombreCompleto.message}</span>
                                        )}
                                    </div>

                                    {/* Edad (Input) */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <CalendarIcon className="w-4 h-4 text-amber-400" />
                                            Edad <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="edad"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="number"
                                                    min={0}
                                                    max={120}
                                                    placeholder="Ej: 30"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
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
                                            <SparklesIcon className="w-4 h-4 text-teal-400" />
                                            Género <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="genero"
                                            render={({ field: { value, onChange } }) => (
                                                <div className="relative grid grid-cols-1">
                                                    <select
                                                        id="generoModal"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2.5 pr-8 pl-3.5 text-sm text-slate-100 bg-slate-900 border border-slate-700/80 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                        value={value || "M"}
                                                        onChange={onChange}
                                                    >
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

                                    {/* País & Teléfono */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <GlobeAmericasIcon className="w-4 h-4 text-cyan-400" />
                                            País
                                        </label>
                                        <Controller
                                            control={control}
                                            name="pais"
                                            render={({ field: { value, onChange } }) => (
                                                <Autocomplete
                                                    size="sm"
                                                    placeholder="Seleccione país"
                                                    onSelectionChange={(val) => onChange(val ? String(val) : "")}
                                                    defaultItems={paises}
                                                    selectedKey={value || undefined}
                                                    classNames={{
                                                        base: "bg-slate-900 text-slate-100 rounded-xl",
                                                    }}
                                                >
                                                    {(item) => (
                                                        <AutocompleteItem
                                                            key={item.id}
                                                            startContent={
                                                                <Avatar
                                                                    alt={item.nombre}
                                                                    className="w-5 h-5 shrink-0"
                                                                    src={`https://flagcdn.com/${item.id.toLowerCase()}.svg`}
                                                                />
                                                            }
                                                        >
                                                            {item.nombre}
                                                        </AutocompleteItem>
                                                    )}
                                                </Autocomplete>
                                            )}
                                        />
                                    </div>

                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <PhoneIcon className="w-4 h-4 text-sky-400" />
                                            Teléfono <span className="text-rose-400">*</span>
                                        </label>
                                        <Controller
                                            control={control}
                                            name="telefono"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="tel"
                                                    placeholder="912345678"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ""}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                        {errors.telefono && (
                                            <span className="text-xs text-rose-400">{errors.telefono.message}</span>
                                        )}
                                    </div>

                                    {/* Email & Dirección */}
                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <EnvelopeIcon className="w-4 h-4 text-indigo-400" />
                                            Email (Opcional)
                                        </label>
                                        <Controller
                                            control={control}
                                            name="email"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="email"
                                                    placeholder="correo@ejemplo.com"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ""}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                    </div>

                                    <div className="md:col-span-6 flex flex-col gap-1.5">
                                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                                            <HomeIcon className="w-4 h-4 text-lime-400" />
                                            Dirección (Opcional)
                                        </label>
                                        <Controller
                                            control={control}
                                            name="direccion"
                                            render={({ field: { value, onChange } }) => (
                                                <input
                                                    type="text"
                                                    placeholder="Av. Principal 123"
                                                    className="w-full rounded-xl bg-slate-900 border border-slate-700/80 py-2.5 px-3.5 text-sm text-slate-100 placeholder:text-slate-500 outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-colors"
                                                    value={value || ""}
                                                    onChange={onChange}
                                                />
                                            )}
                                        />
                                    </div>
                                </div>
                            </form>
                        </ModalBody>

                        <ModalFooter>
                            <Button
                                variant="flat"
                                color="danger"
                                className="rounded-xl font-medium"
                                onPress={() => {
                                    reset();
                                    onClose();
                                }}
                            >
                                Cancelar
                            </Button>
                            <Button
                                form="newHuespedForm"
                                type="submit"
                                color="primary"
                                className="rounded-xl font-semibold shadow-lg shadow-lime-500/20"
                            >
                                Guardar Huésped
                            </Button>
                        </ModalFooter>
                    </>
                )}
            </ModalContent>
        </Modal>
    );
};

export default FormInfoNewHuesped;

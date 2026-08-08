'use client';

import { addToast, CheckboxGroup, Input, NumberInput, Select, SelectItem, Textarea, useDisclosure, Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button } from '@heroui/react';
import { useEffect, useState } from 'react';
import { CustomCheckbox } from './CustomCheckbox';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { crearHabitacionSchema } from '@/types/crear-habitacion-schema';
import { useAction } from 'next-safe-action/hooks';
import { createHabitacionAction } from '@/server/actions/create-habitacion-action';
import Loader from './Loader';
import { useRouter, useSearchParams } from 'next/navigation';
import { getHabitacionAction } from '@/server/actions/get-habitacion-actiom';
import {
    HashtagIcon,
    UserGroupIcon,
    BuildingOfficeIcon,
    TagIcon,
    CurrencyDollarIcon,
    DocumentTextIcon,
    SparklesIcon,
    CheckCircleIcon,
    ArrowPathIcon,
    PencilSquareIcon,
    PlusIcon,
    EyeIcon,
    InformationCircleIcon,
    MagnifyingGlassIcon
} from '@heroicons/react/24/outline';
import { Habitacion } from '@/interfaces';

export interface CategoriaHabitacion {
    id: string;
    nombre: string;
    imagen: string | null;
}

export interface AmenitiesHabitacion {
    id: string;
    nombre: string;
    imagen: string | null;
}

interface IProps {
    habitacionesCreadas?: Habitacion[];
    nivel: number;
    categorias: CategoriaHabitacion[];
    amenities: AmenitiesHabitacion[];
}

const FormNewHabitacion = ({ nivel, categorias, amenities, habitacionesCreadas = [] }: IProps) => {
    const searchParams = useSearchParams();
    const editMode = searchParams.get('id');
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [groupSelected, setGroupSelected] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const niveles = Array.from({ length: nivel }, (_, i) => ({ key: String(i + 1), label: `Nivel ${i + 1}` }));

    const { execute, status } = useAction(createHabitacionAction, {
        onSuccess: ({ data }) => {
            setLoading(false);
            if (data) {
                if (data.ok) {
                    addToast({
                        title: data.msg,
                        description: editMode ? 'La habitación se ha actualizado correctamente' : 'La habitación se ha creado correctamente',
                        color: 'success',
                        timeout: 2000,
                        shouldShowTimeoutProgress: true,
                        variant: 'bordered',
                    });
                    router.push('/dashboard/habitacion');
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                        timeout: 2000,
                        shouldShowTimeoutProgress: true,
                        variant: 'bordered',
                    });
                }
            }
        },
        onError: () => {
            setLoading(false);
            addToast({
                title: 'Error',
                description: 'Error al procesar la solicitud de habitación',
                color: 'danger',
                timeout: 2000,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
            });
        },
    });

    const { handleSubmit, control, formState: { errors }, setValue } = useForm<z.infer<typeof crearHabitacionSchema>>({
        mode: 'onChange',
        resolver: zodResolver(crearHabitacionSchema),
        defaultValues: {
            numero: 0,
            nivel: '',
            categoria: '',
            precio: 0,
            capacidad: 1,
            amenities: [],
            descripcion: '',
        }
    });

    const checkHabitacion = async () => {
        if (editMode) {
            setLoading(true);
            const { ok, data: habitacion, msg } = await getHabitacionAction(editMode);
            setLoading(false);
            if (!ok) {
                addToast({
                    title: 'Error',
                    description: msg,
                    timeout: 2000,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                    color: 'danger',
                });
                router.push('/dashboard/habitacion');
                return;
            }
            if (habitacion) {
                setValue('numero', habitacion.numero);
                setValue('nivel', String(habitacion.nivel));
                setValue('categoria', habitacion.idTipo);
                setValue('descripcion', habitacion.descripcion ?? '');
                setValue('precio', habitacion.precio);
                setValue('amenities', habitacion.amenities);
                setValue('capacidad', habitacion.capacidad ?? 1);
                setValue('id', editMode);
            }
        }
    };

    useEffect(() => {
        if (!editMode) return;
        checkHabitacion();
    }, [editMode]);

    const onSubmit = (data: z.infer<typeof crearHabitacionSchema>) => {
        setLoading(true);
        execute(data);
    };

    // Filtered rooms for the existing rooms modal
    const filteredHabitaciones = (habitacionesCreadas || []).filter((h) => {
        if (!searchQuery) return true;
        const query = searchQuery.toLowerCase();
        return (
            String(h.numero).includes(query) ||
            String(h.nivel).includes(query) ||
            (h.tipoHabitacion?.nombre && h.tipoHabitacion.nombre.toLowerCase().includes(query))
        );
    });

    const maxRoomNumber = habitacionesCreadas && habitacionesCreadas.length > 0
        ? Math.max(...habitacionesCreadas.map(h => h.numero))
        : 0;

    return (
        <>
            {loading && <Loader />}

            <div className="w-full max-w-2xl mx-auto rounded-3xl bg-zinc-950/50 border border-zinc-800/80 backdrop-blur-xl shadow-2xl overflow-hidden p-6 sm:p-8 space-y-8 transition-all duration-300">
                {/* Header Banner */}
                <div className="border-b border-zinc-800/60 pb-6 flex items-start justify-between gap-4">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-400 text-xs font-semibold uppercase tracking-widest mb-3">
                            <SparklesIcon className="w-3.5 h-3.5" />
                            {editMode ? 'Gestión de Habitación' : 'Nueva Alta de Habitación'}
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
                            {editMode ? (
                                <>
                                    <PencilSquareIcon className="w-7 h-7 text-lime-400" />
                                    Editar Habitación
                                </>
                            ) : (
                                <>
                                    <PlusIcon className="w-7 h-7 text-lime-400" />
                                    Registrar Habitación
                                </>
                            )}
                        </h2>
                        <p className="text-sm text-zinc-400 mt-1.5">
                            {editMode
                                ? 'Actualiza las especificaciones, capacidad y amenidades del espacio seleccionado.'
                                : 'Configura las especificaciones principales, capacidad de huéspedes y comodidades de la habitación.'}
                        </p>
                    </div>

                    {/* Quick Button in Header */}
                    <button
                        type="button"
                        onClick={onOpen}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900/90 border border-lime-500/30 hover:border-lime-400 text-lime-400 hover:bg-lime-500/10 text-xs font-semibold transition-all duration-200 cursor-pointer shadow-md shrink-0 active:scale-95 mt-1"
                    >
                        <EyeIcon className="w-4 h-4" />
                        <span className="hidden sm:inline">Habitaciones Creadas</span>
                        <span className="bg-lime-500/20 text-lime-300 px-1.5 py-0.5 rounded-md text-[11px] font-bold border border-lime-500/30 ml-0.5">
                            {habitacionesCreadas?.length || 0}
                        </span>
                    </button>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                    {/* Section 1: Número & Capacidad */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Número de habitación */}
                        <Controller
                            name='numero'
                            control={control}
                            render={({ field: { value, onChange } }) => (
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label htmlFor="numero" className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                                            <HashtagIcon className="w-4 h-4 text-lime-400" />
                                            Número de Habitación
                                        </label>
                                        <button
                                            type="button"
                                            onClick={onOpen}
                                            className="text-[11px] font-medium text-lime-400 hover:text-lime-300 hover:underline flex items-center gap-1 cursor-pointer transition-colors"
                                        >
                                            <EyeIcon className="w-3 h-3" />
                                            Ver creadas ({habitacionesCreadas?.length || 0})
                                        </button>
                                    </div>
                                    <NumberInput
                                        value={value}
                                        onChange={(val) => onChange(Number(val))}
                                        required
                                        isClearable
                                        aria-label="Número de Habitación"
                                        placeholder="Ej. 101"
                                        min={1}
                                        maxValue={99999}
                                        errorMessage={errors.numero?.message}
                                        classNames={{
                                            inputWrapper: "bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500/80 rounded-xl transition-all duration-200 shadow-inner",
                                            input: "text-white placeholder:text-zinc-500 font-medium text-sm px-1",
                                            clearButton: "text-red-400 hover:text-red-300",
                                        }}
                                    />
                                    {errors.numero?.message && (
                                        <p className="text-xs text-red-400 font-medium pl-1">{errors.numero.message}</p>
                                    )}
                                </div>
                            )}
                        />

                        {/* Capacidad (Personas) */}
                        <Controller
                            name='capacidad'
                            control={control}
                            render={({ field: { value, onChange } }) => (
                                <div className="space-y-1.5">
                                    <label htmlFor="capacidad" className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                                        <UserGroupIcon className="w-4 h-4 text-lime-400" />
                                        Capacidad (Personas)
                                    </label>
                                    <NumberInput
                                        value={value ?? 1}
                                        onChange={(val) => onChange(Number(val))}
                                        required
                                        isClearable
                                        aria-label="Capacidad"
                                        placeholder="Ej. 2 huéspedes"
                                        min={1}
                                        maxValue={50}
                                        errorMessage={errors.capacidad?.message}
                                        classNames={{
                                            inputWrapper: "bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500/80 rounded-xl transition-all duration-200 shadow-inner",
                                            input: "text-white placeholder:text-zinc-500 font-medium text-sm px-1",
                                            clearButton: "text-red-400 hover:text-red-300",
                                        }}
                                    />
                                    {errors.capacidad?.message && (
                                        <p className="text-xs text-red-400 font-medium pl-1">{errors.capacidad.message}</p>
                                    )}
                                </div>
                            )}
                        />
                    </div>

                    {/* Section 2: Nivel & Categoría */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                        {/* Nivel */}
                        <Controller
                            name='nivel'
                            control={control}
                            render={({ field }) => (
                                <div className="space-y-1.5">
                                    <label htmlFor="nivel" className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                                        <BuildingOfficeIcon className="w-4 h-4 text-lime-400" />
                                        Nivel / Piso
                                    </label>
                                    <Select
                                        {...field}
                                        name='nivel'
                                        required
                                        aria-label="Nivel de Habitación"
                                        items={niveles}
                                        placeholder="Selecciona un nivel"
                                        errorMessage={errors.nivel?.message}
                                        classNames={{
                                            trigger: "bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 focus:!border-lime-500/80 rounded-xl transition-all duration-200 shadow-inner text-white",
                                            value: "text-white font-medium text-sm",
                                            selectorIcon: "text-zinc-400",
                                            popoverContent: "bg-zinc-900 border border-zinc-800 text-white rounded-xl shadow-2xl",
                                        }}
                                        selectedKeys={field.value ? [field.value] : []}
                                        onSelectionChange={(keys) => {
                                            const selected = Array.from(keys)[0];
                                            if (selected) field.onChange(String(selected));
                                        }}
                                    >
                                        {(item) => <SelectItem key={item.key} className="text-white hover:bg-zinc-800 rounded-lg">{item.label}</SelectItem>}
                                    </Select>
                                    {errors.nivel?.message && (
                                        <p className="text-xs text-red-400 font-medium pl-1">{errors.nivel.message}</p>
                                    )}
                                </div>
                            )}
                        />

                        {/* Categoría */}
                        <Controller
                            name='categoria'
                            control={control}
                            render={({ field }) => (
                                <div className="space-y-1.5">
                                    <label htmlFor="categoria" className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                                        <TagIcon className="w-4 h-4 text-lime-400" />
                                        Categoría de Habitación
                                    </label>
                                    <Select
                                        {...field}
                                        name="categoria"
                                        required
                                        aria-label="Categoría de Habitación"
                                        items={categorias}
                                        placeholder="Selecciona una categoría"
                                        errorMessage={errors.categoria?.message}
                                        classNames={{
                                            trigger: "bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 focus:!border-lime-500/80 rounded-xl transition-all duration-200 shadow-inner text-white",
                                            value: "text-white font-medium text-sm",
                                            selectorIcon: "text-zinc-400",
                                            popoverContent: "bg-zinc-900 border border-zinc-800 text-white rounded-xl shadow-2xl",
                                        }}
                                        selectedKeys={field.value ? [field.value] : []}
                                        onSelectionChange={(keys) => {
                                            const selected = Array.from(keys)[0];
                                            if (selected) field.onChange(String(selected));
                                        }}
                                    >
                                        {(categoria) => (
                                            <SelectItem key={categoria.id} className="text-white hover:bg-zinc-800 rounded-lg">
                                                {categoria.nombre}
                                            </SelectItem>
                                        )}
                                    </Select>
                                    {errors.categoria?.message && (
                                        <p className="text-xs text-red-400 font-medium pl-1">{errors.categoria.message}</p>
                                    )}
                                </div>
                            )}
                        />
                    </div>

                    {/* Section 3: Precio & Descripción */}
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            {/* Precio */}
                            <Controller
                                name='precio'
                                control={control}
                                render={({ field: { value, onChange } }) => (
                                    <div className="space-y-1.5">
                                        <label htmlFor="precio" className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                                            <CurrencyDollarIcon className="w-4 h-4 text-lime-400" />
                                            Precio por Noche
                                        </label>
                                        <NumberInput
                                            value={value}
                                            onChange={(val) => onChange(Number(val))}
                                            aria-label='precio'
                                            required
                                            isClearable
                                            name='precio'
                                            placeholder="Ej. 150"
                                            min={1}
                                            max={99999999}
                                            errorMessage={errors.precio?.message}
                                            classNames={{
                                                inputWrapper: "bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500/80 rounded-xl transition-all duration-200 shadow-inner",
                                                input: "text-white placeholder:text-zinc-500 font-medium text-sm px-1",
                                                clearButton: "text-red-400 hover:text-red-300",
                                            }}
                                        />
                                        {errors.precio?.message && (
                                            <p className="text-xs text-red-400 font-medium pl-1">{errors.precio.message}</p>
                                        )}
                                    </div>
                                )}
                            />
                        </div>

                        {/* Descripción (Textarea) */}
                        <Controller
                            name='descripcion'
                            control={control}
                            render={({ field }) => (
                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label htmlFor="descripcion" className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                                            <DocumentTextIcon className="w-4 h-4 text-lime-400" />
                                            Descripción
                                        </label>
                                        <span className="text-[10px] text-zinc-400 font-mono">
                                            {field.value?.length || 0}/255
                                        </span>
                                    </div>
                                    <Textarea
                                        {...field}
                                        isInvalid={!!errors.descripcion}
                                        aria-label="Descripción"
                                        placeholder="Escribe detalles sobre la habitación (vista exterior, tipo de cama, espacio balcón, observaciones adicionales...)"
                                        name="descripcion"
                                        maxLength={255}
                                        minRows={3}
                                        maxRows={6}
                                        classNames={{
                                            inputWrapper: "bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500/80 rounded-2xl transition-all duration-200 shadow-inner",
                                            input: "text-white placeholder:text-zinc-500 font-medium text-sm px-1 py-1.5",
                                        }}
                                    />
                                    {errors.descripcion?.message && (
                                        <p className="text-xs text-red-400 font-medium pl-1">{errors.descripcion.message}</p>
                                    )}
                                </div>
                            )}
                        />
                    </div>

                    {/* Section 4: Amenidades */}
                    <div className="space-y-2 pt-2 border-t border-zinc-800/60">
                        <label className="flex items-center justify-between text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                            <span className="flex items-center gap-1.5">
                                <SparklesIcon className="w-4 h-4 text-lime-400" />
                                Amenidades Incluidas
                            </span>
                            <span className="text-[10px] text-zinc-500 normal-case font-normal">Selecciona al menos una</span>
                        </label>
                        <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-2xl p-4">
                            <Controller
                                name='amenities'
                                control={control}
                                render={({ field: { value, onChange } }) => (
                                    <CheckboxGroup
                                        className="gap-2"
                                        orientation="horizontal"
                                        value={value}
                                        onChange={(val) => {
                                            setGroupSelected(val);
                                            onChange(val);
                                        }}
                                        errorMessage={errors.amenities?.message}
                                    >
                                        <div className="flex flex-wrap gap-2">
                                            {amenities.map((amenity) => (
                                                <CustomCheckbox key={amenity.id} value={amenity.id}>
                                                    {amenity.nombre}
                                                </CustomCheckbox>
                                            ))}
                                        </div>
                                    </CheckboxGroup>
                                )}
                            />
                            {errors.amenities?.message && (
                                <p className="mt-2 text-xs text-red-400 font-medium pl-1">{errors.amenities.message}</p>
                            )}
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-lime-500 to-teal-400 hover:from-lime-400 hover:to-teal-300 active:scale-[0.99] text-zinc-950 font-bold text-sm sm:text-base shadow-lg shadow-lime-500/20 hover:shadow-lime-500/35 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading ? (
                                <>
                                    <ArrowPathIcon className="w-5 h-5 animate-spin text-zinc-950" />
                                    <span>Guardando...</span>
                                </>
                            ) : (
                                <>
                                    <CheckCircleIcon className="w-5 h-5 text-zinc-950" />
                                    <span>{editMode ? 'Actualizar Habitación' : 'Crear Habitación'}</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>

            {/* Modal de Habitaciones Creadas */}
            <Modal
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                backdrop="blur"
                size="lg"
                classNames={{
                    base: "bg-zinc-950/95 border border-zinc-800 text-white rounded-3xl shadow-2xl backdrop-blur-2xl max-w-xl my-auto",
                    header: "border-b border-zinc-800/80 pb-4 pt-6 px-6",
                    body: "py-5 px-6 max-h-[60vh] overflow-y-auto space-y-4",
                    footer: "border-t border-zinc-800/80 py-4 px-6",
                    closeButton: "hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors top-4 right-4",
                }}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 rounded-2xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
                                        <BuildingOfficeIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                                            Habitaciones Registradas
                                        </h3>
                                        <p className="text-xs text-zinc-400 font-normal mt-0.5">
                                            Listado de habitaciones existentes para guía en la numeración consecutiva.
                                        </p>
                                    </div>
                                </div>
                            </ModalHeader>

                            <ModalBody>
                                {/* Quick Search Bar */}
                                {habitacionesCreadas && habitacionesCreadas.length > 0 && (
                                    <div className="relative">
                                        <Input
                                            value={searchQuery}
                                            onChange={(e) => setSearchQuery(e.target.value)}
                                            placeholder="Buscar por número, piso o categoría..."
                                            size="sm"
                                            isClearable
                                            onClear={() => setSearchQuery('')}
                                            startContent={<MagnifyingGlassIcon className="w-4 h-4 text-zinc-400" />}
                                            classNames={{
                                                inputWrapper: "bg-zinc-900/90 border border-zinc-800 focus-within:!border-lime-500/80 rounded-xl transition-all",
                                                input: "text-white text-xs placeholder:text-zinc-500",
                                            }}
                                        />
                                    </div>
                                )}

                                {/* Content Body */}
                                {filteredHabitaciones.length > 0 ? (
                                    <div className="space-y-3.5">
                                        {/* Reference Banner */}
                                        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-lime-500/10 border border-lime-500/20 text-xs">
                                            <span className="text-zinc-300 font-medium flex items-center gap-1.5">
                                                <InformationCircleIcon className="w-4 h-4 text-lime-400 shrink-0" />
                                                Mayor número registrado:
                                            </span>
                                            <span className="font-bold text-lime-400 text-sm bg-lime-500/20 px-2.5 py-0.5 rounded-lg border border-lime-500/30">
                                                #{maxRoomNumber}
                                            </span>
                                        </div>

                                        {/* Room Cards Grid */}
                                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                            {filteredHabitaciones.map((room) => (
                                                <div
                                                    key={room.id}
                                                    className="p-3 rounded-2xl bg-zinc-900/80 border border-zinc-800/90 hover:border-lime-500/40 hover:bg-zinc-900 transition-all duration-200 flex flex-col justify-between space-y-2 group shadow-sm"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-base font-extrabold text-white group-hover:text-lime-400 transition-colors">
                                                            #{room.numero}
                                                        </span>
                                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-800/90 text-zinc-300 border border-zinc-700/80">
                                                            Nivel {room.nivel}
                                                        </span>
                                                    </div>
                                                    <div className="flex flex-col text-[11px] text-zinc-400 space-y-0.5">
                                                        <span className="truncate font-medium text-zinc-200">
                                                            {room.tipoHabitacion?.nombre ?? 'Habitación'}
                                                        </span>
                                                        <span className="text-[10px] text-zinc-500">
                                                            S/ {room.precio} • {room.capacidad ?? 1} pers.
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="py-10 text-center space-y-3">
                                        <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-500">
                                            <HashtagIcon className="w-6 h-6 text-zinc-400" />
                                        </div>
                                        <p className="text-sm font-semibold text-zinc-300">
                                            {searchQuery ? 'No hay coincidencia para la búsqueda.' : 'No hay habitaciones registradas aún.'}
                                        </p>
                                        <p className="text-xs text-zinc-500 max-w-xs mx-auto">
                                            {searchQuery ? 'Intenta buscando otro número o piso.' : 'Esta será la primera habitación creada en el hotel.'}
                                        </p>
                                    </div>
                                )}
                            </ModalBody>

                            <ModalFooter className="flex items-center justify-between">
                                <span className="text-xs text-zinc-500">
                                    Total: {filteredHabitaciones.length} de {habitacionesCreadas?.length || 0} habitaciones
                                </span>
                                <Button
                                    onClick={onClose}
                                    className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs font-semibold px-5 py-2 rounded-xl transition-all cursor-pointer"
                                >
                                    Cerrar
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
        </>
    );
};

export default FormNewHabitacion;
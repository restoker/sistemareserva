'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import {
    addToast,
    CheckboxGroup,
    NumberInput,
    Select,
    SelectItem,
    Textarea,
    cn,
} from '@heroui/react';
import {
    ArrowLeftIcon,
    ArrowPathIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { useAction } from 'next-safe-action/hooks';
import { crearHabitacionSchema } from '@/types/crear-habitacion-schema';
import { createHabitacionAction } from '@/server/actions/create-habitacion-action';
import { getHabitacionAction } from '@/server/actions/get-habitacion-actiom';
import formatPrice from '@/lib/format-price';
import { CustomCheckbox } from './CustomCheckbox';
import Loader from './Loader';

export interface CategoriaHabitacion {
    id: string;
    nombre: string;
    imagen?: string | null;
}

export interface AmenitiesHabitacion {
    id: string;
    nombre: string;
    imagen?: string | null;
}

export interface HabitacionItemReference {
    id: string;
    numero: number;
    nivel: number;
    precio: number;
    capacidad?: number | null;
    tipoHabitacion?: {
        nombre: string;
    } | null;
}

interface FormNewHabitacionProps {
    nivel: number;
    categorias: CategoriaHabitacion[];
    amenities: AmenitiesHabitacion[];
    habitacionesCreadas?: HabitacionItemReference[];
}

export default function FormNewHabitacion({
    nivel,
    categorias,
    amenities,
    habitacionesCreadas = [],
}: FormNewHabitacionProps) {
    const searchParams = useSearchParams();
    const editMode = searchParams.get('id');
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [inspectedRoom, setInspectedRoom] = useState<HabitacionItemReference | null>(null);

    // Levels configuration
    const totalNiveles = Math.max(1, nivel);
    const niveles = useMemo(() => {
        return Array.from({ length: totalNiveles }, (_, i) => ({
            key: String(i + 1),
            label: `Nivel ${i + 1}`,
        }));
    }, [totalNiveles]);

    const { execute } = useAction(createHabitacionAction, {
        onSuccess: ({ data }) => {
            setLoading(false);
            if (data?.ok) {
                addToast({
                    title: 'Éxito',
                    description: editMode
                        ? 'La habitación se ha actualizado correctamente'
                        : 'La habitación se ha registrado correctamente',
                    color: 'success',
                    timeout: 2500,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                });
                router.push('/dashboard/habitacion');
            } else {
                addToast({
                    title: 'Error',
                    description: data?.msg || 'Error al guardar la habitación',
                    color: 'danger',
                    timeout: 2500,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                });
            }
        },
        onError: () => {
            setLoading(false);
            addToast({
                title: 'Error de conexión',
                description: 'No se pudo procesar la solicitud en el servidor',
                color: 'danger',
                timeout: 2500,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
            });
        },
    });

    const {
        handleSubmit,
        control,
        formState: { errors },
        setValue,
        watch,
    } = useForm<z.infer<typeof crearHabitacionSchema>>({
        mode: 'onChange',
        resolver: zodResolver(crearHabitacionSchema),
        defaultValues: {
            numero: 0,
            nivel: '1',
            categoria: categorias[0]?.id || '',
            precio: 100,
            capacidad: 2,
            amenities: [],
            descripcion: '',
        },
    });

    const currentNumero = watch('numero');
    const currentNivel = watch('nivel');
    const currentAmenities = watch('amenities') || [];
    const currentDescripcion = watch('descripcion') || '';

    // Load room data in edit mode
    useEffect(() => {
        if (!editMode) return;

        let isMounted = true;
        const fetchHabitacion = async () => {
            setLoading(true);
            const res = await getHabitacionAction(editMode);
            if (!isMounted) return;
            setLoading(false);

            if (!res.ok || !res.data) {
                addToast({
                    title: 'Error',
                    description: res.msg || 'Habitación no encontrada',
                    timeout: 2000,
                    variant: 'bordered',
                    color: 'danger',
                });
                router.push('/dashboard/habitacion');
                return;
            }

            const hab = res.data;
            setValue('numero', hab.numero, { shouldValidate: true });
            setValue('nivel', String(hab.nivel), { shouldValidate: true });
            setValue('categoria', hab.idTipo, { shouldValidate: true });
            setValue('descripcion', hab.descripcion ?? '', { shouldValidate: true });
            setValue('precio', hab.precio, { shouldValidate: true });
            setValue('amenities', hab.amenities || [], { shouldValidate: true });
            setValue('capacidad', hab.capacidad ?? 1, { shouldValidate: true });
            setValue('id', editMode);
        };

        fetchHabitacion();
        return () => {
            isMounted = false;
        };
    }, [editMode, setValue, router]);

    const onSubmit = (data: z.infer<typeof crearHabitacionSchema>) => {
        setLoading(true);
        execute(data);
    };

    // Duplicate room number check
    const duplicateConflict = useMemo(() => {
        if (!currentNumero || currentNumero <= 0) return null;
        return habitacionesCreadas.find(
            (h) => h.numero === Number(currentNumero) && h.id !== editMode
        );
    }, [currentNumero, habitacionesCreadas, editMode]);

    // Recommended next room number for selected floor
    const suggestedRoomNumber = useMemo(() => {
        const floorNum = Number(currentNivel || 1);
        const roomsInFloor = habitacionesCreadas.filter((h) => h.nivel === floorNum);
        if (roomsInFloor.length === 0) {
            return floorNum * 100 + 1;
        }
        const maxOnFloor = Math.max(...roomsInFloor.map((h) => h.numero));
        return maxOnFloor + 1;
    }, [currentNivel, habitacionesCreadas]);

    // Inventory metrics
    const inventoryStats = useMemo(() => {
        const total = habitacionesCreadas.length;
        const maxNum = total > 0 ? Math.max(...habitacionesCreadas.map((h) => h.numero)) : 0;
        const totalCapacidad = habitacionesCreadas.reduce((acc, h) => acc + (h.capacidad || 1), 0);
        const promedioTarifa =
            total > 0
                ? habitacionesCreadas.reduce((acc, h) => acc + Number(h.precio || 0), 0) / total
                : 0;

        return {
            total,
            maxNum,
            totalCapacidad,
            promedioTarifa,
        };
    }, [habitacionesCreadas]);

    // Group rooms by level for companion view
    const roomsByLevel = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        const grouped: Record<number, HabitacionItemReference[]> = {};

        for (let i = 1; i <= totalNiveles; i++) {
            grouped[i] = [];
        }

        habitacionesCreadas.forEach((room) => {
            const matchesSearch =
                !query ||
                String(room.numero).includes(query) ||
                String(room.nivel).includes(query) ||
                (room.tipoHabitacion?.nombre &&
                    room.tipoHabitacion.nombre.toLowerCase().includes(query));

            if (matchesSearch) {
                const lvl = room.nivel || 1;
                if (!grouped[lvl]) grouped[lvl] = [];
                grouped[lvl].push(room);
            }
        });

        Object.keys(grouped).forEach((key) => {
            grouped[Number(key)].sort((a, b) => a.numero - b.numero);
        });

        return grouped;
    }, [habitacionesCreadas, totalNiveles, searchQuery]);

    // Quick toggle all amenities
    const handleToggleAllAmenities = () => {
        if (currentAmenities.length === amenities.length) {
            setValue('amenities', [], { shouldValidate: true });
        } else {
            setValue(
                'amenities',
                amenities.map((a) => a.id),
                { shouldValidate: true }
            );
        }
    };

    return (
        <div className="w-full space-y-6 pb-12 font-sans">
            {loading && <Loader />}

            {/* 1. Header: Back link, Page Title and Contextual Status */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div className="space-y-2">
                    <Link
                        href="/dashboard/habitacion"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-400 hover:text-stone-200 transition-colors"
                    >
                        <ArrowLeftIcon className="w-3.5 h-3.5" />
                        <span>Volver a habitaciones</span>
                    </Link>

                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                            {editMode ? `Editar habitación #${currentNumero || ''}` : 'Nueva habitación'}
                        </h1>
                        <p className="mt-1 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                            {editMode
                                ? 'Modifique la numeración, nivel de piso, categoría, capacidad y tarifa de la unidad.'
                                : 'Configure las especificaciones principales y amenidades para dar de alta una habitación en el hotel.'}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                    <div className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 text-stone-300 text-xs font-medium inline-flex items-center gap-2">
                        <span
                            className={cn(
                                'size-2 rounded-full',
                                editMode ? 'bg-amber-400' : 'bg-emerald-400'
                            )}
                        />
                        <span>{editMode ? 'Modo edición' : 'Nueva alta'}</span>
                    </div>
                </div>
            </div>

            {/* 2. Main Studio Grid: Form (Col 1) and Inventory Companion (Col 2) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Form Column */}
                <div className="lg:col-span-7 xl:col-span-8">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                        <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 sm:p-7 space-y-7">
                            {/* Section 1: Ubicación & Numeración */}
                            <div className="space-y-4">
                                <div className="flex items-center justify-between border-b border-stone-800/60 pb-2">
                                    <span className="text-xs font-semibold text-stone-300">
                                        Identificación y ubicación
                                    </span>
                                    {suggestedRoomNumber && !editMode && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setValue('numero', suggestedRoomNumber, {
                                                    shouldValidate: true,
                                                })
                                            }
                                            className="text-xs text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                                        >
                                            Sugerir siguiente: #{suggestedRoomNumber}
                                        </button>
                                    )}
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Número */}
                                    <Controller
                                        name="numero"
                                        control={control}
                                        render={({ field: { value, onChange } }) => (
                                            <div className="space-y-1.5">
                                                <div className="flex items-center justify-between">
                                                    <label
                                                        htmlFor="numero"
                                                        className="text-xs font-medium text-stone-300"
                                                    >
                                                        Número de habitación
                                                        <span className="text-rose-400 ml-0.5">*</span>
                                                    </label>
                                                    {suggestedRoomNumber && !editMode && (
                                                        <button
                                                            type="button"
                                                            onClick={() => onChange(suggestedRoomNumber)}
                                                            className="text-xs text-stone-400 hover:text-stone-200 underline cursor-pointer"
                                                        >
                                                            Usar #{suggestedRoomNumber}
                                                        </button>
                                                    )}
                                                </div>

                                                <NumberInput
                                                    id="numero"
                                                    value={value || 0}
                                                    onChange={(val) => onChange(Number(val))}
                                                    required
                                                    aria-label="Número de Habitación"
                                                    placeholder="Ej. 101"
                                                    min={1}
                                                    maxValue={99999}
                                                    isInvalid={!!errors.numero || !!duplicateConflict}
                                                    errorMessage={errors.numero?.message}
                                                    classNames={{
                                                        inputWrapper: cn(
                                                            'bg-stone-950 border rounded-lg transition-colors shadow-none h-10',
                                                            duplicateConflict
                                                                ? 'border-amber-500/80 hover:border-amber-500'
                                                                : 'border-stone-800 hover:border-stone-700 focus-within:!border-stone-500'
                                                        ),
                                                        input: 'text-stone-100 placeholder:text-stone-500 tabular-nums text-xs font-medium px-2',
                                                    }}
                                                />

                                                {/* Duplicate Conflict Alert */}
                                                {duplicateConflict && (
                                                    <div className="flex items-start gap-1.5 p-2 rounded-md bg-amber-950/40 border border-amber-800/60 text-amber-300 text-xs">
                                                        <ExclamationTriangleIcon className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                                        <span>
                                                            El número #{duplicateConflict.numero} ya está registrado en{' '}
                                                            <strong>Nivel {duplicateConflict.nivel}</strong> (
                                                            {duplicateConflict.tipoHabitacion?.nombre || 'Habitación'}).
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    />

                                    {/* Nivel / Piso */}
                                    <Controller
                                        name="nivel"
                                        control={control}
                                        render={({ field }) => (
                                            <div className="space-y-1.5">
                                                <label
                                                    htmlFor="nivel"
                                                    className="text-xs font-medium text-stone-300"
                                                >
                                                    Nivel / Piso
                                                    <span className="text-rose-400 ml-0.5">*</span>
                                                </label>

                                                <Select
                                                    {...field}
                                                    id="nivel"
                                                    name="nivel"
                                                    required
                                                    aria-label="Nivel de Habitación"
                                                    items={niveles}
                                                    placeholder="Seleccione el piso"
                                                    errorMessage={errors.nivel?.message}
                                                    isInvalid={!!errors.nivel}
                                                    classNames={{
                                                        trigger:
                                                            'bg-stone-950 border border-stone-800 hover:border-stone-700 focus:!border-stone-500 rounded-lg transition-colors shadow-none text-stone-100 h-10',
                                                        value: 'text-stone-100 text-xs font-medium',
                                                        popoverContent:
                                                            'bg-stone-950 border border-stone-800 text-stone-100 rounded-lg',
                                                    }}
                                                    selectedKeys={field.value ? [field.value] : []}
                                                    onSelectionChange={(keys) => {
                                                        const selected = Array.from(keys)[0];
                                                        if (selected) field.onChange(String(selected));
                                                    }}
                                                >
                                                    {(item) => (
                                                        <SelectItem
                                                            key={item.key}
                                                            className="text-stone-200 hover:bg-stone-900 rounded-md text-xs"
                                                        >
                                                            {item.label}
                                                        </SelectItem>
                                                    )}
                                                </Select>

                                                <p className="text-xs text-stone-500">
                                                    {(roomsByLevel[Number(field.value)] || []).length} habitaciones
                                                    registradas en este nivel.
                                                </p>
                                            </div>
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Section 2: Clasificación & Capacidad & Tarifa */}
                            <div className="space-y-4">
                                <div className="border-b border-stone-800/60 pb-2">
                                    <span className="text-xs font-semibold text-stone-300">
                                        Clasificación, capacidad y tarifa
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {/* Categoría */}
                                    <Controller
                                        name="categoria"
                                        control={control}
                                        render={({ field }) => (
                                            <div className="space-y-1.5 sm:col-span-1">
                                                <label
                                                    htmlFor="categoria"
                                                    className="text-xs font-medium text-stone-300"
                                                >
                                                    Categoría
                                                    <span className="text-rose-400 ml-0.5">*</span>
                                                </label>

                                                <Select
                                                    {...field}
                                                    id="categoria"
                                                    name="categoria"
                                                    required
                                                    aria-label="Categoría de Habitación"
                                                    items={categorias}
                                                    placeholder="Seleccione categoría"
                                                    errorMessage={errors.categoria?.message}
                                                    isInvalid={!!errors.categoria}
                                                    classNames={{
                                                        trigger:
                                                            'bg-stone-950 border border-stone-800 hover:border-stone-700 focus:!border-stone-500 rounded-lg transition-colors shadow-none text-stone-100 h-10',
                                                        value: 'text-stone-100 text-xs font-medium truncate',
                                                        popoverContent:
                                                            'bg-stone-950 border border-stone-800 text-stone-100 rounded-lg',
                                                    }}
                                                    selectedKeys={field.value ? [field.value] : []}
                                                    onSelectionChange={(keys) => {
                                                        const selected = Array.from(keys)[0];
                                                        if (selected) field.onChange(String(selected));
                                                    }}
                                                >
                                                    {(cat) => (
                                                        <SelectItem
                                                            key={cat.id}
                                                            className="text-stone-200 hover:bg-stone-900 rounded-md text-xs"
                                                        >
                                                            {cat.nombre}
                                                        </SelectItem>
                                                    )}
                                                </Select>
                                            </div>
                                        )}
                                    />

                                    {/* Capacidad */}
                                    <Controller
                                        name="capacidad"
                                        control={control}
                                        render={({ field: { value, onChange } }) => (
                                            <div className="space-y-1.5 sm:col-span-1">
                                                <label
                                                    htmlFor="capacidad"
                                                    className="text-xs font-medium text-stone-300"
                                                >
                                                    Capacidad (personas)
                                                    <span className="text-rose-400 ml-0.5">*</span>
                                                </label>

                                                <NumberInput
                                                    id="capacidad"
                                                    value={value ?? 1}
                                                    onChange={(val) => onChange(Number(val))}
                                                    required
                                                    aria-label="Capacidad de Huéspedes"
                                                    placeholder="Ej. 2"
                                                    min={1}
                                                    maxValue={50}
                                                    isInvalid={!!errors.capacidad}
                                                    errorMessage={errors.capacidad?.message}
                                                    classNames={{
                                                        inputWrapper:
                                                            'bg-stone-950 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-lg transition-colors shadow-none h-10',
                                                        input: 'text-stone-100 placeholder:text-stone-500 tabular-nums text-xs font-medium px-2',
                                                    }}
                                                />
                                            </div>
                                        )}
                                    />

                                    {/* Precio por noche */}
                                    <Controller
                                        name="precio"
                                        control={control}
                                        render={({ field: { value, onChange } }) => (
                                            <div className="space-y-1.5 sm:col-span-1">
                                                <div className="flex items-center justify-between">
                                                    <label
                                                        htmlFor="precio"
                                                        className="text-xs font-medium text-stone-300"
                                                    >
                                                        Tarifa por noche (S/)
                                                        <span className="text-rose-400 ml-0.5">*</span>
                                                    </label>
                                                    {value > 0 && (
                                                        <span className="text-xs tabular-nums text-emerald-400">
                                                            {formatPrice(value)}
                                                        </span>
                                                    )}
                                                </div>

                                                <NumberInput
                                                    id="precio"
                                                    value={value || 0}
                                                    onChange={(val) => onChange(Number(val))}
                                                    required
                                                    aria-label="Precio por Noche"
                                                    placeholder="Ej. 120"
                                                    min={1}
                                                    maxValue={999999}
                                                    isInvalid={!!errors.precio}
                                                    errorMessage={errors.precio?.message}
                                                    classNames={{
                                                        inputWrapper:
                                                            'bg-stone-950 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-lg transition-colors shadow-none h-10',
                                                        input: 'text-stone-100 placeholder:text-stone-500 tabular-nums text-xs font-medium px-2',
                                                    }}
                                                />
                                            </div>
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Section 3: Amenidades y Servicios */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between border-b border-stone-800/60 pb-2">
                                    <span className="text-xs font-semibold text-stone-300">
                                        Amenidades y comodidades
                                    </span>
                                    <div className="flex items-center gap-3 text-xs">
                                        <span className="text-stone-400 tabular-nums text-xs">
                                            {currentAmenities.length} de {amenities.length} seleccionadas
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleToggleAllAmenities}
                                            className="text-emerald-400 hover:text-emerald-300 transition-colors text-xs cursor-pointer"
                                        >
                                            {currentAmenities.length === amenities.length
                                                ? 'Desmarcar todas'
                                                : 'Seleccionar todas'}
                                        </button>
                                    </div>
                                </div>

                                <div className="rounded-lg border border-stone-800/80 bg-stone-950/60 p-4">
                                    <Controller
                                        name="amenities"
                                        control={control}
                                        render={({ field: { value, onChange } }) => (
                                            <CheckboxGroup
                                                aria-label="Seleccionar amenidades"
                                                orientation="horizontal"
                                                value={value || []}
                                                onChange={onChange}
                                                errorMessage={errors.amenities?.message}
                                                isInvalid={!!errors.amenities}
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
                                        <p className="mt-2 text-xs text-rose-400 font-medium">
                                            {errors.amenities.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            {/* Section 4: Descripción / Notas */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between border-b border-stone-800/60 pb-2">
                                    <span className="text-xs font-semibold text-stone-300">
                                        Descripción y observaciones
                                    </span>
                                    <span className="text-xs text-stone-500 tabular-nums">
                                        {currentDescripcion.length} / 255
                                    </span>
                                </div>

                                <Controller
                                    name="descripcion"
                                    control={control}
                                    render={({ field }) => (
                                        <Textarea
                                            {...field}
                                            id="descripcion"
                                            aria-label="Descripción de la habitación"
                                            placeholder="Detalles sobre vista exterior, tipo de camas, balcón u observaciones para recepción..."
                                            maxLength={255}
                                            minRows={3}
                                            maxRows={5}
                                            isInvalid={!!errors.descripcion}
                                            errorMessage={errors.descripcion?.message}
                                            classNames={{
                                                inputWrapper:
                                                    'bg-stone-950 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-lg transition-colors shadow-none',
                                                input: 'text-stone-100 placeholder:text-stone-500 text-xs leading-relaxed',
                                            }}
                                        />
                                    )}
                                />
                            </div>

                            {/* Section 5: Acciones del Formulario */}
                            <div className="border-t border-stone-800/80 pt-5 flex items-center justify-between gap-4">
                                <Link
                                    href="/dashboard/habitacion"
                                    className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors"
                                >
                                    Cancelar
                                </Link>

                                <button
                                    type="submit"
                                    disabled={loading || !!duplicateConflict}
                                    className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white font-medium text-xs sm:text-sm transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {loading ? (
                                        <>
                                            <ArrowPathIcon className="w-4 h-4 animate-spin text-white" />
                                            <span>
                                                {editMode ? 'Actualizando habitación...' : 'Guardando habitación...'}
                                            </span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircleIcon className="w-4 h-4 text-white" />
                                            <span>
                                                {editMode ? 'Guardar cambios' : 'Registrar habitación'}
                                            </span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                </div>

                {/* Companion Panel: Live Hotel Inventory & Floor Map */}
                <div className="lg:col-span-5 xl:col-span-4 space-y-6">
                    {/* Panel 1: Key Inventory Metrics Strip (Divided hairline metrics) */}
                    <div className="grid grid-cols-2 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                        {/* Metric 1: Total Registradas */}
                        <div className="bg-stone-900/90 p-4 flex flex-col justify-between">
                            <span className="text-xs font-medium text-stone-400">
                                Total registradas
                            </span>
                            <div className="mt-2 flex items-baseline gap-1.5">
                                <span className="text-2xl font-bold text-white tracking-tight tabular-nums">
                                    {inventoryStats.total}
                                </span>
                                <span className="text-xs text-stone-400">habs.</span>
                            </div>
                            <span className="mt-2 text-xs text-stone-500 tabular-nums">
                                {inventoryStats.totalCapacidad} plazas totales
                            </span>
                        </div>

                        {/* Metric 2: Pisos Activos */}
                        <div className="bg-stone-900/90 p-4 flex flex-col justify-between">
                            <span className="text-xs font-medium text-stone-400">
                                Pisos del hotel
                            </span>
                            <div className="mt-2 flex items-baseline gap-1.5">
                                <span className="text-2xl font-semibold text-stone-100 tracking-tight tabular-nums">
                                    {totalNiveles}
                                </span>
                                <span className="text-xs text-stone-400">niveles</span>
                            </div>
                            <span className="mt-2 text-xs text-stone-500">
                                {categorias.length} categorías activas
                            </span>
                        </div>

                        {/* Metric 3: Tarifa Promedio */}
                        <div className="bg-stone-900/90 p-4 flex flex-col justify-between">
                            <span className="text-xs font-medium text-stone-400">
                                Tarifa promedio
                            </span>
                            <div className="mt-2 flex items-baseline gap-1.5">
                                <span className="text-xl font-semibold text-stone-100 tracking-tight tabular-nums">
                                    {formatPrice(inventoryStats.promedioTarifa)}
                                </span>
                            </div>
                            <span className="mt-2 text-xs text-stone-500">
                                Por noche de estadía
                            </span>
                        </div>

                        {/* Metric 4: Mayor Número */}
                        <div className="bg-stone-900/90 p-4 flex flex-col justify-between">
                            <span className="text-xs font-medium text-stone-400">
                                Mayor número
                            </span>
                            <div className="mt-2 flex items-baseline gap-1.5">
                                <span className="text-xl font-semibold text-stone-100 tracking-tight tabular-nums">
                                    {inventoryStats.maxNum > 0 ? `#${inventoryStats.maxNum}` : '-'}
                                </span>
                            </div>
                            <span className="mt-2 text-xs text-stone-500">
                                Referencia consecutiva
                            </span>
                        </div>
                    </div>

                    {/* Panel 2: Distribución de Habitaciones por Nivel */}
                    <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4 sm:p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
                            <div>
                                <h2 className="text-sm font-semibold text-stone-200">
                                    Distribución por pisos
                                </h2>
                                <p className="text-xs text-stone-500 mt-0.5">
                                    Inventario existente para verificar consecutividad
                                </p>
                            </div>
                            <span className="text-xs tabular-nums text-stone-400 bg-stone-950 px-2 py-0.5 rounded border border-stone-800">
                                {habitacionesCreadas.length} habs
                            </span>
                        </div>

                        {/* Quick Search */}
                        <div className="relative">
                            <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-500" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Filtrar por número o categoría..."
                                className="w-full h-8 pl-8 pr-7 bg-stone-950 border border-stone-800 hover:border-stone-700 focus:border-stone-600 rounded-md text-xs text-stone-100 placeholder:text-stone-500 focus:outline-hidden transition-colors"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-stone-500 hover:text-stone-300"
                                >
                                    <XMarkIcon className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Inspected Room Preview (If user clicked a room) */}
                        {inspectedRoom && (
                            <div className="p-3 rounded-lg bg-stone-950 border border-stone-800 space-y-1 relative">
                                <button
                                    type="button"
                                    onClick={() => setInspectedRoom(null)}
                                    className="absolute top-2.5 right-2.5 text-stone-500 hover:text-stone-300"
                                    aria-label="Cerrar detalle"
                                >
                                    <XMarkIcon className="w-3.5 h-3.5" />
                                </button>
                                <div className="flex items-center gap-2">
                                    <span className="tabular-nums font-bold text-xs text-stone-100">
                                        Habitación #{inspectedRoom.numero}
                                    </span>
                                    <span className="text-xs text-stone-400 bg-stone-900 px-1.5 py-0.5 rounded border border-stone-800">
                                        Nivel {inspectedRoom.nivel}
                                    </span>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-stone-400">
                                    <span>{inspectedRoom.tipoHabitacion?.nombre || 'Habitación'}</span>
                                    <span>•</span>
                                    <span className="tabular-nums text-emerald-400">
                                        {formatPrice(inspectedRoom.precio)}
                                    </span>
                                    <span>•</span>
                                    <span>{inspectedRoom.capacidad || 1} pers.</span>
                                </div>
                            </div>
                        )}

                        {/* Floor-by-floor listing */}
                        <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                            {Array.from({ length: totalNiveles }, (_, i) => i + 1).map((lvl) => {
                                const roomsOnFloor = roomsByLevel[lvl] || [];
                                const isCurrentSelectedLevel = Number(currentNivel) === lvl;

                                return (
                                    <div
                                        key={lvl}
                                        className={cn(
                                            'p-3 rounded-lg border transition-colors',
                                            isCurrentSelectedLevel
                                                ? 'bg-stone-950 border-stone-700/80'
                                                : 'bg-stone-950/60 border-stone-800/80'
                                        )}
                                    >
                                        <div className="flex items-center justify-between mb-2">
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs font-semibold text-stone-200">
                                                    Nivel {lvl}
                                                </span>
                                                {isCurrentSelectedLevel && (
                                                    <span className="text-xs px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800/70">
                                                        Nivel en formulario
                                                    </span>
                                                )}
                                            </div>
                                            <span className="text-xs text-stone-500 tabular-nums">
                                                {roomsOnFloor.length}{' '}
                                                {roomsOnFloor.length === 1 ? 'hab.' : 'habs.'}
                                            </span>
                                        </div>

                                        {roomsOnFloor.length === 0 ? (
                                            <p className="text-xs text-stone-500 italic py-1">
                                                Sin habitaciones en este piso
                                            </p>
                                        ) : (
                                            <div className="flex flex-wrap gap-1.5">
                                                {roomsOnFloor.map((room) => {
                                                    const isBeingEdited = editMode === room.id;
                                                    const isInspected = inspectedRoom?.id === room.id;

                                                    return (
                                                        <button
                                                            key={room.id}
                                                            type="button"
                                                            onClick={() => setInspectedRoom(room)}
                                                            title={`Habitación #${room.numero} • ${
                                                                room.tipoHabitacion?.nombre || ''
                                                            } • ${formatPrice(room.precio)}`}
                                                            className={cn(
                                                                'px-2 py-1 rounded text-xs tabular-nums font-medium transition-colors cursor-pointer border',
                                                                isBeingEdited
                                                                    ? 'bg-amber-950/70 border-amber-800 text-amber-300'
                                                                    : isInspected
                                                                    ? 'bg-stone-800 border-stone-600 text-stone-100'
                                                                    : 'bg-stone-900 border-stone-800/90 text-stone-300 hover:border-stone-700 hover:text-white'
                                                            )}
                                                        >
                                                            #{room.numero}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

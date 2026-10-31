'use client';

import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import z from 'zod';
import { useAction } from 'next-safe-action/hooks';
import { addToast } from '@heroui/react';

import {
    BuildingOfficeIcon,
    ChevronLeftIcon,
    PhotoIcon,
    CheckIcon,
    XMarkIcon,
    ArrowUpTrayIcon,
    ExclamationTriangleIcon,
    CheckCircleIcon,
    InformationCircleIcon,
    MagnifyingGlassIcon,
    ArrowPathIcon,
    TagIcon,
} from '@heroicons/react/24/outline';

import { crearTipoHabitacionAction } from '@/server/actions/crear-tipo-habitacion-action';
import { getTipoHabitacionAction } from '@/server/actions/get-tipo-habitacion-action';
import { crearTipoHabitacionSchema } from '@/types/crear-tipo-habitacion-schema';
import { TipoHabitacion } from '@/interfaces';


interface FormNewCategoriaProps {
    categorias: TipoHabitacion[];
}

export default function FormNewCategoria({ categorias = [] }: FormNewCategoriaProps) {
    const searchParams = useSearchParams();
    const router = useRouter();
    const containerRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [loadingCategoria, setLoadingCategoria] = useState(false);
    const [image, setImage] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [searchFilter, setSearchFilter] = useState('');

    const editMode = searchParams.get('id');

    const {
        register,
        handleSubmit,
        control,
        formState: { errors },
        reset,
        setValue,
        watch,
    } = useForm<z.infer<typeof crearTipoHabitacionSchema>>({
        resolver: zodResolver(crearTipoHabitacionSchema),
        defaultValues: {
            nombre: '',
            imagen: undefined,
        },
    });

    const watchNombre = watch('nombre');
    const watchNombreTrimmed = watchNombre?.trim().toLowerCase() || '';

    // Deterministic duplicate category detection
    const duplicateCategory = useMemo(() => {
        if (!watchNombreTrimmed) return null;
        return categorias.find(
            (cat) => cat.nombre.trim().toLowerCase() === watchNombreTrimmed && cat.id !== editMode
        );
    }, [watchNombreTrimmed, categorias, editMode]);

    // Load existing category when in edit mode
    const loadCategoryData = useCallback(async () => {
        if (!editMode) return;
        setLoadingCategoria(true);
        const { ok, data: tipoHabitacion, msg } = await getTipoHabitacionAction(editMode);
        setLoadingCategoria(false);

        if (!ok) {
            addToast({
                title: 'Error al consultar',
                description: msg || 'No se pudo cargar la información de la categoría',
                timeout: 3000,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
                color: 'danger',
            });
            router.push('/dashboard/habitacion/categorias');
            return;
        }

        if (tipoHabitacion) {
            setValue('nombre', tipoHabitacion.nombre);
            if (tipoHabitacion.imagen) {
                setImage(tipoHabitacion.imagen);
            }
            setValue('id', editMode);
        }
    }, [editMode, router, setValue]);

    useEffect(() => {
        loadCategoryData();
    }, [loadCategoryData]);

    // Server Action execution
    const { execute, status } = useAction(crearTipoHabitacionAction, {
        onSuccess: ({ data }) => {
            if (data?.ok) {
                addToast({
                    title: 'Operación exitosa',
                    description: data.msg,
                    timeout: 2500,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                    color: 'success',
                });
                setImage(null);
                reset();
                router.push('/dashboard/habitacion/categorias');
            } else {
                addToast({
                    title: 'No se pudo completar',
                    description: data?.msg || 'Ocurrió un error al procesar la categoría',
                    timeout: 3500,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                    color: 'danger',
                });
            }
        },
        onError: ({ error }) => {
            addToast({
                title: 'Error de servidor',
                description: error.serverError || 'Ocurrió un error inesperado al procesar la solicitud',
                timeout: 3500,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
                color: 'danger',
            });
        },
    });

    const handleFilePreview = (file?: File) => {
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result;
                if (result) {
                    setImage(result.toString());
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            setValue('imagen', files, { shouldValidate: true });
            handleFilePreview(files[0]);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            if (fileInputRef.current) {
                fileInputRef.current.files = files;
            }
            setValue('imagen', files, { shouldValidate: true });
            handleFilePreview(files[0]);
        }
    };

    const handleRemoveImage = () => {
        setImage(null);
        setValue('imagen', undefined, { shouldValidate: true });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const onSubmit = (data: z.infer<typeof crearTipoHabitacionSchema>) => {
        if (duplicateCategory) {
            addToast({
                title: 'Nombre Duplicado',
                description: `Ya existe una categoría denominada "${duplicateCategory.nombre}".`,
                timeout: 3500,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
                color: 'warning',
            });
            return;
        }
        execute(data);
    };

    // Filter existing categories for reference list
    const filteredCategorias = useMemo(() => {
        if (!searchFilter.trim()) return categorias;
        const q = searchFilter.trim().toLowerCase();
        return categorias.filter((c) => c.nombre.toLowerCase().includes(q));
    }, [categorias, searchFilter]);

    if (loadingCategoria) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[420px] w-full gap-3 py-16">
                <div className="size-11 rounded-lg border border-stone-800 bg-stone-900 flex items-center justify-center text-stone-400">
                    <ArrowPathIcon className="size-5 animate-spin text-stone-300" />
                </div>
                <div className="text-center">
                    <p className="text-sm font-semibold text-stone-200">
                        Cargando tipología de habitación...
                    </p>
                    <p className="text-xs text-stone-500 mt-0.5">
                        Consultando registro en el catálogo maestro
                    </p>
                </div>
            </div>
        );
    }

    const isSubmitting = status === 'executing';

    return (
        <div ref={containerRef} className="w-full space-y-6 pb-12 font-sans">
            {/* 1. Header: Page Title and Navigation Scope */}
            <div className="gsap-fade-in flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        {editMode ? 'Editar Categoría de Habitación' : 'Nueva Categoría de Habitación'}
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        {editMode
                            ? 'Actualiza el nombre oficial y la fotografía de catálogo para esta tipología de hospedaje.'
                            : 'Define una nueva tipología de habitación en el catálogo maestro para clasificar el inventario y asignar tarifas.'}
                    </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/habitacion/categorias')}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                        <ChevronLeftIcon className="w-4 h-4 text-stone-400" />
                        <span>Volver al catálogo</span>
                    </button>
                </div>
            </div>

            {/* 2. Key Operational Context Strip */}
            <div className="gsap-fade-in grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Categorías registradas */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Tipologías registradas
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums">
                            {categorias.length}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">categorías</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            en el catálogo maestro del hotel
                        </p>
                    </div>
                </div>

                {/* Metric 2: Modo de operación */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Modo de operación
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-lg sm:text-xl font-semibold text-stone-100 tracking-tight">
                            {editMode ? 'Edición de registro' : 'Alta de tipología'}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            {editMode ? `ID #${editMode.slice(-6)}` : 'Nueva entrada en catálogo'}
                        </p>
                    </div>
                </div>

                {/* Metric 3: Validación de unicidad de nombre */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Disponibilidad de nombre
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        {duplicateCategory ? (
                            <span className="text-base sm:text-lg font-semibold text-amber-400 tracking-tight flex items-center gap-1.5">
                                <ExclamationTriangleIcon className="w-4 h-4 text-amber-400 shrink-0" />
                                Conflicto detectado
                            </span>
                        ) : watchNombreTrimmed.length >= 3 ? (
                            <span className="text-base sm:text-lg font-semibold text-emerald-400 tracking-tight flex items-center gap-1.5">
                                <CheckCircleIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                                Nombre disponible
                            </span>
                        ) : (
                            <span className="text-base sm:text-lg font-medium text-stone-400 tracking-tight">
                                Esperando entrada
                            </span>
                        )}
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            {duplicateCategory
                                ? `Coincide con "${duplicateCategory.nombre}"`
                                : watchNombreTrimmed.length >= 3
                                    ? 'Sin colisiones en el catálogo'
                                    : 'Mínimo 3 caracteres requeridos'}
                        </p>
                    </div>
                </div>

                {/* Metric 4: Fotografía de portada */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Fotografía de catálogo
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-lg sm:text-xl font-semibold text-stone-100 tracking-tight">
                            {image ? 'Fotografía cargada' : 'Sin imagen asignada'}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            {image ? 'Lista para almacenamiento' : 'Opcional (se asigna ícono)'}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Main Operational Work Surface (Form + Live Catalog Preview & Reference) */}
            <form onSubmit={handleSubmit(onSubmit)} className="gsap-fade-in grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT WORK SURFACE: FORM SPECIFICATIONS */}
                <div className="lg:col-span-7 space-y-6">
                    <div className="rounded-xl border border-stone-800 bg-stone-900/90 p-5 sm:p-6 space-y-6">
                        {/* Section Header */}
                        <div className="border-b border-stone-800/80 pb-4">
                            <h2 className="text-sm font-semibold text-stone-100">
                                Especificaciones de la Tipología
                            </h2>
                            <p className="mt-0.5 text-xs text-stone-400 leading-relaxed">
                                Ingresa la denominación oficial y carga la fotografía representativa para esta categoría de habitación.
                            </p>
                        </div>

                        {/* FIELD: Category Name */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <label htmlFor="nombre" className="text-xs font-semibold text-stone-200">
                                    Nombre de la Categoría <span className="text-rose-400">*</span>
                                </label>
                                <span className="text-[11px] text-stone-500 tabular-nums">
                                    {watchNombre ? watchNombre.length : 0} caracteres
                                </span>
                            </div>

                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-500">
                                    <TagIcon className="w-4 h-4" />
                                </div>
                                <Controller
                                    name="nombre"
                                    control={control}
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            id="nombre"
                                            type="text"
                                            autoComplete="off"
                                            placeholder="Ej: Matrimonial Estándar, Suite Ejecutiva, Doble Twin..."
                                            className={`h-10 w-full rounded-lg bg-stone-950 border pl-9 pr-3.5 text-sm text-stone-100 placeholder:text-stone-500 focus:outline-none transition-colors ${duplicateCategory
                                                ? 'border-amber-600 focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30'
                                                : errors.nombre
                                                    ? 'border-rose-600 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/30'
                                                    : 'border-stone-800 focus:border-stone-600 focus:ring-1 focus:ring-stone-600'
                                                }`}
                                        />
                                    )}
                                />
                            </div>

                            {/* Collision Warning Alert */}
                            {duplicateCategory && (
                                <div className="rounded-lg border border-amber-800/60 bg-amber-950/30 p-3.5 text-xs text-amber-200 flex items-start gap-3">
                                    <ExclamationTriangleIcon className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                    <div>
                                        <p className="font-semibold text-amber-300">Nombre ya registrado</p>
                                        <p className="mt-0.5 text-amber-200/90 leading-relaxed">
                                            Ya existe una categoría registrada como{' '}
                                            <span className="font-semibold text-white">
                                                &ldquo;{duplicateCategory.nombre}&rdquo;
                                            </span>
                                            . Por favor ingresa una denominación única para prevenir ambigüedades en reservas y tarifas.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {/* Zod Validation Error */}
                            {errors.nombre && !duplicateCategory && (
                                <p className="text-xs text-rose-400 flex items-center gap-1.5 mt-1.5">
                                    <ExclamationTriangleIcon className="w-3.5 h-3.5 shrink-0" />
                                    <span>{errors.nombre.message}</span>
                                </p>
                            )}
                        </div>

                        {/* FIELD: Image Dropzone */}
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <label className="text-xs font-semibold text-stone-200">
                                    Fotografía de Catálogo
                                </label>
                                <span className="text-[11px] text-stone-500">
                                    Opcional
                                </span>
                            </div>

                            <p className="text-xs text-stone-400 leading-relaxed">
                                Esta fotografía representará a la tipología en el inventario general, rack de recepción y comprobantes del sistema.
                            </p>

                            {!image ? (
                                <div
                                    onDragOver={(e) => {
                                        e.preventDefault();
                                        setIsDragging(true);
                                    }}
                                    onDragLeave={() => setIsDragging(false)}
                                    onDrop={handleDrop}
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`relative border border-dashed rounded-xl p-6 sm:p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${isDragging
                                        ? 'border-stone-400 bg-stone-900/90'
                                        : 'border-stone-800 bg-stone-950/40 hover:border-stone-700 hover:bg-stone-950/70'
                                        }`}
                                >
                                    <div className="size-10 rounded-lg border border-stone-800 bg-stone-900 flex items-center justify-center text-stone-400 mb-3">
                                        <ArrowUpTrayIcon className="w-5 h-5 text-stone-300" />
                                    </div>
                                    <p className="text-xs font-semibold text-stone-200">
                                        Arrastra una imagen aquí o{' '}
                                        <span className="text-stone-100 underline underline-offset-2">
                                            examina tus archivos
                                        </span>
                                    </p>
                                    <p className="text-[11px] text-stone-500 mt-1">
                                        Formatos compatibles: JPG, PNG o WEBP (hasta 4 MB)
                                    </p>
                                </div>
                            ) : (
                                <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="size-16 rounded-lg border border-stone-800 overflow-hidden bg-stone-950 shrink-0">
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={image}
                                                alt="Vista previa"
                                                className="w-full h-full object-cover"
                                            />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-stone-200 truncate">
                                                Fotografía seleccionada
                                            </p>
                                            <p className="text-[11px] text-stone-400 mt-0.5">
                                                Lista para asociarse al catálogo de tipologías
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="h-8 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                                        >
                                            Cambiar imagen
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleRemoveImage}
                                            className="h-8 px-2.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-rose-950/40 hover:border-rose-900/60 text-stone-400 hover:text-rose-400 text-xs font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                                            title="Quitar imagen"
                                        >
                                            <XMarkIcon className="w-4 h-4" />
                                            <span>Quitar</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Hidden actual file input */}
                            <input
                                {...register('imagen')}
                                id="file-upload"
                                ref={fileInputRef}
                                type="file"
                                className="sr-only"
                                accept="image/png, image/jpeg, image/webp, image/jpg"
                                onChange={handleFileInputChange}
                            />

                            {/* Image Error Alert */}
                            {errors.imagen && (
                                <p className="text-xs text-rose-400 flex items-center gap-1.5 mt-1.5">
                                    <ExclamationTriangleIcon className="w-3.5 h-3.5 shrink-0" />
                                    <span>{errors.imagen.message}</span>
                                </p>
                            )}
                        </div>

                        {/* Action Buttons Row */}
                        <div className="border-t border-stone-800/80 pt-5 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => router.push('/dashboard/habitacion/categorias')}
                                className="h-9 px-4 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs font-medium transition-colors cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                disabled={isSubmitting || !!duplicateCategory}
                                type="submit"
                                className="h-9 px-5 rounded-lg bg-stone-100 hover:bg-white text-stone-950 text-xs font-semibold shadow-xs transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                            >
                                {isSubmitting ? (
                                    <>
                                        <ArrowPathIcon className="w-4 h-4 animate-spin text-stone-950" />
                                        <span>Guardando categoría...</span>
                                    </>
                                ) : (
                                    <>
                                        <CheckIcon className="w-4 h-4 text-stone-950 stroke-2" />
                                        <span>{editMode ? 'Guardar Cambios' : 'Crear Categoría'}</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>

                {/* RIGHT WORK SURFACE: LIVE PREVIEW & EXISTING CATEGORIES */}
                <div className="lg:col-span-5 space-y-6">
                    {/* CARD 1: LIVE CATALOG PREVIEW (Exact match with TablaListTipoHabitacion) */}
                    <div className="rounded-xl border border-stone-800 bg-stone-900/90 p-5 space-y-4">
                        <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
                            <div>
                                <h2 className="text-sm font-semibold text-stone-100">
                                    Vista Previa en Catálogo
                                </h2>
                                <p className="text-[11px] text-stone-400">
                                    Representación en el catálogo maestro e inventario
                                </p>
                            </div>
                            <span className="text-[10px] text-stone-400 bg-stone-950 border border-stone-800 px-2 py-0.5 rounded">
                                En vivo
                            </span>
                        </div>

                        {/* The Mockup Card */}
                        <div className="rounded-xl border border-stone-800 bg-stone-900/60 overflow-hidden flex flex-col justify-between">
                            {/* Card Photo Header */}
                            <div className="relative h-44 w-full bg-stone-950 overflow-hidden border-b border-stone-800/80">
                                {image ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                        src={image}
                                        alt={watchNombre || 'Vista previa'}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center text-stone-600 gap-1.5">
                                        <PhotoIcon className="w-8 h-8 stroke-1 text-stone-600" />
                                        <span className="text-[11px] text-stone-500 font-medium">
                                            Sin fotografía asignada
                                        </span>
                                    </div>
                                )}

                                {/* Overlay Tag */}
                                <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-950/90 text-stone-200 border border-stone-800/90">
                                        Tipología de Hospedaje
                                    </span>
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-stone-950/90 text-stone-200 border border-stone-800/90">
                                        Sol del Oriente
                                    </span>
                                </div>
                            </div>

                            {/* Card Body */}
                            <div className="p-4 space-y-3">
                                <div>
                                    <div className="flex items-baseline justify-between gap-2">
                                        <h3 className="font-semibold text-stone-100 text-sm capitalize truncate">
                                            {watchNombre?.trim() || 'Nombre de la categoría'}
                                        </h3>
                                        <span className="text-[10px] text-stone-500 shrink-0 tabular-nums">
                                            {editMode ? `#${editMode.slice(-6)}` : '#NUEVO'}
                                        </span>
                                    </div>

                                    {/* Subtitle / Room association message */}
                                    <div className="mt-2 min-h-5">
                                        <p className="text-[11px] text-stone-400">
                                            Tipología disponible para vincular habitaciones e inventario.
                                        </p>
                                    </div>
                                </div>

                                {/* Pricing / Status Row */}
                                <div className="pt-2 border-t border-stone-800/60 flex items-baseline justify-between">
                                    <span className="text-[10px] uppercase font-semibold text-stone-500">
                                        Tarifa base referencial
                                    </span>
                                    <span className="text-xs font-semibold text-stone-200 tabular-nums">
                                        Por configurar
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CARD 2: EXISTING CATEGORIES REFERENCE LIST */}
                    {categorias.length > 0 && (
                        <div className="rounded-xl border border-stone-800 bg-stone-900/90 p-5 space-y-3.5">
                            <div className="flex items-center justify-between border-b border-stone-800/80 pb-3">
                                <div>
                                    <h2 className="text-sm font-semibold text-stone-100">
                                        Tipologías Existentes
                                    </h2>
                                    <p className="text-[11px] text-stone-400">
                                        {categorias.length} {categorias.length === 1 ? 'categoría registrada' : 'categorías registradas'} en el catálogo
                                    </p>
                                </div>
                            </div>

                            {/* Quick search filter for long lists */}
                            {categorias.length > 5 && (
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-stone-500">
                                        <MagnifyingGlassIcon className="w-3.5 h-3.5" />
                                    </div>
                                    <input
                                        type="text"
                                        value={searchFilter}
                                        onChange={(e) => setSearchFilter(e.target.value)}
                                        placeholder="Buscar en registradas..."
                                        className="h-8 w-full rounded-md bg-stone-950 border border-stone-800 pl-8 pr-2.5 text-xs text-stone-200 placeholder:text-stone-500 focus:outline-none focus:border-stone-600"
                                    />
                                </div>
                            )}

                            {/* List of categories */}
                            <div className="max-h-52 overflow-y-auto space-y-1 pr-1 divide-y divide-stone-800/50">
                                {filteredCategorias.length === 0 ? (
                                    <p className="text-xs text-stone-500 py-3 text-center">
                                        No se encontraron coincidencias
                                    </p>
                                ) : (
                                    filteredCategorias.map((cat) => {
                                        const isMatch = duplicateCategory?.id === cat.id;
                                        return (
                                            <div
                                                key={cat.id}
                                                className={`pt-1.5 pb-1.5 px-2 rounded-lg flex items-center justify-between gap-2 text-xs transition-colors ${isMatch
                                                    ? 'bg-amber-950/40 border border-amber-800/60 text-amber-200 font-semibold'
                                                    : 'text-stone-300 hover:bg-stone-800/40'
                                                    }`}
                                            >
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    {cat.imagen ? (
                                                        /* eslint-disable-next-line @next/next/no-img-element */
                                                        <img
                                                            src={cat.imagen}
                                                            alt=""
                                                            className="w-5 h-5 rounded object-cover border border-stone-800 shrink-0"
                                                        />
                                                    ) : (
                                                        <BuildingOfficeIcon className="w-4 h-4 text-stone-500 shrink-0" />
                                                    )}
                                                    <span className="truncate capitalize">{cat.nombre}</span>
                                                </div>

                                                {isMatch && (
                                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/30 shrink-0">
                                                        Coincide
                                                    </span>
                                                )}
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </form>
        </div>
    );
}

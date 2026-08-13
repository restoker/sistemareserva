'use client';

import { crearTipoHabitacionAction } from '@/server/actions/crear-tipo-habitacion-action';
import { getTipoHabitacionAction } from '@/server/actions/get-tipo-habitacion-action';
import { crearTipoHabitacionSchema } from '@/types/crear-tipo-habitacion-schema';
import { addToast } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Icon } from '@iconify/react';
import clsx from 'clsx';
import { useAction } from 'next-safe-action/hooks';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { TipoHabitacion } from '@/interfaces';

if (typeof window !== 'undefined') {
    gsap.registerPlugin(useGSAP);
}

interface iProps {
    categorias: TipoHabitacion[];
}

const FormNewCategoria = ({ categorias = [] }: iProps) => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const containerRef = useRef<HTMLDivElement>(null);

    const [loadingCategoria, setLoadingCategoria] = useState(false);
    const [image, setImage] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);

    const editMode = searchParams.get('id');

    const { register, handleSubmit, control, formState: { errors }, reset, setValue, watch } = useForm<z.infer<typeof crearTipoHabitacionSchema>>({
        resolver: zodResolver(crearTipoHabitacionSchema),
        defaultValues: {
            nombre: '',
            imagen: undefined,
        }
    });

    const watchNombre = watch('nombre');

    // Duplicate detection logic (case-insensitive, trimmed)
    const watchNombreTrimmed = watchNombre?.trim().toLowerCase() || '';
    const duplicateCategory = useMemo(() => {
        if (!watchNombreTrimmed) return null;
        return categorias.find(
            (cat) => cat.nombre.trim().toLowerCase() === watchNombreTrimmed && cat.id !== editMode
        );
    }, [watchNombreTrimmed, categorias, editMode]);

    useGSAP(() => {
        if (loadingCategoria) return;
        gsap.fromTo(
            '.bento-card',
            { opacity: 0, y: 20, scale: 0.99 },
            { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.05, ease: 'power3.out' }
        );
    }, { scope: containerRef, dependencies: [loadingCategoria] });

    const checkProduct = async () => {
        if (editMode) {
            setLoadingCategoria(true);
            const { ok, data: tipoHabitacion, msg } = await getTipoHabitacionAction(editMode);
            setLoadingCategoria(false);
            if (!ok) {
                addToast({
                    title: 'Error',
                    description: msg,
                    timeout: 2000,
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
        }
    };

    useEffect(() => {
        if (!editMode) return;
        checkProduct();
    }, [editMode]);

    const { execute, status } = useAction(crearTipoHabitacionAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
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
                        title: 'Error',
                        description: data.msg,
                        timeout: 2500,
                        shouldShowTimeoutProgress: true,
                        variant: 'bordered',
                        color: 'danger',
                    });
                }
            }
        },
        onError: ({ error }) => {
            addToast({
                title: 'Error de servidor',
                description: error.serverError || 'Ocurrió un error inesperado',
                timeout: 2500,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
                color: 'danger',
            });
        },
    });

    const onSubmit = (data: z.infer<typeof crearTipoHabitacionSchema>) => {
        if (duplicateCategory) {
            addToast({
                title: 'Nombre Duplicado',
                description: `Ya existe la categoría "${duplicateCategory.nombre}".`,
                timeout: 3000,
                shouldShowTimeoutProgress: true,
                variant: 'bordered',
                color: 'warning',
            });
            return;
        }
        execute(data);
    };

    const handleFileChange = (file?: File) => {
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

    if (loadingCategoria) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[50vh] w-full gap-3">
                <div className="relative flex items-center justify-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-400" />
                    <Icon icon="lucide:bed-double" className="absolute text-lime-400 text-lg animate-pulse" />
                </div>
                <p className="text-xs font-medium text-neutral-400 tracking-wider animate-pulse">
                    CARGANDO DATOS...
                </p>
            </div>
        );
    }

    return (
        <div ref={containerRef} className="w-full max-w-6xl mx-auto px-2 sm:px-4 py-2 space-y-5">
            {/* COMPACT HEADER */}
            <div className="bento-card relative overflow-hidden rounded-2xl bg-neutral-900/70 border border-white/10 px-5 py-4 backdrop-blur-2xl shadow-lg flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400 shrink-0">
                        <Icon icon="lucide:layers" className="text-lg" />
                    </div>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                                {editMode ? 'Editar Categoría' : 'Nueva Categoría'}
                            </h1>
                            <span className="px-2 py-0.5 rounded-full bg-lime-400/10 border border-lime-400/20 text-lime-300 text-[10px] font-semibold uppercase tracking-wider">
                                {editMode ? 'Edición' : 'Creación'}
                            </span>
                        </div>
                        <p className="text-xs text-neutral-400 hidden sm:block">
                            {editMode ? 'Modifica los datos de la categoría' : 'Define una nueva categoría para organizar las habitaciones'}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => router.back()}
                    className="px-4 py-1.5 rounded-full text-xs font-medium text-neutral-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-200 flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                    <Icon icon="lucide:arrow-left" className="text-sm" />
                    Volver
                </button>
            </div>

            {/* EXISTING CATEGORIES LIST (DIRECTLY UNDER HEADER) */}
            {categorias.length > 0 && (
                <div className="bento-card relative rounded-2xl bg-neutral-900/60 border border-white/10 p-4 backdrop-blur-2xl shadow-md space-y-3">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <Icon icon="lucide:list-checks" className="text-lime-400 text-sm" />
                            <h2 className="text-xs font-bold text-white">Categorías ya registradas</h2>
                            <span className="px-2 py-0.5 rounded-full bg-lime-400/10 border border-lime-400/20 text-[10px] text-lime-300 font-mono font-bold">
                                {categorias.length}
                            </span>
                        </div>
                        <p className="text-[11px] text-neutral-400 hidden sm:block">
                            Consulta los nombres existentes para evitar duplicados
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto pr-1">
                        {categorias.map((cat) => {
                            const isMatch = duplicateCategory?.id === cat.id;
                            return (
                                <div
                                    key={cat.id}
                                    className={clsx(
                                        'px-3 py-1.5 rounded-xl border text-xs flex items-center gap-2 transition-all',
                                        isMatch
                                            ? 'bg-amber-500/20 border-amber-500/60 text-amber-200 ring-2 ring-amber-500/30 font-bold scale-[1.02]'
                                            : 'bg-neutral-950/60 border-white/10 text-neutral-300 hover:border-lime-500/30'
                                    )}
                                >
                                    {cat.imagen ? (
                                        <img src={cat.imagen} alt="" className="w-4 h-4 rounded-md object-cover" />
                                    ) : (
                                        <Icon icon="lucide:bed-double" className="text-neutral-500 text-xs" />
                                    )}
                                    <span>{cat.nombre}</span>
                                    {isMatch && (
                                        <span className="px-1.5 py-0.5 rounded-md bg-amber-500/30 text-amber-300 text-[10px] font-extrabold flex items-center gap-1">
                                            <Icon icon="lucide:alert-triangle" className="text-xs animate-pulse" />
                                            Coincide
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* FORM & LIVE PREVIEW BENTO GRID */}
            <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 lg:grid-cols-12 gap-6 grid-flow-dense">
                {/* LEFT COLUMN: FORM INPUTS */}
                <div className="lg:col-span-7 space-y-6">
                    {/* BENTO CARD 1: GENERAL INFORMATION */}
                    <div className="bento-card relative rounded-2xl bg-neutral-900/60 border border-white/10 p-5 sm:p-6 backdrop-blur-2xl shadow-xl space-y-4">
                        <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
                            <Icon icon="lucide:pen-tool" className="text-lime-400 text-base" />
                            <h2 className="text-sm font-bold text-white">Información Principal</h2>
                        </div>

                        <div>
                            <div className="flex justify-between items-center mb-1.5">
                                <label htmlFor="nombre" className="block text-xs font-semibold text-neutral-200">
                                    Nombre de la Categoría <span className="text-lime-400">*</span>
                                </label>
                                <span className="text-[11px] text-neutral-500 font-mono">
                                    {watchNombre ? watchNombre.length : 0} caracteres
                                </span>
                            </div>
                            <div className="relative group">
                                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400 group-focus-within:text-lime-400 transition-colors">
                                    <Icon icon="lucide:tag" className="text-base" />
                                </div>
                                <Controller
                                    name="nombre"
                                    control={control}
                                    render={({ field }) => (
                                        <input
                                            {...field}
                                            id="nombre"
                                            type="text"
                                            placeholder="Ej: Suite Presidencial, Simple, Matrimonial..."
                                            className={clsx(
                                                'w-full bg-neutral-950/60 border rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-neutral-500 text-xs font-medium focus:outline-none transition-all duration-300',
                                                duplicateCategory
                                                    ? 'border-amber-500/60 focus:border-amber-400 focus:ring-2 focus:ring-amber-500/20'
                                                    : 'border-white/10 focus:border-lime-400 focus:ring-2 focus:ring-lime-500/15'
                                            )}
                                        />
                                    )}
                                />
                            </div>

                            {/* REAL-TIME DUPLICATE WARNING ALERT */}
                            {duplicateCategory && (
                                <div className="mt-2.5 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 flex items-center gap-2.5 animate-pulse">
                                    <Icon icon="lucide:alert-triangle" className="text-base shrink-0 text-amber-400" />
                                    <span className="text-xs">
                                        ¡Atención! La categoría <strong className="text-white">"{duplicateCategory.nombre}"</strong> ya existe.
                                    </span>
                                </div>
                            )}

                            {errors.nombre && !duplicateCategory && (
                                <div className="mt-2 flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg">
                                    <Icon icon="lucide:alert-circle" className="text-xs shrink-0" />
                                    <span>{errors.nombre.message}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* BENTO CARD 2: MEDIA UPLOAD ZONE */}
                    <div className="bento-card relative rounded-2xl bg-neutral-900/60 border border-white/10 p-5 sm:p-6 backdrop-blur-2xl shadow-xl space-y-4">
                        <div className="flex items-center gap-2.5 pb-4 border-b border-white/10">
                            <Icon icon="lucide:image-plus" className="text-lime-400 text-base" />
                            <h2 className="text-sm font-bold text-white">Imagen de Portada</h2>
                        </div>

                        <div
                            onDragOver={(e) => {
                                e.preventDefault();
                                setIsDragging(true);
                            }}
                            onDragLeave={() => setIsDragging(false)}
                            onDrop={(e) => {
                                e.preventDefault();
                                setIsDragging(false);
                                const file = e.dataTransfer.files?.[0];
                                if (file) {
                                    const fileInput = document.getElementById('file-upload') as HTMLInputElement;
                                    if (fileInput) {
                                        const dataTransfer = new DataTransfer();
                                        dataTransfer.items.add(file);
                                        fileInput.files = dataTransfer.files;
                                    }
                                    handleFileChange(file);
                                }
                            }}
                            className={clsx(
                                'relative border-2 border-dashed rounded-2xl p-5 text-center transition-all duration-300 flex flex-col items-center justify-center min-h-[160px]',
                                isDragging
                                    ? 'border-lime-400 bg-lime-400/10 scale-[1.01]'
                                    : 'border-white/15 bg-neutral-950/40 hover:border-lime-400/50 hover:bg-neutral-950/80'
                            )}
                        >
                            <div className="p-3 rounded-full bg-white/5 border border-white/10 text-lime-400 mb-2">
                                <Icon icon="lucide:upload-cloud" className="text-2xl" />
                            </div>
                            <p className="text-xs font-semibold text-white">
                                Arrastra una imagen aquí o{' '}
                                <label
                                    htmlFor="file-upload"
                                    className="text-lime-400 hover:text-lime-300 underline cursor-pointer font-bold"
                                >
                                    selecciona un archivo
                                </label>
                            </p>
                            <p className="text-[11px] text-neutral-400 mt-1">PNG, JPG, WEBP (Máx 4MB)</p>
                            <input
                                {...register('imagen')}
                                id="file-upload"
                                name="imagen"
                                type="file"
                                className="sr-only"
                                accept="image/png, image/jpeg, image/gif, image/webp, image/jpg"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    handleFileChange(file);
                                }}
                            />
                        </div>

                        {errors.imagen && (
                            <div className="flex items-center gap-2 text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-1.5 rounded-lg">
                                <Icon icon="lucide:alert-circle" className="text-xs shrink-0" />
                                <span>{errors.imagen.message}</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT COLUMN: REAL-TIME LIVE PREVIEW & ACTIONS */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="bento-card sticky top-4 rounded-2xl bg-neutral-900/60 border border-white/10 p-5 sm:p-6 backdrop-blur-2xl shadow-xl flex flex-col justify-between space-y-6">
                        <div>
                            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4">
                                <div className="flex items-center gap-2">
                                    <Icon icon="lucide:eye" className="text-lime-400 text-base" />
                                    <h2 className="text-sm font-bold text-white">Vista Previa</h2>
                                </div>
                                <span className="text-[10px] font-semibold bg-lime-400/20 text-lime-300 border border-lime-400/30 px-2 py-0.5 rounded-full">
                                    En vivo
                                </span>
                            </div>

                            {/* PREVIEW CARD DISPLAY */}
                            <div className="group relative overflow-hidden rounded-xl bg-neutral-950 border border-white/10 shadow-xl transition-all duration-300">
                                <div className="relative h-44 w-full overflow-hidden bg-neutral-900">
                                    {image ? (
                                        <img
                                            src={image}
                                            alt="Preview"
                                            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                                        />
                                    ) : (
                                        <div className="h-full w-full flex flex-col items-center justify-center bg-neutral-900/80 text-neutral-600 gap-1.5 p-4">
                                            <Icon icon="lucide:image" className="text-3xl text-neutral-700" />
                                            <p className="text-[11px] text-neutral-500">Sin imagen seleccionada</p>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/30 to-transparent" />

                                    {image && (
                                        <button
                                            type="button"
                                            onClick={() => setImage(null)}
                                            className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white/80 hover:text-white backdrop-blur-md border border-white/10 cursor-pointer"
                                        >
                                            <Icon icon="lucide:x" className="text-xs" />
                                        </button>
                                    )}

                                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                                        <div>
                                            <span className="text-[10px] font-semibold text-lime-400 uppercase tracking-wider">
                                                Categoría
                                            </span>
                                            <h3 className="text-base font-bold text-white drop-shadow-md truncate">
                                                {watchNombre || 'Nombre de la Categoría'}
                                            </h3>
                                        </div>
                                        <div className="px-2 py-0.5 rounded-md bg-black/60 border border-white/10 text-[10px] text-neutral-300 flex items-center gap-1 shrink-0">
                                            <Icon icon="lucide:bed" className="text-lime-400" />
                                            <span>0 Hab.</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* BOTTOM ACTION BUTTONS */}
                        <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => router.back()}
                                className="px-4 py-2 rounded-full text-xs font-semibold text-neutral-400 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                            >
                                Cancelar
                            </button>
                            <button
                                disabled={status === 'executing' || !!duplicateCategory}
                                type="submit"
                                className={clsx(
                                    'px-6 py-2.5 rounded-full text-xs font-extrabold text-black transition-all duration-200 flex items-center gap-1.5 cursor-pointer',
                                    duplicateCategory
                                        ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed border border-white/10'
                                        : status === 'executing'
                                        ? 'bg-lime-500/50 opacity-50 cursor-not-allowed'
                                        : 'bg-gradient-to-r from-lime-400 to-lime-500 hover:from-lime-300 hover:to-lime-400 shadow-md shadow-lime-500/20 active:scale-95'
                                )}
                            >
                                {status === 'executing' ? (
                                    <>
                                        <Icon icon="lucide:loader-2" className="animate-spin text-sm" />
                                        <span>Guardando...</span>
                                    </>
                                ) : (
                                    <>
                                        <Icon icon={editMode ? "lucide:check" : "lucide:plus"} className="text-sm" />
                                        <span>{editMode ? 'Guardar Cambios' : 'Crear Categoría'}</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default FormNewCategoria;
'use client';

import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { CategoriaProducto, Lugar, Proveedores } from '@/interfaces';
import { crearProductoSchema } from '@/types/crear-producto-schema';
import {
    ArrowLeftIcon,
    TagIcon,
    BanknotesIcon,
    PhotoIcon,
    BuildingStorefrontIcon,
    UserGroupIcon,
    CheckIcon,
    ArrowUpTrayIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import {
    addToast,
    Input,
    NumberInput,
    Select,
    SelectItem,
    Switch,
} from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { useAction } from 'next-safe-action/hooks';
import { crearProductoAction } from '@/server/actions/productos/crear-producto-action';
import { getProductAction } from '@/server/actions/productos/get-product-action';
import formatPrice from '@/lib/format-price';

const MAX_IMAGE_SIZE = 1 * 1024 * 1024; // 1MB per schema

interface FormNewProductProps {
    proveedores: Proveedores[];
    categorias: CategoriaProducto[];
    lugares: Lugar[];
}

export default function FormNewProduct({
    proveedores = [],
    categorias = [],
    lugares = [],
}: FormNewProductProps) {
    const searchParams = useSearchParams();
    const router = useRouter();
    const editMode = searchParams.get('id');

    const [loadingData, setLoadingData] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [existingImage, setExistingImage] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const form = useForm<z.input<typeof crearProductoSchema>>({
        resolver: zodResolver(crearProductoSchema),
        defaultValues: {
            id: '',
            lugarVentaId: '',
            nombre: '',
            precioCompra: 0,
            precioVenta: 0,
            precioTurista: 0,
            precioPersonal: 0,
            stock: 1,
            activo: true,
            proveedorId: '',
            categoriaId: '',
            imagen: undefined,
        },
    });

    const { execute, status } = useAction(crearProductoAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Éxito',
                        description: data.msg || 'Operación completada con éxito',
                        color: 'success',
                    });
                    router.push('/dashboard/market/products');
                    router.refresh();
                } else {
                    addToast({
                        title: 'Error al procesar producto',
                        description: data.msg || 'No se pudo guardar la información',
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error del servidor',
                description: 'No se pudo procesar el producto. Inténtelo nuevamente.',
                color: 'danger',
            });
        },
    });

    const checkProduct = useCallback(async (id: string) => {
        setLoadingData(true);
        const { ok, data: producto, msg } = await getProductAction(id);
        setLoadingData(false);

        if (!ok) {
            addToast({
                title: 'Error',
                description: msg || 'No se encontró el producto especificado',
                timeout: 2500,
                variant: 'bordered',
                color: 'danger',
            });
            router.push('/dashboard/market/products');
            return;
        }

        if (producto) {
            form.setValue('id', id);
            form.setValue('nombre', producto.nombre);
            form.setValue('lugarVentaId', producto.lugarVentaId);
            form.setValue('categoriaId', producto.categoriaId);
            form.setValue('proveedorId', producto.proveedorId, { shouldValidate: true });
            form.setValue('precioCompra', producto.precioCompra);
            form.setValue('precioVenta', producto.precioVenta);
            form.setValue('precioTurista', producto.precioTurista);
            form.setValue('precioPersonal', producto.precioPersonal);
            form.setValue('stock', producto.stock);
            form.setValue('activo', producto.activo ?? true);

            if (producto.imagen) {
                setExistingImage(producto.imagen);
            }
        }
    }, [form, router]);

    useEffect(() => {
        if (editMode) {
            checkProduct(editMode);
        }
    }, [editMode, checkProduct]);

    // Financial Margin Watchers
    const watchPrecioCompra = form.watch('precioCompra') || 0;
    const watchPrecioTurista = form.watch('precioTurista') || 0;
    const watchPrecioPersonal = form.watch('precioPersonal') || 0;

    const marginInfo = useMemo(() => {
        if (watchPrecioCompra > 0 && watchPrecioTurista > 0) {
            const profit = watchPrecioTurista - watchPrecioCompra;
            const marginPct = Math.round((profit / watchPrecioCompra) * 100);
            return { profit, marginPct };
        }
        return null;
    }, [watchPrecioCompra, watchPrecioTurista]);

    // Image handling
    const handleFile = (file: File) => {
        if (file.size > MAX_IMAGE_SIZE) {
            form.setError('imagen', {
                type: 'manual',
                message: 'La imagen supera el límite máximo de 1MB permitido.',
            });
            return;
        }

        const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
        if (!validTypes.includes(file.type)) {
            form.setError('imagen', {
                type: 'manual',
                message: 'Formato no válido. Utilice JPG, PNG o WEBP.',
            });
            return;
        }

        form.clearErrors('imagen');

        const dataTransfer = new DataTransfer();
        dataTransfer.items.add(file);
        form.setValue('imagen', dataTransfer.files, { shouldValidate: true });

        const reader = new FileReader();
        reader.onload = (e) => {
            const result = e.target?.result;
            if (result) {
                setImagePreview(result.toString());
            }
        };
        reader.readAsDataURL(file);
    };

    const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            handleFile(file);
        }
    };

    const handleRemoveImage = () => {
        setImagePreview(null);
        setExistingImage(null);
        form.setValue('imagen', undefined, { shouldValidate: true });
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) {
            handleFile(file);
        }
    };

    const onSubmit = (data: z.input<typeof crearProductoSchema>) => {
        if (!data.precioVenta || data.precioVenta === 0) {
            data.precioVenta = data.precioTurista;
        }
        execute(data);
    };

    const isSubmitting = status === 'executing' || loadingData;
    const displayImage = imagePreview || existingImage;

    return (
        <div className="w-full max-w-4xl mx-auto space-y-6 pb-12 font-sans">
            {/* Loading Overlay */}
            {isSubmitting && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-xs">
                    <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-stone-900 border border-stone-800 shadow-2xl">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-100" />
                        <span className="text-xs font-medium text-stone-300">
                            {loadingData ? 'Cargando datos del producto...' : 'Guardando producto...'}
                        </span>
                    </div>
                </div>
            )}

            {/* 1. Header Navigation & Title */}
            <div className="border-b border-stone-800/80 pb-5 space-y-2">
                <button
                    type="button"
                    onClick={() => router.push('/dashboard/market/products')}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-400 hover:text-stone-100 transition-colors cursor-pointer group"
                >
                    <ArrowLeftIcon className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                    <span>Volver al catálogo</span>
                </button>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                                {editMode ? 'Editar Producto' : 'Nuevo Producto'}
                            </h1>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-stone-800 text-stone-300 border border-stone-700">
                                {editMode ? 'Edición' : 'Creación'}
                            </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                            {editMode
                                ? 'Actualiza la información técnica, precios de venta, costos y asignación de punto de venta.'
                                : 'Registra un nuevo producto en el catálogo con sus márgenes, stock y punto de despacho.'}
                        </p>
                    </div>
                </div>
            </div>

            {/* 2. Form Canvas */}
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* SECTION 1: Identificación y Asignación */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 sm:p-6 space-y-5">
                    <div className="flex items-center gap-2.5 border-b border-stone-800 pb-3">
                        <TagIcon className="w-4 h-4 text-stone-400" />
                        <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-200">
                            Identificación y Clasificación
                        </h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {/* Nombre del Producto */}
                        <div className="md:col-span-2">
                            <Controller
                                name="nombre"
                                control={form.control}
                                render={({ field: { value, onChange } }) => (
                                    <Input
                                        value={value}
                                        onChange={onChange}
                                        label="Nombre del Producto"
                                        placeholder="Ej. Agua Mineral con Gas 500ml, Coca Cola Zero..."
                                        variant="bordered"
                                        isRequired
                                        classNames={{
                                            inputWrapper:
                                                'bg-stone-950/60 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-xl transition-colors shadow-none',
                                            input: 'text-stone-100 placeholder:text-stone-500 text-sm font-medium',
                                            label: 'text-stone-300 font-semibold text-xs',
                                        }}
                                        errorMessage={form.formState.errors.nombre?.message}
                                        isInvalid={Boolean(form.formState.errors.nombre)}
                                    />
                                )}
                            />
                        </div>

                        {/* Lugar de Venta */}
                        <div>
                            <Controller
                                control={form.control}
                                name="lugarVentaId"
                                render={({ field: { value, onChange } }) => (
                                    <Select
                                        isRequired
                                        label="Punto de Venta"
                                        placeholder="Seleccione la ubicación comercial"
                                        selectedKeys={value ? [value] : []}
                                        onChange={onChange}
                                        variant="bordered"
                                        startContent={<BuildingStorefrontIcon className="w-4 h-4 text-stone-500 shrink-0" />}
                                        classNames={{
                                            trigger:
                                                'bg-stone-950/60 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-xl transition-colors shadow-none',
                                            value: 'text-stone-100 text-sm font-medium',
                                            label: 'text-stone-300 font-semibold text-xs',
                                            popoverContent: 'bg-stone-900 border border-stone-800 text-stone-100 rounded-xl shadow-2xl p-1',
                                        }}
                                        listboxProps={{
                                            itemClasses: {
                                                base: 'text-stone-300 data-[hover=true]:text-white data-[hover=true]:bg-stone-800 data-[selected=true]:bg-stone-800 data-[selected=true]:text-emerald-400 font-medium rounded-lg text-xs py-2.5 px-3 my-0.5',
                                            },
                                        }}
                                        errorMessage={form.formState.errors.lugarVentaId?.message}
                                        isInvalid={Boolean(form.formState.errors.lugarVentaId)}
                                    >
                                        {lugares.map((place) => (
                                            <SelectItem key={place.id} className="capitalize">
                                                {place.nombre}
                                            </SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />
                        </div>

                        {/* Categoría */}
                        <div>
                            <Controller
                                control={form.control}
                                name="categoriaId"
                                render={({ field: { value, onChange } }) => (
                                    <Select
                                        isRequired
                                        label="Categoría"
                                        placeholder="Seleccione la categoría de catálogo"
                                        selectedKeys={value ? [value] : []}
                                        onChange={onChange}
                                        variant="bordered"
                                        startContent={<TagIcon className="w-4 h-4 text-stone-500 shrink-0" />}
                                        classNames={{
                                            trigger:
                                                'bg-stone-950/60 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-xl transition-colors shadow-none',
                                            value: 'text-stone-100 text-sm font-medium',
                                            label: 'text-stone-300 font-semibold text-xs',
                                            popoverContent: 'bg-stone-900 border border-stone-800 text-stone-100 rounded-xl shadow-2xl p-1',
                                        }}
                                        listboxProps={{
                                            itemClasses: {
                                                base: 'text-stone-300 data-[hover=true]:text-white data-[hover=true]:bg-stone-800 data-[selected=true]:bg-stone-800 data-[selected=true]:text-emerald-400 font-medium rounded-lg text-xs py-2.5 px-3 my-0.5',
                                            },
                                        }}
                                        errorMessage={form.formState.errors.categoriaId?.message}
                                        isInvalid={Boolean(form.formState.errors.categoriaId)}
                                    >
                                        {categorias.map((cat) => (
                                            <SelectItem key={cat.id} className="capitalize">
                                                {cat.nombre}
                                            </SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />
                        </div>

                        {/* Proveedor */}
                        <div className="md:col-span-2">
                            <Controller
                                control={form.control}
                                name="proveedorId"
                                render={({ field: { value, onChange } }) => (
                                    <Select
                                        isRequired
                                        label="Proveedor"
                                        placeholder="Seleccione el proveedor comercial"
                                        selectedKeys={value ? [value] : []}
                                        onChange={onChange}
                                        variant="bordered"
                                        startContent={<UserGroupIcon className="w-4 h-4 text-stone-500 shrink-0" />}
                                        classNames={{
                                            trigger:
                                                'bg-stone-950/60 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-xl transition-colors shadow-none',
                                            value: 'text-stone-100 text-sm font-medium',
                                            label: 'text-stone-300 font-semibold text-xs',
                                            popoverContent: 'bg-stone-900 border border-stone-800 text-stone-100 rounded-xl shadow-2xl p-1',
                                        }}
                                        listboxProps={{
                                            itemClasses: {
                                                base: 'text-stone-300 data-[hover=true]:text-white data-[hover=true]:bg-stone-800 data-[selected=true]:bg-stone-800 data-[selected=true]:text-emerald-400 font-medium rounded-lg text-xs py-2.5 px-3 my-0.5',
                                            },
                                        }}
                                        errorMessage={form.formState.errors.proveedorId?.message}
                                        isInvalid={Boolean(form.formState.errors.proveedorId)}
                                    >
                                        {proveedores.map((proveedor) => (
                                            <SelectItem key={proveedor.id} className="capitalize">
                                                {proveedor.nombre}
                                            </SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />
                        </div>
                    </div>
                </div>

                {/* SECTION 2: Estructura Financiera y Stock */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 sm:p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                        <div className="flex items-center gap-2.5">
                            <BanknotesIcon className="w-4 h-4 text-stone-400" />
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-200">
                                Precios e Inventario
                            </h2>
                        </div>
                        {marginInfo && (
                            <span className="text-xs font-mono font-medium text-emerald-400">
                                Margen hotel: +{marginInfo.marginPct}% ({formatPrice(marginInfo.profit)}/u)
                            </span>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
                        {/* Precio Compra */}
                        <div>
                            <Controller
                                name="precioCompra"
                                control={form.control}
                                render={({ field: { value, onChange } }) => (
                                    <NumberInput
                                        isRequired
                                        isWheelDisabled
                                        value={value}
                                        onChange={(val) => onChange(Number(val))}
                                        label="Precio Compra (S/.)"
                                        placeholder="0.00"
                                        minValue={0.01}
                                        step={0.1}
                                        classNames={{
                                            inputWrapper:
                                                'bg-stone-950/60 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-xl transition-colors shadow-none',
                                            input: 'text-stone-100 font-mono text-sm font-semibold tabular-nums',
                                            label: 'text-stone-300 font-semibold text-xs',
                                        }}
                                        errorMessage={form.formState.errors.precioCompra?.message}
                                        isInvalid={Boolean(form.formState.errors.precioCompra)}
                                    />
                                )}
                            />
                        </div>

                        {/* Precio Hotel / Turista */}
                        <div>
                            <Controller
                                name="precioTurista"
                                control={form.control}
                                render={({ field: { value, onChange } }) => (
                                    <NumberInput
                                        isRequired
                                        isWheelDisabled
                                        value={value}
                                        onChange={(val) => {
                                            const num = Number(val);
                                            onChange(num);
                                            form.setValue('precioVenta', num);
                                        }}
                                        label="Precio Hotel (S/.)"
                                        placeholder="0.00"
                                        minValue={0.01}
                                        step={0.1}
                                        classNames={{
                                            inputWrapper:
                                                'bg-stone-950/60 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-xl transition-colors shadow-none',
                                            input: 'text-stone-100 font-mono text-sm font-bold tabular-nums',
                                            label: 'text-stone-300 font-semibold text-xs',
                                        }}
                                        errorMessage={form.formState.errors.precioTurista?.message}
                                        isInvalid={Boolean(form.formState.errors.precioTurista)}
                                    />
                                )}
                            />
                        </div>

                        {/* Precio Personal */}
                        <div>
                            <Controller
                                name="precioPersonal"
                                control={form.control}
                                render={({ field: { value, onChange } }) => (
                                    <NumberInput
                                        isRequired
                                        isWheelDisabled
                                        value={value}
                                        onChange={(val) => onChange(Number(val))}
                                        label="Precio Personal (S/.)"
                                        placeholder="0.00"
                                        minValue={0.01}
                                        step={0.1}
                                        classNames={{
                                            inputWrapper:
                                                'bg-stone-950/60 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-xl transition-colors shadow-none',
                                            input: 'text-stone-100 font-mono text-sm font-semibold tabular-nums',
                                            label: 'text-stone-300 font-semibold text-xs',
                                        }}
                                        errorMessage={form.formState.errors.precioPersonal?.message}
                                        isInvalid={Boolean(form.formState.errors.precioPersonal)}
                                    />
                                )}
                            />
                        </div>

                        {/* Stock */}
                        <div>
                            <Controller
                                name="stock"
                                control={form.control}
                                render={({ field: { value, onChange } }) => (
                                    <NumberInput
                                        isRequired
                                        isWheelDisabled
                                        value={value}
                                        onChange={(val) => onChange(Number(val))}
                                        label="Stock Inicial"
                                        placeholder="1"
                                        minValue={1}
                                        step={1}
                                        classNames={{
                                            inputWrapper:
                                                'bg-stone-950/60 border border-stone-800 hover:border-stone-700 focus-within:!border-stone-500 rounded-xl transition-colors shadow-none',
                                            input: 'text-stone-100 font-mono text-sm font-bold tabular-nums',
                                            label: 'text-stone-300 font-semibold text-xs',
                                        }}
                                        errorMessage={form.formState.errors.stock?.message}
                                        isInvalid={Boolean(form.formState.errors.stock)}
                                    />
                                )}
                            />
                        </div>
                    </div>

                    {/* Live Financial Margin Breakdown */}
                    {marginInfo && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10 text-xs">
                            <div className="bg-stone-900 p-3.5 flex flex-col justify-between">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                                    Costo Unitario
                                </span>
                                <span className="text-sm font-bold text-stone-100 mt-1 tabular-nums font-mono">
                                    {formatPrice(watchPrecioCompra)}
                                </span>
                            </div>

                            <div className="bg-stone-900 p-3.5 flex flex-col justify-between">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                                    Precio Hotel
                                </span>
                                <span className="text-sm font-bold text-stone-100 mt-1 tabular-nums font-mono">
                                    {formatPrice(watchPrecioTurista)}
                                </span>
                            </div>

                            <div className="bg-stone-900 p-3.5 flex flex-col justify-between">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                                    Margen Unitario
                                </span>
                                <span className="text-sm font-bold text-emerald-400 mt-1 tabular-nums font-mono">
                                    +{formatPrice(marginInfo.profit)}
                                </span>
                            </div>

                            <div className="bg-stone-900 p-3.5 flex flex-col justify-between">
                                <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                                    Rendimiento
                                </span>
                                <span className="text-sm font-bold text-emerald-400 mt-1 tabular-nums font-mono">
                                    +{marginInfo.marginPct}%
                                </span>
                            </div>
                        </div>
                    )}
                </div>

                {/* SECTION 3: Fotografía del Producto */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                        <div className="flex items-center gap-2.5">
                            <PhotoIcon className="w-4 h-4 text-stone-400" />
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-stone-200">
                                Fotografía del Producto
                            </h2>
                        </div>
                        <span className="text-[11px] text-stone-500 font-mono">
                            JPG, PNG, WEBP · Máx. 1MB
                        </span>
                    </div>

                    {displayImage ? (
                        /* Image Preview State */
                        <div className="rounded-xl border border-stone-800 bg-stone-950/60 p-4 flex flex-col sm:flex-row items-center gap-4">
                            <div className="relative h-28 w-28 shrink-0 rounded-lg overflow-hidden border border-stone-700/60 bg-stone-900 flex items-center justify-center">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={displayImage}
                                    alt="Vista previa del producto"
                                    className="h-full w-full object-contain p-1"
                                />
                            </div>

                            <div className="flex flex-col gap-2 flex-1 w-full text-center sm:text-left">
                                <span className="inline-flex items-center w-fit px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-800 text-stone-300 border border-stone-700 mx-auto sm:mx-0">
                                    {imagePreview ? 'Nueva fotografía cargada' : 'Fotografía actual'}
                                </span>
                                <p className="text-xs text-stone-400">
                                    {imagePreview
                                        ? 'Esta imagen se subirá a Cloudinary y reemplazará la anterior al guardar.'
                                        : 'Fotografía vinculada en el sistema para punto de venta y catálogo.'}
                                </p>
                                <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-200 text-xs font-medium transition-colors cursor-pointer"
                                    >
                                        <ArrowUpTrayIcon className="w-3.5 h-3.5 text-stone-400" />
                                        <span>Cambiar foto</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-800 hover:border-rose-900/50 bg-stone-900 hover:bg-rose-950/40 text-stone-400 hover:text-rose-300 text-xs font-medium transition-colors cursor-pointer"
                                    >
                                        <XMarkIcon className="w-3.5 h-3.5" />
                                        <span>Quitar</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        /* Empty Dropzone State */
                        <div
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`group relative flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors duration-200 ${
                                isDragging
                                    ? 'border-emerald-500 bg-emerald-950/20'
                                    : 'border-stone-800 hover:border-stone-700 bg-stone-950/40 hover:bg-stone-950/70'
                            }`}
                        >
                            <div className="p-3 rounded-full bg-stone-900 border border-stone-800 text-stone-400 group-hover:text-stone-200 group-hover:border-stone-700 transition-colors mb-2">
                                <PhotoIcon className="w-6 h-6" />
                            </div>
                            <span className="text-xs sm:text-sm font-medium text-stone-300 group-hover:text-white">
                                Arrastra y suelta la imagen aquí o <span className="text-stone-100 underline underline-offset-2">explora archivos</span>
                            </span>
                            <span className="text-[11px] text-stone-500 mt-1">
                                Formatos permitidos: JPG, PNG, WEBP (hasta 1MB)
                            </span>
                        </div>
                    )}

                    <input
                        ref={fileInputRef}
                        type="file"
                        className="sr-only"
                        accept="image/png, image/jpeg, image/webp, image/jpg"
                        onChange={handleFileInputChange}
                    />

                    {form.formState.errors.imagen && (
                        <p className="text-rose-400 text-xs mt-1">
                            {form.formState.errors.imagen.message as string}
                        </p>
                    )}
                </div>

                {/* SECTION 4: Disponibilidad / Estado */}
                <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-4 sm:p-5">
                    <Controller
                        name="activo"
                        control={form.control}
                        render={({ field: { value, onChange } }) => (
                            <div className="flex items-center justify-between">
                                <div className="space-y-0.5 pr-4">
                                    <span className="text-xs font-semibold text-stone-200 block">
                                        Estado de Comercialización Activo
                                    </span>
                                    <span className="text-[11px] text-stone-400 block">
                                        Habilita este producto para registrar ventas y comandas en el punto de despacho seleccionado.
                                    </span>
                                </div>
                                <Switch
                                    isSelected={Boolean(value)}
                                    onValueChange={onChange}
                                    color="success"
                                    size="sm"
                                    aria-label="Estado activo del producto"
                                />
                            </div>
                        )}
                    />
                </div>

                {/* SECTION 5: Footer Actions */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-stone-800/80">
                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/market/products')}
                        className="h-9 px-4 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-9 px-5 rounded-lg bg-stone-100 hover:bg-white text-stone-900 font-semibold text-xs shadow-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <>
                                <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-stone-900" />
                                <span>Guardando...</span>
                            </>
                        ) : (
                            <>
                                <CheckIcon className="w-4 h-4 stroke-[2.5]" />
                                <span>{editMode ? 'Guardar Cambios' : 'Crear Producto'}</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

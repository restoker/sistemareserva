'use client';

import { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import Link from 'next/link';
import { CategoriaProducto, Lugar, Proveedores } from '@/interfaces';
import { crearProductoSchema } from '@/types/crear-producto-schema';
import {
    ArrowLeftIcon,
    TagIcon,
    PhotoIcon,
    BuildingStorefrontIcon,
    UserGroupIcon,
    CheckIcon,
    ArrowUpTrayIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import {
    addToast,
    cn,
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

const INPUT_WRAPPER_CLASS =
    'bg-white border border-zinc-300 hover:border-zinc-400 focus-within:!border-zinc-900 rounded-md transition-colors shadow-none';
const INPUT_LABEL_CLASS = 'text-zinc-700 font-medium text-xs';
const SELECT_POPOVER_CLASS =
    'bg-white border border-zinc-200 text-zinc-950 rounded-lg shadow-lg p-1'; // taste-skill-ignore
const SELECT_ITEM_CLASS =
    'text-zinc-700 data-[hover=true]:text-zinc-950 data-[hover=true]:bg-zinc-100 data-[selected=true]:bg-zinc-100 data-[selected=true]:text-zinc-950 data-[selected=true]:font-semibold font-normal rounded text-xs py-2 px-2.5 my-0.5';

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

    const checkProduct = useCallback(
        async (id: string) => {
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
        },
        [form, router]
    );

    useEffect(() => {
        if (editMode) {
            checkProduct(editMode);
        }
    }, [editMode, checkProduct]);

    // Financial Margin Watchers
    const watchPrecioCompra = form.watch('precioCompra') || 0;
    const watchPrecioTurista = form.watch('precioTurista') || 0;
    const watchPrecioPersonal = form.watch('precioPersonal') || 0;
    const watchStock = form.watch('stock') || 0;

    const marginInfo = useMemo(() => {
        if (watchPrecioCompra > 0 && watchPrecioTurista > 0) {
            const profit = watchPrecioTurista - watchPrecioCompra;
            const marginPct = Math.round((profit / watchPrecioCompra) * 100);
            const personalProfit =
                watchPrecioPersonal > 0 ? watchPrecioPersonal - watchPrecioCompra : null;
            return { profit, marginPct, personalProfit };
        }
        return null;
    }, [watchPrecioCompra, watchPrecioTurista, watchPrecioPersonal]);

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
    const stockValuation =
        watchPrecioTurista > 0 && watchStock > 0 ? watchPrecioTurista * watchStock : 0;

    return (
        <div className="w-full max-w-5xl mx-auto space-y-6 pb-12 font-sans text-zinc-950">
            {/* Loading Overlay */}
            {isSubmitting && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40"
                >
                    <div className="flex flex-col items-center gap-3 p-6 rounded-lg bg-white border border-zinc-200 shadow-lg"> {/* taste-skill-ignore */}
                        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-zinc-900" />
                        <span className="text-xs font-medium text-zinc-700">
                            {loadingData
                                ? 'Cargando datos del producto...'
                                : 'Guardando producto...'}
                        </span>
                    </div>
                </div>
            )}

            {/* 1. Header Navigation & Title */}
            <header className="border-b border-zinc-200 pb-5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <nav
                        aria-label="Ruta de navegación"
                        className="flex items-center gap-1.5 text-xs text-zinc-600"
                    >
                        <Link
                            href="/dashboard/market"
                            className="hover:text-zinc-950 transition-colors"
                        >
                            Market
                        </Link>
                        <span className="text-zinc-400" aria-hidden="true">
                            /
                        </span>
                        <Link
                            href="/dashboard/market/products"
                            className="hover:text-zinc-950 transition-colors"
                        >
                            Productos
                        </Link>
                        <span className="text-zinc-400" aria-hidden="true">
                            /
                        </span>
                        <span className="text-zinc-900 font-medium">
                            {editMode ? 'Editar producto' : 'Nuevo producto'}
                        </span>
                    </nav>

                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/market/products')}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors cursor-pointer"
                    >
                        <ArrowLeftIcon className="w-3.5 h-3.5" />
                        <span>Volver al catálogo</span>
                    </button>
                </div>

                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                        {editMode ? 'Editar producto' : 'Nuevo producto'}
                    </h1>
                    <p className="text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed">
                        {editMode
                            ? 'Actualiza la clasificación comercial, tarifas de venta, costo de compra y disponibilidad del artículo.'
                            : 'Registra un artículo en el catálogo del market con sus precios, stock inicial y punto de venta.'}
                    </p>
                </div>
            </header>

            {/* 2. Two-Column Settings-Style Form Canvas */}
            <form onSubmit={form.handleSubmit(onSubmit)} className="divide-y divide-zinc-200">
                {/* SECTION 1: Identificación y Clasificación */}
                <section
                    aria-labelledby="sec-identificacion"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 pb-8"
                >
                    <div className="lg:col-span-4 space-y-1.5 lg:pt-1">
                        <h2
                            id="sec-identificacion"
                            className="text-base font-semibold text-zinc-950"
                        >
                            Identificación y clasificación
                        </h2>
                        <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                            Nombre visible en caja, punto de despacho, categoría de catálogo y proveedor principal.
                        </p>
                    </div>

                    <div className="lg:col-span-8 rounded-lg border border-zinc-200 bg-zinc-50 p-5 sm:p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Nombre del Producto */}
                            <div className="md:col-span-2">
                                <Controller
                                    name="nombre"
                                    control={form.control}
                                    render={({ field: { value, onChange } }) => (
                                        <Input
                                            value={value}
                                            onChange={onChange}
                                            label="Nombre del producto"
                                            placeholder="Ej. Agua mineral con gas 500ml, Coca Cola Zero..."
                                            variant="bordered"
                                            isRequired
                                            classNames={{
                                                inputWrapper: INPUT_WRAPPER_CLASS,
                                                input: 'text-zinc-950 placeholder:text-zinc-500 text-sm',
                                                label: INPUT_LABEL_CLASS,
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
                                            label="Punto de venta"
                                            placeholder="Seleccione la ubicación comercial"
                                            selectedKeys={value ? [value] : []}
                                            onChange={onChange}
                                            variant="bordered"
                                            startContent={
                                                <BuildingStorefrontIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                                            }
                                            classNames={{
                                                trigger: INPUT_WRAPPER_CLASS,
                                                value: 'text-zinc-950 text-sm',
                                                label: INPUT_LABEL_CLASS,
                                                popoverContent: SELECT_POPOVER_CLASS,
                                            }}
                                            listboxProps={{
                                                itemClasses: {
                                                    base: SELECT_ITEM_CLASS,
                                                },
                                            }}
                                            errorMessage={
                                                form.formState.errors.lugarVentaId?.message
                                            }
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
                                            placeholder="Seleccione la categoría"
                                            selectedKeys={value ? [value] : []}
                                            onChange={onChange}
                                            variant="bordered"
                                            startContent={
                                                <TagIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                                            }
                                            classNames={{
                                                trigger: INPUT_WRAPPER_CLASS,
                                                value: 'text-zinc-950 text-sm',
                                                label: INPUT_LABEL_CLASS,
                                                popoverContent: SELECT_POPOVER_CLASS,
                                            }}
                                            listboxProps={{
                                                itemClasses: {
                                                    base: SELECT_ITEM_CLASS,
                                                },
                                            }}
                                            errorMessage={
                                                form.formState.errors.categoriaId?.message
                                            }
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
                                            startContent={
                                                <UserGroupIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                                            }
                                            classNames={{
                                                trigger: INPUT_WRAPPER_CLASS,
                                                value: 'text-zinc-950 text-sm',
                                                label: INPUT_LABEL_CLASS,
                                                popoverContent: SELECT_POPOVER_CLASS,
                                            }}
                                            listboxProps={{
                                                itemClasses: {
                                                    base: SELECT_ITEM_CLASS,
                                                },
                                            }}
                                            errorMessage={
                                                form.formState.errors.proveedorId?.message
                                            }
                                            isInvalid={Boolean(form.formState.errors.proveedorId)}
                                        >
                                            {proveedores.map((proveedor) => (
                                                <SelectItem
                                                    key={proveedor.id}
                                                    className="capitalize"
                                                >
                                                    {proveedor.nombre}
                                                </SelectItem>
                                            ))}
                                        </Select>
                                    )}
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* SECTION 2: Precios e Inventario */}
                <section
                    aria-labelledby="sec-precios"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 py-8"
                >
                    <div className="lg:col-span-4 space-y-3 lg:pt-1">
                        <div className="space-y-1.5">
                            <h2 id="sec-precios" className="text-base font-semibold text-zinc-950">
                                Precios e inventario
                            </h2>
                            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                                Define el costo de adquisición, las tarifas para huésped y personal, y las unidades iniciales.
                            </p>
                        </div>

                        {/* Live Margin & Valuation Preview in label column */}
                        <div className="rounded-lg border border-zinc-200 bg-white p-3.5 space-y-2 text-xs">
                            <div className="flex items-center justify-between">
                                <span className="text-zinc-600">Margen tarifa hotel</span>
                                {marginInfo ? (
                                    <span
                                        className={cn(
                                            'font-semibold tabular-nums',
                                            marginInfo.profit > 0
                                                ? 'text-[#247b50]'
                                                : marginInfo.profit < 0
                                                    ? 'text-[#c4242a]'
                                                    : 'text-zinc-700'
                                        )}
                                    >
                                        {marginInfo.profit >= 0 ? '+' : ''}
                                        {formatPrice(marginInfo.profit)} ({marginInfo.marginPct >= 0 ? '+' : ''}
                                        {marginInfo.marginPct}%)
                                    </span>
                                ) : (
                                    <span className="text-zinc-500">—</span>
                                )}
                            </div>
                            <div className="flex items-center justify-between border-t border-zinc-100 pt-2">
                                <span className="text-zinc-600">Margen tarifa personal</span>
                                {marginInfo && marginInfo.personalProfit !== null ? (
                                    <span
                                        className={cn(
                                            'font-medium tabular-nums',
                                            marginInfo.personalProfit > 0
                                                ? 'text-[#247b50]'
                                                : marginInfo.personalProfit < 0
                                                    ? 'text-[#c4242a]'
                                                    : 'text-zinc-700'
                                        )}
                                    >
                                        {marginInfo.personalProfit >= 0 ? '+' : ''}
                                        {formatPrice(marginInfo.personalProfit)}
                                    </span>
                                ) : (
                                    <span className="text-zinc-500">—</span>
                                )}
                            </div>
                            <div className="flex items-center justify-between border-t border-zinc-100 pt-2">
                                <span className="text-zinc-600">Valor stock inicial</span>
                                <span className="font-semibold text-zinc-950 tabular-nums">
                                    {stockValuation > 0 ? formatPrice(stockValuation) : '—'}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-8 rounded-lg border border-zinc-200 bg-zinc-50 p-5 sm:p-6 space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                                            label="Precio compra (S/)"
                                            placeholder="0.00"
                                            minValue={0.01}
                                            step={0.1}
                                            classNames={{
                                                inputWrapper: INPUT_WRAPPER_CLASS,
                                                input: 'text-zinc-950 text-sm font-medium tabular-nums',
                                                label: INPUT_LABEL_CLASS,
                                            }}
                                            errorMessage={
                                                form.formState.errors.precioCompra?.message
                                            }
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
                                            label="Precio hotel (S/)"
                                            placeholder="0.00"
                                            minValue={0.01}
                                            step={0.1}
                                            classNames={{
                                                inputWrapper: INPUT_WRAPPER_CLASS,
                                                input: 'text-zinc-950 text-sm font-semibold tabular-nums',
                                                label: INPUT_LABEL_CLASS,
                                            }}
                                            errorMessage={
                                                form.formState.errors.precioTurista?.message
                                            }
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
                                            label="Precio personal (S/)"
                                            placeholder="0.00"
                                            minValue={0.01}
                                            step={0.1}
                                            classNames={{
                                                inputWrapper: INPUT_WRAPPER_CLASS,
                                                input: 'text-zinc-950 text-sm font-medium tabular-nums',
                                                label: INPUT_LABEL_CLASS,
                                            }}
                                            errorMessage={
                                                form.formState.errors.precioPersonal?.message
                                            }
                                            isInvalid={Boolean(
                                                form.formState.errors.precioPersonal
                                            )}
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
                                            label="Stock inicial"
                                            placeholder="1"
                                            minValue={1}
                                            step={1}
                                            classNames={{
                                                inputWrapper: INPUT_WRAPPER_CLASS,
                                                input: 'text-zinc-950 text-sm font-semibold tabular-nums',
                                                label: INPUT_LABEL_CLASS,
                                            }}
                                            errorMessage={form.formState.errors.stock?.message}
                                            isInvalid={Boolean(form.formState.errors.stock)}
                                        />
                                    )}
                                />
                            </div>
                        </div>

                        {/* Divided Margin Strip when pricing is filled */}
                        {marginInfo && (
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-zinc-200 rounded-md overflow-hidden border border-zinc-200 text-xs">
                                <div className="bg-white p-3 flex flex-col justify-between gap-1">
                                    <span className="text-zinc-600">Costo unitario</span>
                                    <span className="text-sm font-semibold text-zinc-950 tabular-nums">
                                        {formatPrice(watchPrecioCompra)}
                                    </span>
                                </div>

                                <div className="bg-white p-3 flex flex-col justify-between gap-1">
                                    <span className="text-zinc-600">Precio hotel</span>
                                    <span className="text-sm font-semibold text-zinc-950 tabular-nums">
                                        {formatPrice(watchPrecioTurista)}
                                    </span>
                                </div>

                                <div className="bg-white p-3 flex flex-col justify-between gap-1">
                                    <span className="text-zinc-600">Margen unitario</span>
                                    <span
                                        className={cn(
                                            'text-sm font-semibold tabular-nums',
                                            marginInfo.profit > 0
                                                ? 'text-[#247b50]'
                                                : marginInfo.profit < 0
                                                    ? 'text-[#c4242a]'
                                                    : 'text-zinc-700'
                                        )}
                                    >
                                        {marginInfo.profit >= 0 ? '+' : ''}
                                        {formatPrice(marginInfo.profit)}
                                    </span>
                                </div>

                                <div className="bg-white p-3 flex flex-col justify-between gap-1">
                                    <span className="text-zinc-600">Rendimiento</span>
                                    <span
                                        className={cn(
                                            'text-sm font-semibold tabular-nums',
                                            marginInfo.marginPct > 0
                                                ? 'text-[#247b50]'
                                                : marginInfo.marginPct < 0
                                                    ? 'text-[#c4242a]'
                                                    : 'text-zinc-700'
                                        )}
                                    >
                                        {marginInfo.marginPct >= 0 ? '+' : ''}
                                        {marginInfo.marginPct}%
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </section>

                {/* SECTION 3: Fotografía del Producto */}
                <section
                    aria-labelledby="sec-fotografia"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 py-8"
                >
                    <div className="lg:col-span-4 space-y-1.5 lg:pt-1">
                        <h2 id="sec-fotografia" className="text-base font-semibold text-zinc-950">
                            Fotografía del producto
                        </h2>
                        <p id="imagen-requisitos" className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                            Imagen de referencia para el punto de venta. Formatos permitidos: JPG, PNG o WEBP, máximo 1 MB.
                        </p>
                    </div>

                    <div className="lg:col-span-8 rounded-lg border border-zinc-200 bg-zinc-50 p-5 sm:p-6 space-y-3">
                        {displayImage ? (
                            <div className="rounded-md border border-zinc-200 bg-white p-4 flex flex-col sm:flex-row items-center gap-4">
                                <div className="relative h-24 w-24 shrink-0 rounded-md overflow-hidden border border-zinc-200 bg-zinc-50 flex items-center justify-center">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={displayImage}
                                        alt="Vista previa del producto"
                                        className="h-full w-full object-contain p-1"
                                    />
                                </div>

                                <div className="flex flex-col gap-2 flex-1 w-full text-center sm:text-left">
                                    <span className="text-xs font-semibold text-zinc-950">
                                        {imagePreview
                                            ? 'Nueva fotografía cargada'
                                            : 'Fotografía actual'}
                                    </span>
                                    <p className="text-xs text-zinc-600">
                                        {imagePreview
                                            ? 'Se subirá y reemplazará la imagen anterior al guardar.'
                                            : 'Fotografía vinculada en el catálogo y punto de venta.'}
                                    </p>
                                    <div className="flex items-center justify-center sm:justify-start gap-2 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => fileInputRef.current?.click()}
                                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 text-xs font-medium transition-colors cursor-pointer"
                                        >
                                            <ArrowUpTrayIcon className="w-3.5 h-3.5 text-zinc-500" />
                                            <span>Cambiar foto</span>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleRemoveImage}
                                            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-md border border-zinc-300 bg-white hover:bg-[#ffedea] hover:border-rose-200 text-zinc-700 hover:text-[#c4242a] text-xs font-medium transition-colors cursor-pointer"
                                        >
                                            <XMarkIcon className="w-3.5 h-3.5" />
                                            <span>Quitar</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div
                                role="button"
                                tabIndex={0}
                                aria-describedby="imagen-requisitos"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        fileInputRef.current?.click();
                                    }
                                }}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={cn(
                                    'group relative flex flex-col items-center justify-center p-8 rounded-md border border-dashed cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900',
                                    isDragging
                                        ? 'border-[#1d5fbf] bg-[#1d5fbf]/5'
                                        : 'border-zinc-300 bg-white hover:border-zinc-400 hover:bg-zinc-50/70'
                                )}
                            >
                                <PhotoIcon className="w-6 h-6 text-zinc-500 group-hover:text-zinc-800 transition-colors mb-2" />
                                <span className="text-xs sm:text-sm font-medium text-zinc-800 text-center">
                                    Arrastra la imagen aquí o{' '}
                                    <span className="text-zinc-950 underline underline-offset-2">
                                        selecciona un archivo
                                    </span>
                                </span>
                                <span className="text-xs text-zinc-600 mt-1">
                                    JPG, PNG o WEBP · Máx. 1 MB
                                </span>
                            </div>
                        )}

                        <input
                            ref={fileInputRef}
                            type="file"
                            className="sr-only"
                            accept="image/png, image/jpeg, image/webp, image/jpg"
                            onChange={handleFileInputChange}
                            aria-describedby="imagen-requisitos"
                        />

                        {form.formState.errors.imagen && (
                            <p className="text-[#c4242a] text-xs">
                                {form.formState.errors.imagen.message as string}
                            </p>
                        )}
                    </div>
                </section>

                {/* SECTION 4: Disponibilidad Comercial */}
                <section
                    aria-labelledby="sec-disponibilidad"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 py-8"
                >
                    <div className="lg:col-span-4 space-y-1.5 lg:pt-1">
                        <h2
                            id="sec-disponibilidad"
                            className="text-base font-semibold text-zinc-950"
                        >
                            Disponibilidad
                        </h2>
                        <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                            Controla si el producto aparece disponible para ventas y comandas.
                        </p>
                    </div>

                    <div className="lg:col-span-8 rounded-lg border border-zinc-200 bg-zinc-50 p-5 sm:p-6">
                        <Controller
                            name="activo"
                            control={form.control}
                            render={({ field: { value, onChange } }) => (
                                <div className="flex items-center justify-between gap-4 rounded-md border border-zinc-200 bg-white p-4">
                                    <div className="space-y-0.5">
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm font-medium text-zinc-950">
                                                Estado de comercialización
                                            </span>
                                            <span
                                                className={cn(
                                                    'inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border',
                                                    Boolean(value)
                                                        ? 'bg-[#dcfae5] text-[#04250e] border-emerald-200'
                                                        : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                                                )}
                                            >
                                                {Boolean(value) ? 'Activo' : 'Pausado'}
                                            </span>
                                        </div>
                                        <span className="text-xs text-zinc-600 block">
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
                </section>

                {/* SECTION 5: Footer Actions */}
                <div className="flex items-center justify-end gap-2.5 pt-6">
                    <button
                        type="button"
                        onClick={() => router.push('/dashboard/market/products')}
                        className="h-9 px-4 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                    >
                        Cancelar
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="h-9 px-5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-xs transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? (
                            <>
                                <span className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white" />
                                <span>Guardando...</span>
                            </>
                        ) : (
                            <>
                                <CheckIcon className="w-4 h-4 stroke-2" />
                                <span>{editMode ? 'Guardar cambios' : 'Crear producto'}</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}

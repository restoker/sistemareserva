'use client';

import { useEffect, useState, useMemo } from 'react';
import { CategoriaProducto, Lugar, Proveedores } from '@/interfaces';
import { crearProductoSchema } from '@/types/crear-producto-schema';
import {
    ArrowLeftIcon,
    SparklesIcon,
    TagIcon,
    BanknotesIcon,
    PhotoIcon,
    BuildingStorefrontIcon,
    UserGroupIcon,
    CheckIcon,
    ArrowUpTrayIcon,
} from '@heroicons/react/24/outline';
import { addToast, Input, NumberInput, Select, SelectItem, Button, cn } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { useAction } from 'next-safe-action/hooks';
import { crearProductoAction } from '@/server/actions/productos/crear-producto-action';
import { getProductAction } from '@/server/actions/productos/get-product-action';
import { motion } from 'framer-motion';

const FormNewProduct = ({
    proveedores,
    categorias,
    lugares,
}: {
    proveedores: Proveedores[];
    categorias: CategoriaProducto[];
    lugares: Lugar[];
}) => {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [loadingCategoria, setLoadingCategoria] = useState(false);
    const editMode = searchParams.get('id');
    const [image, setImage] = useState<string | null>(null);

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
                        description: data.msg,
                        color: 'success',
                    });
                    form.reset();
                    setImage(null);
                    router.push('/dashboard/market/products');
                } else {
                    addToast({
                        title: 'Error al procesar producto',
                        description: data.msg,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error del servidor',
                description: 'No se pudo guardar el producto. Inténtelo nuevamente.',
                color: 'danger',
            });
        },
    });

    const checkProduct = async () => {
        if (editMode) {
            setLoadingCategoria(true);
            const { ok, data: producto, msg } = await getProductAction(editMode);
            setLoadingCategoria(false);

            if (!ok) {
                addToast({
                    title: 'Error',
                    description: msg,
                    timeout: 2500,
                    shouldShowTimeoutProgress: true,
                    variant: 'bordered',
                    color: 'danger',
                });
                router.push('/dashboard/market/products');
                return;
            }

            if (producto) {
                form.setValue('nombre', producto.nombre);
                form.setValue('lugarVentaId', producto.lugarVentaId);
                form.setValue('categoriaId', producto.categoriaId);
                form.setValue('proveedorId', producto.proveedorId, { shouldValidate: true });
                form.setValue('precioVenta', producto.precioVenta);
                form.setValue('precioCompra', producto.precioCompra);
                form.setValue('precioTurista', producto.precioTurista);
                form.setValue('precioPersonal', producto.precioPersonal);
                form.setValue('stock', producto.stock);
                form.setValue('id', editMode);
                if (producto.imagen) {
                    setImage(producto.imagen);
                }
            }
        }
    };

    useEffect(() => {
        if (editMode) {
            checkProduct();
        }
    }, [editMode]);

    const watchPrecioCompra = form.watch('precioCompra') || 0;
    const watchPrecioTurista = form.watch('precioTurista') || 0;

    const marginInfo = useMemo(() => {
        if (watchPrecioCompra > 0 && watchPrecioTurista > 0) {
            const profit = watchPrecioTurista - watchPrecioCompra;
            const marginPct = Math.round((profit / watchPrecioCompra) * 100);
            return { profit, marginPct };
        }
        return null;
    }, [watchPrecioCompra, watchPrecioTurista]);

    const onSubmit = (data: z.input<typeof crearProductoSchema>) => {
        execute(data);
    };

    const isSubmitting = status === 'executing' || loadingCategoria;

    return (
        <div className="w-full max-w-4xl mx-auto py-4 px-2">
            {/* Loading Overlay */}
            {isSubmitting && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
                    <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-lime-400" />
                        <span className="text-sm font-semibold text-zinc-200">Procesando producto...</span>
                    </div>
                </div>
            )}

            {/* HEADER NAVIGATION & TITLE */}
            <motion.header
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-zinc-900/80 backdrop-blur-xl p-6 rounded-3xl border border-zinc-800 shadow-xl"
            >
                <div className="flex flex-col gap-2">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-lime-400 transition-colors w-fit group cursor-pointer"
                    >
                        <ArrowLeftIcon className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        <span>Volver a la lista</span>
                    </button>
                    <div className="flex items-center gap-3 mt-1">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                            {editMode ? 'Editar Producto' : 'Nuevo Producto'}
                        </h1>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-lime-500/10 text-lime-400 border border-lime-500/30">
                            <SparklesIcon className="w-3.5 h-3.5" />
                            {editMode ? 'Edición' : 'Creación'}
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-400">
                        {editMode
                            ? 'Actualiza las características, precios y disponibilidad del producto.'
                            : 'Registra un nuevo producto en el catálogo con sus precios y punto de venta.'}
                    </p>
                </div>
            </motion.header>

            {/* FORM CONTAINER */}
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-8">
                {/* SECTION 1: INFORMACIÓN GENERAL */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="bg-zinc-900/80 backdrop-blur-xl p-6 md:p-8 rounded-3xl border border-zinc-800 shadow-xl"
                >
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-800/80">
                        <div className="p-2.5 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20">
                            <TagIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">Información General</h2>
                            <p className="text-xs text-zinc-400">Identificación básica y asignación de catálogo</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Nombre */}
                        <div className="md:col-span-2">
                            <Controller
                                name="nombre"
                                control={form.control}
                                render={({ field: { value, onChange } }) => (
                                    <Input
                                        value={value}
                                        onChange={onChange}
                                        label="Nombre del Producto"
                                        placeholder="Ej. Agua Mineral 500ml, Coca Cola Zero..."
                                        variant="bordered"
                                        isRequired
                                        classNames={{
                                            inputWrapper:
                                                'bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl transition-all shadow-inner',
                                            input: 'text-zinc-100 placeholder:text-zinc-500 text-sm font-medium',
                                            label: 'text-zinc-300 font-semibold text-xs',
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
                                        label="Lugar de Venta"
                                        placeholder="Seleccione el punto de venta"
                                        selectedKeys={value ? [value] : []}
                                        onChange={onChange}
                                        variant="bordered"
                                        startContent={<BuildingStorefrontIcon className="w-4 h-4 text-zinc-400 shrink-0" />}
                                        classNames={{
                                            trigger:
                                                'bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl transition-all shadow-inner',
                                            value: 'text-zinc-100 text-sm font-medium',
                                            label: 'text-zinc-300 font-semibold text-xs',
                                            popoverContent: 'bg-zinc-900 border border-zinc-800 text-white rounded-2xl shadow-2xl p-1',
                                        }}
                                        popoverProps={{
                                            classNames: {
                                                content: 'bg-zinc-900 border border-zinc-800 text-white rounded-2xl shadow-2xl p-1 backdrop-blur-xl z-50',
                                            },
                                        }}
                                        listboxProps={{
                                            itemClasses: {
                                                base: 'text-zinc-200 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 data-[selected=true]:bg-lime-500/20 data-[selected=true]:text-lime-400 font-medium rounded-xl text-sm transition-colors py-2.5 px-3 my-0.5',
                                            },
                                        }}
                                        errorMessage={form.formState.errors.lugarVentaId?.message}
                                        isInvalid={Boolean(form.formState.errors.lugarVentaId)}
                                    >
                                        {lugares.map((place) => (
                                            <SelectItem
                                                key={place.id}
                                                className="text-zinc-200 data-[hover=true]:bg-zinc-800 data-[hover=true]:text-white data-[selected=true]:bg-lime-500/20 data-[selected=true]:text-lime-400"
                                            >
                                                {place.nombre}
                                            </SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />
                        </div>

                        {/* Proveedor */}
                        <div>
                            <Controller
                                control={form.control}
                                name="proveedorId"
                                render={({ field: { value, onChange } }) => (
                                    <Select
                                        isRequired
                                        label="Proveedor"
                                        placeholder="Seleccione el proveedor"
                                        selectedKeys={value ? [value] : []}
                                        onChange={onChange}
                                        variant="bordered"
                                        startContent={<UserGroupIcon className="w-4 h-4 text-zinc-400 shrink-0" />}
                                        classNames={{
                                            trigger:
                                                'bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl transition-all shadow-inner',
                                            value: 'text-zinc-100 text-sm font-medium',
                                            label: 'text-zinc-300 font-semibold text-xs',
                                            popoverContent: 'bg-zinc-900 border border-zinc-800 text-white rounded-2xl shadow-2xl p-1',
                                        }}
                                        popoverProps={{
                                            classNames: {
                                                content: 'bg-zinc-900 border border-zinc-800 text-white rounded-2xl shadow-2xl p-1 backdrop-blur-xl z-50',
                                            },
                                        }}
                                        listboxProps={{
                                            itemClasses: {
                                                base: 'text-zinc-200 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 data-[selected=true]:bg-lime-500/20 data-[selected=true]:text-lime-400 font-medium rounded-xl text-sm transition-colors py-2.5 px-3 my-0.5',
                                            },
                                        }}
                                        errorMessage={form.formState.errors.proveedorId?.message}
                                        isInvalid={Boolean(form.formState.errors.proveedorId)}
                                    >
                                        {proveedores.map((proveedor) => (
                                            <SelectItem
                                                key={proveedor.id}
                                                className="text-zinc-200 data-[hover=true]:bg-zinc-800 data-[hover=true]:text-white data-[selected=true]:bg-lime-500/20 data-[selected=true]:text-lime-400"
                                            >
                                                {proveedor.nombre}
                                            </SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />
                        </div>

                        {/* Categoría */}
                        <div className="md:col-span-2">
                            <Controller
                                control={form.control}
                                name="categoriaId"
                                render={({ field: { value, onChange } }) => (
                                    <Select
                                        isRequired
                                        label="Categoría"
                                        placeholder="Seleccione la categoría del producto"
                                        selectedKeys={value ? [value] : []}
                                        onChange={onChange}
                                        variant="bordered"
                                        startContent={<TagIcon className="w-4 h-4 text-zinc-400 shrink-0" />}
                                        classNames={{
                                            trigger:
                                                'bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl transition-all shadow-inner',
                                            value: 'text-zinc-100 text-sm font-medium',
                                            label: 'text-zinc-300 font-semibold text-xs',
                                            popoverContent: 'bg-zinc-900 border border-zinc-800 text-white rounded-2xl shadow-2xl p-1',
                                        }}
                                        popoverProps={{
                                            classNames: {
                                                content: 'bg-zinc-900 border border-zinc-800 text-white rounded-2xl shadow-2xl p-1 backdrop-blur-xl z-50',
                                            },
                                        }}
                                        listboxProps={{
                                            itemClasses: {
                                                base: 'text-zinc-200 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 data-[selected=true]:bg-lime-500/20 data-[selected=true]:text-lime-400 font-medium rounded-xl text-sm transition-colors py-2.5 px-3 my-0.5',
                                            },
                                        }}
                                        errorMessage={form.formState.errors.categoriaId?.message}
                                        isInvalid={Boolean(form.formState.errors.categoriaId)}
                                    >
                                        {categorias.map((cat) => (
                                            <SelectItem
                                                key={cat.id}
                                                className="text-zinc-200 data-[hover=true]:bg-zinc-800 data-[hover=true]:text-white data-[selected=true]:bg-lime-500/20 data-[selected=true]:text-lime-400"
                                            >
                                                {cat.nombre}
                                            </SelectItem>
                                        ))}
                                    </Select>
                                )}
                            />
                        </div>

                    </div>
                </motion.div>

                {/* SECTION 2: PRECIOS & INVENTARIO */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="bg-zinc-900/80 backdrop-blur-xl p-6 md:p-8 rounded-3xl border border-zinc-800 shadow-xl"
                >
                    <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-800/80">
                        <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20">
                                <BanknotesIcon className="w-5 h-5" />
                            </div>
                            <div>
                                <h2 className="text-lg font-bold text-white">Precios & Stock</h2>
                                <p className="text-xs text-zinc-400">Estructura de costos y control de inventario</p>
                            </div>
                        </div>
                        {marginInfo && (
                            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-lime-500/10 border border-lime-500/30 text-lime-400 text-xs font-semibold">
                                <SparklesIcon className="w-3.5 h-3.5" />
                                <span>
                                    Margen estimado: +{marginInfo.marginPct}% (S/. {marginInfo.profit.toFixed(2)})
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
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
                                        minValue={1}
                                        min={'1'}
                                        classNames={{
                                            inputWrapper:
                                                'bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl transition-all shadow-inner',
                                            input: 'text-zinc-100 font-mono text-sm font-semibold',
                                            label: 'text-zinc-300 font-semibold text-xs',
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
                                        onChange={(val) => onChange(Number(val))}
                                        label="Precio Hotel (S/.)"
                                        placeholder="0.00"
                                        minValue={1}
                                        min={'1'}
                                        classNames={{
                                            inputWrapper:
                                                'bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl transition-all shadow-inner',
                                            input: 'text-lime-400 font-mono text-sm font-bold',
                                            label: 'text-zinc-300 font-semibold text-xs',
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
                                        minValue={1}
                                        min={'1'}
                                        classNames={{
                                            inputWrapper:
                                                'bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl transition-all shadow-inner',
                                            input: 'text-zinc-100 font-mono text-sm font-semibold',
                                            label: 'text-zinc-300 font-semibold text-xs',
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
                                        min={'1'}
                                        classNames={{
                                            inputWrapper:
                                                'bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500 rounded-xl transition-all shadow-inner',
                                            input: 'text-zinc-100 font-mono text-sm font-bold',
                                            label: 'text-zinc-300 font-semibold text-xs',
                                        }}
                                        errorMessage={form.formState.errors.stock?.message}
                                        isInvalid={Boolean(form.formState.errors.stock)}
                                    />
                                )}
                            />
                        </div>

                    </div>

                </motion.div>

                {/* SECTION 3: MULTIMEDIA & IMAGEN */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="bg-zinc-900/80 backdrop-blur-xl p-6 md:p-8 rounded-3xl border border-zinc-800 shadow-xl"
                >
                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-zinc-800/80">
                        <div className="p-2.5 rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20">
                            <PhotoIcon className="w-5 h-5" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-white">Imagen del Producto</h2>
                            <p className="text-xs text-zinc-400">Presentación visual en el catálogo y sistema de punto de venta</p>
                        </div>
                    </div>

                    <div className="flex flex-col items-center justify-center">
                        <div className="w-full relative group">
                            <label
                                htmlFor="file-upload"
                                className={cn(
                                    'flex flex-col items-center justify-center w-full min-h-[220px] rounded-2xl border-2 border-dashed transition-all cursor-pointer p-6 text-center',
                                    image
                                        ? 'border-lime-500/50 bg-zinc-950/90'
                                        : 'border-zinc-800 hover:border-lime-500/70 bg-zinc-950/50 hover:bg-zinc-950/80'
                                )}
                            >
                                {image ? (
                                    <div className="flex flex-col items-center gap-4">
                                        <div className="relative p-2 rounded-2xl bg-zinc-900 border border-zinc-700 shadow-2xl">
                                            <img
                                                src={image}
                                                alt="Preview"
                                                className="size-32 object-contain rounded-xl"
                                            />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-semibold text-lime-400 bg-lime-500/10 px-3 py-1 rounded-full border border-lime-500/20">
                                                Imagen Seleccionada
                                            </span>
                                            <button
                                                type="button"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setImage(null);
                                                }}
                                                className="text-xs text-rose-400 hover:text-rose-300 font-medium underline px-2 cursor-pointer"
                                            >
                                                Quitar
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="p-4 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 group-hover:text-lime-400 group-hover:border-lime-500/40 transition-colors">
                                            <ArrowUpTrayIcon className="w-8 h-8" />
                                        </div>
                                        <div className="flex flex-col gap-1">
                                            <span className="text-sm font-bold text-zinc-200">
                                                Haz clic para subir o arrastra tu archivo aquí
                                            </span>
                                            <span className="text-xs text-zinc-500">
                                                Formatos soportados: PNG, JPG, GIF o WEBP (máx. 2MB)
                                            </span>
                                        </div>
                                    </div>
                                )}

                                <input
                                    {...form.register('imagen')}
                                    id="file-upload"
                                    name="imagen"
                                    type="file"
                                    className="sr-only"
                                    accept="image/png, image/jpeg, image/gif, image/webp, image/jpg"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) {
                                            const reader = new FileReader();
                                            reader.onload = (ev) => {
                                                const result = ev.target?.result;
                                                if (result) {
                                                    setImage(result.toString());
                                                }
                                            };
                                            reader.readAsDataURL(file);
                                        }
                                    }}
                                />
                            </label>
                        </div>
                        {form.formState.errors.imagen && (
                            <p className="mt-2 text-xs font-semibold text-rose-500">
                                {form.formState.errors.imagen.message}
                            </p>
                        )}
                    </div>
                </motion.div>

                {/* FOOTER ACTIONS */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="flex items-center justify-end gap-4 pt-4"
                >
                    <Button
                        type="button"
                        variant="flat"
                        onPress={() => router.back()}
                        className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 font-semibold text-sm rounded-xl px-6 py-5 cursor-pointer"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        isDisabled={isSubmitting}
                        className="bg-lime-500 hover:bg-lime-400 text-zinc-950 font-extrabold text-sm rounded-xl px-8 py-5 shadow-lg shadow-lime-950/60 transition-all border border-lime-400/30 cursor-pointer"
                        startContent={
                            isSubmitting ? undefined : <CheckIcon className="w-4 h-4 stroke-3" />
                        }
                    >
                        {isSubmitting
                            ? 'Guardando...'
                            : editMode
                                ? 'Guardar Cambios'
                                : 'Crear Producto'}
                    </Button>
                </motion.div>
            </form>
        </div>
    );
};

export default FormNewProduct;
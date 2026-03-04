'use client';

import { useEffect, useState } from 'react'
import { CategoriaProducto, Lugar, Proveedores } from '@/interfaces';
import { crearProductoSchema } from '@/types/crear-producto-schema';
import { GifIcon, PhotoIcon } from '@heroicons/react/24/outline';
import { addToast, Input, NumberInput, Select, SelectItem } from '@heroui/react';
import { zodResolver } from '@hookform/resolvers/zod';
import clsx from 'clsx';
import { useRouter, useSearchParams } from 'next/navigation';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { useAction } from 'next-safe-action/hooks';
import { crearProductoAction } from '@/server/actions/productos/crear-producto-action';
import { getProductAction } from '@/server/actions/productos/get-product-action';


const FormNewProduct = ({ proveedores, categorias, lugares }: { proveedores: Proveedores[], categorias: CategoriaProducto[], lugares: Lugar[] }) => {
    const searchParams = useSearchParams();
    const router = useRouter();
    // const [chargetProduct, setChargetProduct] = useState(false);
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
            stock: 0,
            activo: true,
            proveedorId: '',
            categoriaId: '',
            imagen: undefined,
        }
    });

    const { execute, status } = useAction(crearProductoAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Producto creado correctamente',
                        description: data.msg,
                        color: 'success',
                    });
                    form.reset();
                    setImage(null);
                    router.push('/dashboard/market/products');
                }

                if (!data.ok) {
                    addToast({
                        title: 'Error al crear el producto',
                        description: data.msg,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error al crear el producto',
                description: 'Error al crear el producto',
                color: 'danger',
            })
        }
    });

    const checkProduct = async () => {
        if (editMode) {
            setLoadingCategoria(true);
            const { ok, data: producto, msg } = await getProductAction(editMode);
            // console.log(habitacion);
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
                router.push('/dashboard/market/products');
                return;
            }
            if (producto) {
                form.setValue('nombre', producto.nombre);
                form.setValue('lugarVentaId', producto.lugarVentaId);
                form.setValue('categoriaId', producto.categoriaId);
                // form.setValue('descripcion', product.descripcion ?? '');
                form.setValue('proveedorId', producto.proveedorId, { shouldValidate: true });
                form.setValue('precioVenta', producto.precioVenta);
                form.setValue('precioCompra', producto.precioCompra);
                form.setValue('precioTurista', producto.precioTurista);
                form.setValue('precioPersonal', producto.precioPersonal);
                form.setValue('stock', producto.stock);
                form.setValue('id', editMode);
                // setGroupSelected(habitacion.amenities);
            }
        }
    }

    useEffect(() => {
        if (!editMode) return;
        if (editMode) {
            checkProduct();
        }
    }, [editMode])

    const onSubmit = (data: z.input<typeof crearProductoSchema>) => {
        execute(data);
        // console.log(data);
    }

    return (
        <>
            {status === 'executing' || loadingCategoria ? (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
                </div>
            ) : null}
            <form className='mx-auto max-w-2xl' onSubmit={form.handleSubmit(onSubmit)}>
                <div className="space-y-12 mt-10">
                    <div className="border-b border-white/10 pb-12">
                        <h1 className="text-3xl font-semibold text-white ">{editMode ? 'Editar producto' : 'Crear producto'}</h1>
                        <p className="mt-1 text-sm/6 text-gray-400">
                            {editMode ? 'Editar un producto, una vez editado el producto los cambios se mostraran en la lista de productos.' : 'Para iniciar debe crear un producto, una vez creado el producto se podra crear las habitaciones.'}
                        </p>

                        <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                            <div className="sm:col-span-4">
                                {/* <label htmlFor="nombre" className="block text-sm/6 font-medium text-white">
                                    nombre
                                </label> */}
                                <div className="mt-2 text-white">
                                    {/* <div className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">workcation.com/</div> */}
                                    <Controller
                                        name='nombre'
                                        control={form.control}
                                        render={({ field: { value, onChange } }) => (
                                            <Input
                                                value={value}
                                                onChange={onChange}
                                                endContent={
                                                    <GifIcon className="size-6 text-2xl text-default-400 pointer-events-none shrink-0" />
                                                }
                                                label="Nombre"
                                                placeholder="P.e: Coca cola"
                                                variant="bordered"
                                                name='nombre'
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                {/* <label htmlFor="nombre" className="block text-sm/6 font-medium text-white">
                                    Precio compra
                                </label> */}
                                <div className="mt-2 text-white">
                                    {/* <div className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">workcation.com/</div> */}
                                    <Controller
                                        name='precioCompra'
                                        control={form.control}
                                        render={({ field: { value, onChange } }) => (
                                            <NumberInput
                                                classNames={{
                                                    clearButton: 'text-red-400',
                                                    inputWrapper: "border-2 border-gray-400/30 rounded-lg focus-within:!border-gray-400/50",
                                                }}
                                                isRequired
                                                isWheelDisabled
                                                value={value}
                                                onChange={(value) => onChange(Number(value))}
                                                name='precioCompra'
                                                className="w-full"
                                                label="Precio compra"
                                                placeholder="Ingrese el precio de compra"
                                                isClearable
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                {/* <label htmlFor="nombre" className="block text-sm/6 font-medium text-white">
                                    Precio venta
                                </label> */}
                                <div className="mt-2 text-white">
                                    {/* <div className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">workcation.com/</div> */}
                                    <Controller
                                        name='precioVenta'
                                        control={form.control}
                                        render={({ field: { value, onChange } }) => (
                                            <NumberInput
                                                classNames={{
                                                    clearButton: 'text-red-400',
                                                    inputWrapper: "border-2 border-gray-400/30 rounded-lg focus-within:!border-gray-400/50",
                                                }}
                                                isRequired
                                                isWheelDisabled
                                                value={value}
                                                onChange={(value) => onChange(Number(value))}
                                                name='precioVenta'
                                                className="w-full"
                                                label="Precio venta"
                                                placeholder="Ingrese el precio de venta"
                                                isClearable
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                <div className="mt-2 text-white">
                                    {/* <div className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">workcation.com/</div> */}
                                    <Controller
                                        name='precioTurista'
                                        control={form.control}
                                        render={({ field: { value, onChange } }) => (
                                            <NumberInput
                                                classNames={{
                                                    clearButton: 'text-red-400',
                                                    inputWrapper: "border-2 border-gray-400/30 rounded-lg focus-within:!border-gray-400/50",
                                                }}
                                                isRequired
                                                isWheelDisabled
                                                value={value}
                                                onChange={(value) => onChange(Number(value))}
                                                name='precioTurista'
                                                className="w-full"
                                                label="Precio hotel"
                                                placeholder="Ingrese el precio para hotel"
                                                isClearable
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                <div className="mt-2 text-white">
                                    {/* <div className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">workcation.com/</div> */}
                                    <Controller
                                        name='precioPersonal'
                                        control={form.control}
                                        render={({ field: { value, onChange } }) => (
                                            <NumberInput
                                                classNames={{
                                                    clearButton: 'text-red-400',
                                                    inputWrapper: "border-2 border-gray-400/30 rounded-lg focus-within:!border-gray-400/50",
                                                }}
                                                isRequired
                                                isWheelDisabled
                                                value={value}
                                                onChange={(value) => onChange(Number(value))}
                                                name='precioPersonal'
                                                className="w-full"
                                                label="Precio para personal"
                                                placeholder="Ingrese el precio para personal"
                                                isClearable
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                <div className="mt-2 text-white">
                                    {/* <div className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">workcation.com/</div> */}
                                    <Controller
                                        name='stock'
                                        control={form.control}
                                        render={({ field: { value, onChange } }) => (
                                            <NumberInput
                                                classNames={{
                                                    clearButton: 'text-red-400',
                                                    inputWrapper: "border-2 border-gray-400/30 rounded-lg focus-within:!border-gray-400/50",
                                                }}
                                                isRequired
                                                isWheelDisabled
                                                value={value}
                                                onChange={(value) => onChange(Number(value))}
                                                className="w-full"
                                                label="Stock"
                                                placeholder="Ingrese el stock"
                                                isClearable
                                            />
                                        )}
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                {/* <label htmlFor="lugarVenta" className="block text-sm/6 font-medium text-white">
                                    Lugar de venta
                                </label> */}
                                <div className="mt-2 text-white">
                                    {/* <div className="shrink-0 text-base text-gray-400 select-none sm:text-sm/6">workcation.com/</div> */}
                                    <Controller
                                        control={form.control}
                                        name='lugarVentaId'
                                        render={({ field: { value, onChange } }) => {
                                            return (
                                                <Select
                                                    isRequired
                                                    name='lugarVentaId'
                                                    value={value}
                                                    onChange={onChange}
                                                    selectedKeys={[value]}
                                                    defaultSelectedKeys={[value]}
                                                    className="w-full text-white"
                                                    label="Lugar de venta"
                                                    placeholder="Seleccione el lugar de venta"
                                                    classNames={{
                                                        mainWrapper: "border-2 border-gray-400/30 rounded-lg focus-within:!border-gray-400/50",
                                                    }}
                                                >
                                                    {lugares.map((place) => (
                                                        <SelectItem key={place.id}>{place.nombre}</SelectItem>
                                                    ))}
                                                </Select>
                                            )
                                        }}
                                    />
                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                {/* <label htmlFor="proveedor" className="block text-sm/6 font-medium text-white">
                                    proveedor
                                </label> */}
                                <div className="mt-2 text-white">
                                    <Controller
                                        control={form.control}
                                        name='proveedorId'
                                        render={({ field: { value, onChange } }) => {
                                            return (
                                                <Select
                                                    isRequired
                                                    className="w-full text-white"
                                                    name='proveedorId'
                                                    value={value}
                                                    selectedKeys={[value]}
                                                    defaultSelectedKeys={[value]}
                                                    onChange={onChange}
                                                    items={proveedores}
                                                    label="Proveedor"
                                                    placeholder="Seleccione el proveedor"
                                                    classNames={{
                                                        mainWrapper: "border-2 border-gray-400/30 rounded-lg focus-within:!border-gray-400/50",
                                                    }}
                                                >
                                                    {(proveedor) => <SelectItem key={proveedor.id}>{proveedor.nombre}</SelectItem>}
                                                </Select>
                                            )
                                        }}
                                    />

                                </div>
                            </div>

                            <div className="sm:col-span-4">
                                {/* <label htmlFor="categoria" className="block text-sm/6 font-medium text-white">
                                    Categoria
                                </label> */}
                                <div className="mt-2 text-white">
                                    <Controller
                                        control={form.control}
                                        name='categoriaId'
                                        render={({ field: { value, onChange } }) => {
                                            return (
                                                // <Select
                                                //     isRequired
                                                //     className="w-full text-white"
                                                //     name='categoriaId'
                                                //     value={value}
                                                //     onChange={onChange}
                                                //     items={categorias}
                                                //     label="Categoria"
                                                //     placeholder="Seleccione la categoria"
                                                //     classNames={{
                                                //         mainWrapper: "border-2 border-gray-400/30 rounded-lg focus-within:!border-gray-400/50",
                                                //     }}
                                                // >
                                                //     {(categoria) => <SelectItem key={categoria.id}>{categoria.nombre}</SelectItem>}
                                                // </Select>

                                                <div className='grid grid-cols-1 relative'>
                                                    <label className='absolute top-4 z-10 left-2 -translate-y-4 scale-82 transform text-gray-100 duration-300 peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:scale-100 peer-focus:top-2 peer-focus:-translate-y-2 peer-focus:scale-75 text-sm' htmlFor="categoriaId">Categoria</label>
                                                    <select
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-lg py-4 pr-8 pl-3 text-base text-zinc-50 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-950/40 sm:text-sm/6 bg-gray-50/5 hover:bg-gray-100/5 border-1 border-zinc-950/20"
                                                        name='categoriaId'
                                                        value={value}
                                                        onChange={onChange}
                                                        aria-placeholder="Seleccione la categoria"
                                                        required
                                                    >
                                                        <option value="">Seleccione la categoria</option>
                                                        {categorias.map((categoria) => (
                                                            <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>
                                                        ))}
                                                    </select>
                                                </div>
                                            )
                                        }}
                                    />
                                </div>
                            </div>

                            {/* <Select
                                    isRequired
                                    className="w-full"
                                    label="Proveedor"
                                    placeholder="Seleccione el proveedor"
                                >
                                    {proveedores.map((proveedor) => (
                                        <SelectItem key={proveedor.id}>{proveedor.nombre}</SelectItem>
                                    ))}
                                </Select> */}
                            {/* <Select
                                    isRequired
                                    className="w-full"
                                    label="Categoria"
                                    placeholder="Seleccione la categoria"
                                >
                                    {categoriaProducto.map((categoria) => (
                                        <SelectItem key={categoria.id}>{categoria.nombre}</SelectItem>
                                    ))}
                                </Select> */}

                            <div className="col-span-full">
                                <label htmlFor="cover-photo" className="block text-sm/6 font-medium text-white">
                                    {editMode ? 'Elige una nueva imagen' : 'Subir imagen'}
                                </label>
                                <div className="mt-2 flex justify-center rounded-lg border border-dashed border-white/25 px-6 py-10">
                                    <div className="text-center">
                                        {image ? <img
                                            id="logo"
                                            className="mx-auto size-28 rounded-md object-contain"
                                            src={image}
                                            alt=""
                                        /> : <PhotoIcon
                                            aria-hidden="true"
                                            className="mx-auto size-12 text-gray-300 dark:text-gray-600"
                                        />}
                                        <div className="mt-4 flex text-sm/6 text-gray-400">
                                            <label
                                                htmlFor="file-upload"
                                                className="relative cursor-pointer rounded-md bg-transparent font-semibold text-lime-400 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-lime-500 hover:text-lime-300"
                                            >
                                                <span>Subir una imagen</span>
                                                <input
                                                    {...form.register('imagen')}
                                                    id="file-upload"
                                                    name="imagen"
                                                    type="file"
                                                    className="sr-only"
                                                    accept='image/png, image/jpeg, image/gif, image/webp, image/jpg'
                                                    onChange={(e) => {
                                                        const file = e.target.files?.[0];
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
                                                    }}
                                                />
                                            </label>
                                            <p className="pl-1">o arrastre y soltar</p>
                                        </div>
                                        <p className="text-xs/5 text-gray-400">PNG, JPG, GIF menor a 2MB</p>
                                    </div>
                                </div>
                                {form.formState.errors.imagen && <p className='text-sm/6 text-red-500'>{form.formState.errors.imagen.message}</p>}
                                {/* <div className='py-10'>
                                    <p className='text-sm/6 font-semibold text-white'>Imagen cargada: </p>
                                    {image && <img
                                        id="cover-photo"
                                        className="mx-auto size-52 rounded-md"
                                        src={image}
                                        alt=""
                                    />}
                                </div> */}
                            </div>
                        </div>
                    </div>

                </div>

                <div className="mt-6 flex items-center justify-end gap-x-6">
                    <button onClick={() => router.back()} type="button" className="text-sm/6 font-semibold text-white">
                        Cancel
                    </button>
                    <button
                        disabled={status === 'executing'}
                        type="submit"
                        className={clsx('rounded-md bg-lime-500 px-3 py-2 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-500',
                            { 'cursor-not-allowed opacity-50': status === 'executing', }
                        )}
                    >
                        {editMode ? 'Editar' : 'Crear'}
                    </button>
                </div>
            </form>
        </>
    )
}

export default FormNewProduct
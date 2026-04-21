'use client';

import { Alquileres, Caja, Egresos, Ingresos, Producto, Proveedores, TipoComprobante, TipoDocumento, Venta } from '@/interfaces';
import React, { useEffect, useMemo, useState } from 'react';
import ModalAddProduct from './ModalAddProduct';
import { reabastecerStore } from '@/store/reabastecerStore';
import { CheckCircleIcon, ChevronDownIcon, PlusCircleIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { compraSchema } from '@/types/compra-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { compraAction } from '@/server/actions/compras/compra-action';
import { addToast, Tooltip, useDisclosure } from '@heroui/react';
import { UserPlusIcon } from '@heroicons/react/20/solid';
import Image from 'next/image';
import formatPrice from '@/lib/format-price';
import ModalNewProveedorForm from '../../proveedor/_ui/ModalNewProveedorForm';

interface IProps {
    caja: Caja;
    // egresos: Egresos[];
    // otrosIngresos: Ingresos[];
    // ingresosVenta: Ingresos[];
    // alquileres: Alquileres[];
    // ventas: Venta[]
    tipoDocumentos: TipoDocumento[],
    tiposComprobantes: TipoComprobante[]
    proveedores: Proveedores[]
    productos: Producto[]
}

// const products = [
//     {
//         id: 1,
//         title: 'Basic Tee',
//         href: '#',
//         price: '$32.00',
//         color: 'Black',
//         size: 'Large',
//         imageSrc: 'https://tailwindcss.com/plus-assets/img/ecommerce-images/checkout-page-02-product-01.jpg',
//         imageAlt: "Front of men's Basic Tee in black.",
//     },
//     {
//         id: 2,
//         title: 'Basic Tee',
//         href: '#',
//         price: '$32.00',
//         color: 'Sienna',
//         size: 'Large',
//         imageSrc: 'https://tailwindcss.com/plus-assets/img/ecommerce-images/checkout-page-02-product-02.jpg',
//         imageAlt: "Front of men's Basic Tee in sienna.",
//     },
// ]
const formaPago = [
    { id: 1, title: 'Efectivo' },
    { id: 2, title: 'Crédito' },
]

const FormReabastecer = ({
    caja,
    // egresos, 
    // otrosIngresos, 
    // ingresosVenta, 
    // alquileres, 
    // ventas, 
    tipoDocumentos,
    tiposComprobantes,
    proveedores,
    productos

}: IProps) => {
    // const [efectivo, setEfectivo] = useState(0);
    const [total, setTotal] = useState(0);
    const [igv, setIgv] = useState(0);
    const [montobase, setMontobase] = useState(0);
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const { handleOpen, idProducts, deleteProduct } = reabastecerStore();

    useEffect(() => {
        const total = idProducts.reduce((acc, product) => acc + product.cantidad * product.precioCompra, 0);
        const montoBase = total / 1.18;
        const igv = total - montoBase;
        setTotal(total);
        setIgv(igv);
        setMontobase(montoBase);
    }, [idProducts]);


    const { execute, status } = useAction(compraAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Compra hecha',
                        description: data.msg,
                        color: 'success',
                        shouldShowTimeoutProgress: true,
                    })
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                        shouldShowTimeoutProgress: true,
                    })
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Error en el servidor',
                color: 'danger',
                shouldShowTimeoutProgress: true,
            })
        }
    })

    const form = useForm<z.infer<typeof compraSchema>>({
        mode: 'all',
        resolver: zodResolver(compraSchema),
        defaultValues: {
            cajaId: caja.id,
            fechaComprobante: new Date(),
            idProveedor: '',
            isACredito: false,
            numeroComprobante: '',
            idsProductos: idProducts,
            comprobanteId: '',
            tipoPago: '',
        }
    });

    const onSubmit = (data: z.infer<typeof compraSchema>) => {
        if (idProducts.length === 0) {
            addToast({
                title: 'Error',
                description: 'Debe agregar al menos un producto, para reavastecer',
                color: 'danger',
                shouldShowTimeoutProgress: true,
                timeout: 2000,
            })
            return;
        }
        data.idsProductos = idProducts;
        if (data.tipoPago === '2') {
            data.isACredito = true;
        }
        execute(data);
    }

    return (
        <div className='bg-zinc-50 rounded-2xl'>

            <ModalAddProduct productos={productos} />
            <ModalNewProveedorForm
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                tipoDocumentos={tipoDocumentos}
            />

            <main className="mx-auto max-w-7xl px-4 pt-16 pb-24 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl lg:max-w-none">
                    <h1 className="sr-only">Checkout</h1>

                    <form onSubmit={form.handleSubmit(onSubmit)} className="lg:grid lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
                        <div>
                            <div>
                                <h2 className="text-2xl font-bold text-lime-600">Información de la compra</h2>
                            </div>

                            <div className="mt-10 border-t border-gray-200 pt-10">
                                <h2 className="text-lg font-medium text-gray-900">Shipping information</h2>

                                <div className="mt-4 grid grid-cols-1 gap-y-6 sm:grid-cols-2 sm:gap-x-4">

                                    <Controller
                                        control={form.control}
                                        name="comprobanteId"
                                        render={({ field: { value, onChange } }) => (
                                            <div>
                                                <label htmlFor="comprobanteId" className="block text-sm/6 font-medium text-gray-700">
                                                    Comprobante
                                                </label>
                                                <div className="mt-2 grid grid-cols-1">
                                                    <select
                                                        value={value}
                                                        onChange={onChange}
                                                        id="comprobanteId"
                                                        name="comprobanteId"
                                                        autoComplete="country-name"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-2 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6"
                                                    >
                                                        <option disabled value="">Seleccione un comprobante</option>
                                                        {tiposComprobantes.map((tipo) => (
                                                            <option key={tipo.id} value={tipo.id}>
                                                                {tipo.nombre}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <ChevronDownIcon
                                                        aria-hidden="true"
                                                        className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end fill-gray-500 sm:size-4"
                                                    />
                                                    {form.formState.errors.comprobanteId && (
                                                        <p className="mt-2 text-sm text-red-600">
                                                            {form.formState.errors.comprobanteId.message}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        )}
                                    />

                                    <Controller
                                        name="fechaComprobante"
                                        control={form.control}
                                        render={({ field: { value } }) => (
                                            <div>
                                                <label htmlFor="fechaComprobante" className="block text-sm/6 font-medium text-gray-700">
                                                    Fecha comprobante
                                                </label>
                                                <div className="mt-2">
                                                    <input
                                                        disabled
                                                        id="fechaComprobante"
                                                        name="fechaComprobante"
                                                        type="date"
                                                        value={value?.toISOString().split('T')[0]}
                                                        // defaultValue={ }
                                                        autoComplete="address-level2"
                                                        className="block w-full rounded-md bg-white px-3 py-2 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6"
                                                    />
                                                </div>
                                            </div>
                                        )}
                                    />
                                    {/* <div>
                                        <label htmlFor="city" className="block text-sm/6 font-medium text-gray-700">
                                            Fecha comprobante
                                        </label>
                                        <div className="mt-2">
                                            <input
                                                disabled
                                                id="fechaComprobante"
                                                name="fechaComprobante"
                                                type="date"
                                                // defaultValue={ }
                                                autoComplete="address-level2"
                                                className="block w-full rounded-md bg-white px-3 py-2 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6"
                                            />
                                        </div>
                                    </div> */}
                                    <Controller
                                        control={form.control}
                                        name='tipoPago'
                                        render={({ field: { value, onChange } }) => {
                                            return (
                                                <div>
                                                    <label htmlFor="tipoPago" className="block text-sm/6 font-medium text-gray-700">
                                                        Forma de pago
                                                    </label>
                                                    <div className="mt-2 grid grid-cols-1">
                                                        <select
                                                            id="tipoPago"
                                                            name="tipoPago"
                                                            value={value}
                                                            onChange={onChange}
                                                            autoComplete="country-name"
                                                            className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-2 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6"
                                                        >

                                                            <option className='opacity-50' disabled value="">Seleccione una forma de pago</option>
                                                            {formaPago.map((forma) => (
                                                                <option key={forma.id} value={forma.id}>
                                                                    {forma.title}
                                                                </option>
                                                            ))}
                                                        </select>
                                                        <ChevronDownIcon
                                                            aria-hidden="true"
                                                            className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end fill-gray-500 sm:size-4"
                                                        />
                                                    </div>
                                                    {form.formState.errors.tipoPago && (
                                                        <p className="mt-2 text-sm text-red-600">
                                                            {form.formState.errors.tipoPago.message}
                                                        </p>
                                                    )}
                                                </div>
                                            )
                                        }}
                                    />

                                    <Controller
                                        control={form.control}
                                        name='numeroComprobante'
                                        render={({ field: { value, onChange } }) => {
                                            return (
                                                <div>
                                                    <label htmlFor="numeroComprobante" className="block text-sm/6 font-medium text-gray-700">
                                                        Número del comprobante
                                                    </label>
                                                    <div className="mt-2">
                                                        <input
                                                            value={value}
                                                            onChange={onChange}
                                                            id="numeroComprobante"
                                                            name="numeroComprobante"
                                                            type="text"
                                                            autoComplete="postal-code"
                                                            className="block w-full rounded-md bg-white px-3 py-2 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6"
                                                        />
                                                        {form.formState.errors.numeroComprobante && (
                                                            <p className="mt-2 text-sm text-red-600">
                                                                {form.formState.errors.numeroComprobante.message}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        }}
                                    />

                                    {form.watch('tipoPago') === '2' && (
                                        <Controller
                                            control={form.control}
                                            name='numeroDiasCredito'
                                            render={({ field: { value, onChange } }) => {
                                                return (
                                                    <div>
                                                        <label htmlFor="numeroDiasCredito" className="block text-sm/6 font-medium text-gray-700">
                                                            Número de días de crédito
                                                        </label>
                                                        <div className="mt-2">
                                                            <input
                                                                name='numeroDiasCredito'
                                                                type="number"
                                                                id="numeroDiasCredito"
                                                                min={0}
                                                                value={value}
                                                                onChange={(e) => onChange(Number(e.target.value))}
                                                                className="block w-full rounded-md bg-white px-3 py-2 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6"
                                                            />
                                                        </div>
                                                        {form.formState.errors.numeroDiasCredito && (
                                                            <p className="mt-2 text-sm text-red-600">
                                                                {form.formState.errors.numeroDiasCredito.message}
                                                            </p>
                                                        )}
                                                    </div>
                                                )
                                            }}
                                        />
                                    )}

                                    <Controller
                                        name="idProveedor"
                                        control={form.control}
                                        render={({ field: { value, onChange } }) => (
                                            <div className="sm:col-span-2 relative">
                                                <label htmlFor="phone" className="block text-sm/6 font-medium text-gray-700">
                                                    Proveedor
                                                </label>
                                                <Tooltip content="Agregar proveedor" color='success' >
                                                    <UserPlusIcon
                                                        className='size-7 absolute right-1 top-0 text-lime-600 cursor-pointer hover:text-lime-700'
                                                        onClick={() => onOpen()}
                                                    />
                                                </Tooltip>
                                                <div className="mt-2 grid grid-cols-1">
                                                    <select
                                                        value={value}
                                                        onChange={onChange}
                                                        id="comprobante"
                                                        name="comprobante"
                                                        autoComplete="country-name"
                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-2 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6"
                                                    >
                                                        <option disabled value="">Seleccione un proveedor</option>
                                                        {proveedores.map((proveedor) => (
                                                            <option key={proveedor.id} value={proveedor.id}>
                                                                {proveedor.nombre}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <ChevronDownIcon
                                                        aria-hidden="true"
                                                        className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end fill-gray-500 sm:size-4"
                                                    />
                                                </div>
                                                {form.formState.errors.idProveedor && (
                                                    <p className="mt-2 text-sm text-red-600">
                                                        {form.formState.errors.idProveedor.message}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    />

                                </div>
                            </div>
                        </div>

                        {/* Order summary */}
                        <div className="mt-10 lg:mt-0">
                            <h2 className="text-lg font-medium text-gray-900">Orden de compra</h2>

                            <button
                                className="px-2 py-1 bg-lime-400 text-zinc-950 rounded-md cursor-pointer hover:bg-lime-500 flex items-center gap-2"
                                onClick={(e) => {
                                    e.preventDefault();
                                    handleOpen(true);
                                }}
                            >
                                Agregar producto compra
                                <PlusIcon className="size-5 text-zinc-950 font-bold" />
                            </button>
                            <div className="mt-4 rounded-lg border border-gray-200 bg-white shadow-xs">
                                <h3 className="sr-only">Orden de compra</h3>
                                <ul role="list" className="divide-y divide-gray-200">
                                    {idProducts.map((product, i) => (
                                        <li key={product.productoId} className="flex px-4 py-6 sm:px-6">
                                            <div className="shrink-0">
                                                <Image width={0} height={0} sizes='100vw' alt={product.nombre} src={product.imagen} className="w-8 rounded-md" />
                                            </div>

                                            <div className="ml-6 flex flex-1 flex-col">
                                                <div className="flex">
                                                    <div className="min-w-0 flex-1">
                                                        <h4 className="text-sm">
                                                            <div className="font-medium text-gray-700 hover:text-gray-800">
                                                                {product.nombre}
                                                            </div>
                                                        </h4>
                                                        {/* <p className="mt-1 text-sm text-gray-500">Costo: {product.precioCompra}</p> */}
                                                        {/* <p className="mt-1 text-sm text-gray-500">{product.cantidad}</p> */}
                                                    </div>

                                                    <div className="ml-4 flow-root shrink-0">
                                                        <button
                                                            type="button"
                                                            className="-m-2.5 flex items-center justify-center bg-white p-2.5 text-gray-400 hover:text-gray-500"
                                                        >
                                                            <span className="sr-only">Remove</span>
                                                            <TrashIcon
                                                                aria-hidden="true"
                                                                className="size-5 hover:text-red-400 cursor-pointer"
                                                                onClick={() => deleteProduct(product.productoId, i)}
                                                            />
                                                        </button>
                                                    </div>
                                                </div>

                                                <div className="flex flex-1 items-end justify-between pt-2">
                                                    <p className="mt-1 text-sm font-medium text-gray-900"> Costo: .S/ {product.precioCompra}</p>

                                                    <div className="ml-4 grid grid-cols-1 relative">
                                                        <div className='absolute -left-18 top-2'>Cantidad: </div>
                                                        <select
                                                            disabled
                                                            id="cantidad"
                                                            name="cantidad"
                                                            aria-label="Quantity"
                                                            className="col-start-1 row-start-1 w-full appearance-none rounded-md bg-white py-2 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6"
                                                        >
                                                            <option value={1}>{product.cantidad}</option>
                                                            {/* <option value={2}>2</option>
                                                            <option value={3}>3</option>
                                                            <option value={4}>4</option>
                                                            <option value={5}>5</option>
                                                            <option value={6}>6</option>
                                                            <option value={7}>7</option>
                                                            <option value={8}>8</option> */}
                                                        </select>
                                                        {/* <ChevronDownIcon
                                                            aria-hidden="true"
                                                            className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end fill-gray-500 sm:size-4"
                                                        /> */}
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                                <dl className="space-y-6 border-t border-gray-200 px-4 py-6 sm:px-6">
                                    <div className="flex items-center justify-between">
                                        <dt className="text-sm">Subtotal</dt>
                                        <dd className="text-sm font-medium text-gray-900">{formatPrice(montobase)}</dd>
                                    </div>
                                    {/* <div className="flex items-center justify-between">
                                        <dt className="text-sm">Shipping</dt>
                                        <dd className="text-sm font-medium text-gray-900">$5.00</dd>
                                    </div> */}
                                    <div className="flex items-center justify-between">
                                        <dt className="text-sm">IGV</dt>
                                        <dd className="text-sm font-medium text-gray-900">{formatPrice(igv)}</dd>
                                    </div>
                                    <div className="flex items-center justify-between border-t border-gray-200 pt-6">
                                        <dt className="text-base font-medium">Total</dt>
                                        <dd className="text-base font-medium text-gray-900">{formatPrice(total)}</dd>
                                    </div>
                                </dl>

                                <div className="border-t border-gray-200 px-4 py-6 sm:px-6">
                                    <button
                                        type="submit"
                                        className="w-full rounded-md border border-transparent bg-lime-400 px-4 py-3 text-base font-bold text-zinc-950 shadow-xs hover:bg-lime-500 focus:ring-2 focus:ring-lime-500 focus:ring-offset-2 focus:ring-offset-gray-50 focus:outline-hidden cursor-pointer"
                                    >
                                        Registrar orden de compra
                                    </button>
                                </div>
                            </div>
                        </div>
                    </form>
                </div>
            </main>

        </div>
    )
}

export default FormReabastecer
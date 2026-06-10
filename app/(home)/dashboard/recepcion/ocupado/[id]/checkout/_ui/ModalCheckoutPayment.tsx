'use client';

import { usePreOrderStore } from '@/store/preOrderStore'
import { Disclosure, DisclosureButton, DisclosurePanel } from '@headlessui/react'
import { addToast, Modal, ModalBody, ModalContent, ModalHeader, Spinner } from '@heroui/react';
import formatPrice from '@/lib/format-price';
import { ChevronDownIcon, MagnifyingGlassIcon, UsersIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { TipoComprobante, TipoDocumento, TipoPago } from '@/interfaces';
import { Controller, useForm } from 'react-hook-form';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';
import { useEffect, useRef, useState } from 'react';
import z from 'zod';
import { checkoutSchema } from '@/types/checkout-schema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { checkoutHospedajeAction } from '@/server/actions/hospedaje/checkout-hospedaje-action';
import { useRouter } from 'next/navigation';

const ModalCheckoutPayment = ({ tiposDePago, tiposDocumento, idRoom, tipoComprobante }: { tiposDePago: TipoPago[], tiposDocumento: TipoDocumento[], idRoom: string, tipoComprobante: TipoComprobante[] }) => {
    const { open, setOpen, dataToProcess, cleanDataToProcess, pagototal, cleanTotalPayment, cleanIsRoom, isRoom, dataRoom, dataExtra } = usePreOrderStore();
    // const rooms = usePreOrderStore((state) => state.dataRoom);
    // const extras = usePreOrderStore((state) => state.dataExtra);

    // const [totalpayment, setTotalpayment] = useState<number>(Number(pagototal));
    const [loading, setLoading] = useState(false);
    const [descuento, setDescuento] = useState(0);
    const descuentoRef = useRef<HTMLInputElement>(null);
    const router = useRouter()

    const { execute, status } = useAction(checkoutHospedajeAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Checkout realizado',
                        description: data.msg,
                        color: 'success'
                    });
                    router.push('/dashboard/recepcion');
                    setOpen(false);
                    // window.location.reload(); 
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger'
                    })
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'No se pudo realizar el checkout',
                color: 'danger'
            })
        }
    });

    const form = useForm<z.infer<typeof checkoutSchema>>({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            nombreCompleto: '',
            numeroDocumento: '',
            tipoComprobanteId: '',
            tipoDocumentoId: '',
            telefono: '',
            metodoPagoId: '',
            monto: pagototal,
            extras: [],
            direccion: '',
            discount: descuento,
        }
    });

    const onSubmit = (data: z.infer<typeof checkoutSchema>) => {
        if (descuento > pagototal) {
            addToast({
                title: 'Error',
                description: 'El descuento no puede ser mayor al monto a pagar',
                color: 'danger'
            })
            return;
        }
        data.roomId = idRoom;
        // console.log(data);
        if (isRoom) {
            // TODO: Handle room checkout
            // console.log(dataRoom);
            const habitacion = dataRoom.filter(room => room.id === 0);
            if (habitacion) {
                data.extras = dataRoom.filter(dRoom => {
                    return dRoom.id !== 0;
                }).map(dRoom => {
                    return dRoom.realId;
                });
                data.isRoom = true;
                execute(data);
            } else {
                data.extras = dataRoom.map(dRoom => {
                    return dRoom.realId;
                });
                execute(data);
            }
        } else {
            // TODO: Handle product checkout
            data.extras = dataExtra.map(dRoom => {
                return dRoom.realId;
            });
            execute(data);
        }
    }

    const searchDocument = async (tipo: string, numero: string) => {

        setLoading(true);

        const response = await getInfoDocumento(tipo, numero);

        if (!response) {
            setLoading(false);
            return;
        };

        setLoading(false);

        if (response.ok && response.isCurrent) {
            form.setValue('nombreCompleto', response.data.nombreCompleto);
        }

        if (response.ok && response.isDNI) {
            form.setValue('nombreCompleto', `${response.data.nombres} ${response.data.apellidos}`);
        }

        if (response.ok && response.isRuc) {
            form.setValue('nombreCompleto', response.data.name);
            form.setValue('direccion', response.data.address || '');
        }
    };

    useEffect(() => {
        if (!pagototal) return;
        const realTotal = pagototal;
        form.setValue('monto', realTotal);
    }, [pagototal])


    const handleDiscount = (desc: number) => {
        // TODO: Implement discount logic
        // console.log(descuentoRef.current?.value);
        setDescuento(desc);

        // setTotalpayment(total - desc);
    }

    return (
        <div>
            {loading ?
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/10 backdrop-blur-md h-dvh w-dvw">
                    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-lime-400"></div>
                </div>
                : null}
            <Modal
                size='full'
                backdrop='blur'
                isOpen={open}
                scrollBehavior={'inside'}
                onOpenChange={() => {
                    setOpen(false);
                    cleanDataToProcess();
                    cleanTotalPayment();
                    cleanIsRoom();
                    form.reset()
                }}
                onClose={() => {
                    setOpen(false);
                    cleanDataToProcess();
                    cleanTotalPayment();
                    cleanIsRoom();
                    form.reset()
                }}
                placement='center'
                className='p-2'
                isDismissable={false}
                isKeyboardDismissDisabled={true}
                closeButton={
                    <button
                        onClick={() => {
                            setOpen(false);
                            cleanDataToProcess();
                            cleanTotalPayment();
                            cleanIsRoom();
                        }}
                        className='group'
                    >
                        <XMarkIcon className='text-red-500 size-7 hover:rotate-180 transition-transform duration-300 cursor-pointer' />
                    </button>
                }
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1 text-2xl font-bold">Checkout</ModalHeader>
                            <ModalBody>
                                <main className="lg:flex lg:min-h-full lg:flex-row-reverse lg:overflow-hidden">
                                    {/* Mobile order summary */}
                                    <section aria-labelledby="order-heading" className="bg-gray-50 px-4 py-6 sm:px-6 lg:hidden">
                                        <Disclosure as="div" className="mx-auto max-w-lg">
                                            <div className="flex items-center justify-between">
                                                <h2 id="order-heading" className="text-lg font-medium text-gray-900">
                                                    Your Order
                                                </h2>
                                                <DisclosureButton className="group font-medium text-lime-600 hover:text-lime-500">
                                                    <span className="group-not-data-open:hidden">Hide full summary</span>
                                                    <span className="group-data-open:hidden">Show full summary</span>
                                                </DisclosureButton>
                                            </div>

                                            <DisclosurePanel>
                                                <ul className="absolute divide-y divide-gray-200 border-b border-gray-200 overflow-y-scroll">
                                                    {dataToProcess.map((data) => (
                                                        <li key={data.realId} className="flex space-x-6 py-2">
                                                            <img
                                                                alt={data.nombre}
                                                                src={data.imagen!}
                                                                className="size-40 flex-none rounded-md bg-gray-200 object-cover"
                                                            />
                                                            <div className="flex flex-col justify-between space-y-4">
                                                                <div className="space-y-1 text-sm font-medium">
                                                                    <h3 className="text-gray-900">{data.nombre}</h3>
                                                                    <p className="text-gray-900">{data.precioUnidad}</p>
                                                                    {/* <p className="text-gray-500">{data.color}</p> */}
                                                                    {/* <p className="text-gray-500">{data.size}</p> */}
                                                                </div>
                                                                {/* <div className="flex space-x-4">
                                                                    <button type="button" className="text-sm font-medium text-lime-600 hover:text-lime-500">
                                                                        Edit
                                                                    </button>
                                                                    <div className="flex border-l border-gray-300 pl-4">
                                                                        <button type="button" className="text-sm font-medium text-lime-600 hover:text-lime-500">
                                                                            Remove
                                                                        </button>
                                                                    </div>
                                                                </div> */}
                                                            </div>
                                                        </li>
                                                    ))}
                                                </ul>

                                                <form className="mt-10">
                                                    <label htmlFor="discount-code-mobile" className="block text-sm/6 font-medium text-gray-700">
                                                        Discount code
                                                    </label>
                                                    <div className="mt-2 flex space-x-4">
                                                        <input
                                                            id="discount-code-mobile"
                                                            name="discount-code-mobile"
                                                            type="text"
                                                            className="block w-full rounded-md bg-white px-3 py-2 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6"
                                                        />
                                                        <button
                                                            type="submit"
                                                            className="rounded-md bg-gray-200 px-4 text-sm font-medium text-gray-600 hover:bg-gray-300 focus:ring-2 focus:ring-lime-500 focus:ring-offset-2 focus:ring-offset-gray-50 focus:outline-hidden"
                                                        >
                                                            Apply
                                                        </button>
                                                    </div>
                                                </form>

                                                <dl className="mt-10 space-y-6 text-sm font-medium text-gray-500">
                                                    <div className="flex justify-between">
                                                        <dt>Subtotal</dt>
                                                        <dd className="text-gray-900">{formatPrice(parseFloat(((pagototal - descuento) / 1.18).toFixed(2)))}</dd>
                                                    </div>

                                                    <div className="flex justify-between">
                                                        <dt>IGV</dt>
                                                        <dd className="text-gray-900">{formatPrice((pagototal - descuento) - parseFloat(((pagototal - descuento) / 1.18).toFixed(2)))}</dd>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <dt className="flex">
                                                            Descuento
                                                            {/* <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 text-xs tracking-wide text-gray-600">
                                                                {formatPrice(descuento)}
                                                            </span> */}
                                                        </dt>
                                                        <dd className="text-gray-900">-{formatPrice(descuento)}</dd>
                                                    </div>
                                                    {/* <div className="flex justify-between">
                                                        <dt>Shipping</dt>
                                                        <dd className="text-gray-900">{shipping}</dd>
                                                    </div> */}
                                                </dl>
                                            </DisclosurePanel>

                                            <p className="mt-6 flex items-center justify-between border-t border-gray-200 pt-6 text-sm font-medium text-gray-900">
                                                <span className="text-base">Total</span>
                                                <span className="text-base">{pagototal}</span>
                                            </p>
                                        </Disclosure>
                                    </section>

                                    {/* Order summary */}
                                    <section aria-labelledby="summary-heading" className="hidden w-full max-w-md flex-col bg-gray-50 lg:flex">
                                        <h2 id="summary-heading" className="sr-only">
                                            Order summary
                                        </h2>

                                        <h1 className="text-lg font-semibold text-gray-900">Detalles del servicio</h1>
                                        <ul role="list" className="flex-auto divide-y divide-gray-200 overflow-y-auto px-6">
                                            {dataToProcess.map((data) => (
                                                <li key={data.realId} className="flex space-x-6 py-2">
                                                    <div className='relative size-12'>
                                                        <img
                                                            alt={data.nombre}
                                                            src={data.imagen!}
                                                            className="aspect-1 size-full flex-none rounded-md bg-gray-200 object-contain absolute"
                                                        />
                                                    </div>
                                                    <div className="flex flex-col justify-between space-y-4">
                                                        <div className="space-y-1 text-sm font-medium">
                                                            <h3 className="text-gray-900">{data.nombre}</h3>
                                                            <p className="text-gray-900">{formatPrice(Number(data.total))}</p>
                                                            <p className="text-gray-500">{data.cantidad} {data.id === 0 ? 'Noches' : 'Und.'}</p>
                                                            <p className="text-gray-500">{data.fecha}</p>
                                                        </div>
                                                        {/* <div className="flex space-x-4">
                                                            <button type="button" className="text-sm font-medium text-lime-600 hover:text-lime-500">
                                                                Edit
                                                            </button>
                                                            <div className="flex border-l border-gray-300 pl-4">
                                                                <button type="button" className="text-sm font-medium text-lime-600 hover:text-lime-500">
                                                                    Remove
                                                                </button>
                                                            </div>
                                                        </div> */}
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>

                                        <div className="sticky bottom-0 flex-none border-t border-gray-200 bg-gray-50 p-6">
                                            <div>
                                                <label htmlFor="discount" className="block text-sm/6 font-medium text-gray-700">
                                                    Descuento
                                                </label>
                                                <div className="mt-2 flex space-x-4">
                                                    <input
                                                        ref={descuentoRef}
                                                        id="discount"
                                                        name="discount"
                                                        type="number"
                                                        min={0}
                                                        onChange={e => {
                                                            if (e.target.value === '') {
                                                                setDescuento(0);
                                                                form.setValue('discount', Number(0))
                                                            } else {
                                                                setDescuento(parseFloat(e.target.value));
                                                                form.setValue('discount', Number(e.target.value))
                                                            }
                                                        }}
                                                        step={'0.01'}
                                                        className="block w-full rounded-md bg-white px-3 py-2 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-600 sm:text-sm/6"
                                                    />
                                                    <button
                                                        type="button"
                                                        className="rounded-md bg-gray-200 px-4 text-sm font-medium text-gray-600 hover:bg-gray-300 focus:ring-2 focus:ring-lime-500 focus:ring-offset-2 focus:ring-offset-gray-50 focus:outline-hidden"
                                                        onClick={() => {
                                                            handleDiscount(descuento);
                                                        }}
                                                    >
                                                        Aplicar
                                                    </button>
                                                </div>
                                            </div>

                                            <dl className="mt-10 space-y-6 text-sm font-medium text-gray-500">
                                                <div className="flex justify-between">
                                                    <dt>Subtotal</dt>
                                                    <dd className="text-gray-900">{formatPrice(parseFloat(((pagototal - descuento) / 1.18).toFixed(2)))}</dd>
                                                </div>

                                                <div className="flex justify-between">
                                                    <dt>IGV</dt>
                                                    <dd className="text-gray-900">{formatPrice((pagototal - descuento) - parseFloat(((pagototal - descuento) / 1.18).toFixed(2)))}</dd>
                                                </div>
                                                <div className="flex justify-between">
                                                    <dt className="flex">
                                                        Descuento
                                                        {/* <span className="ml-2 rounded-full bg-gray-200 px-2 py-0.5 text-xs tracking-wide text-gray-600">
                                                            {formatPrice(descuento)}
                                                        </span> */}
                                                    </dt>
                                                    <dd className="text-gray-900">-{formatPrice(descuento)}</dd>
                                                </div>
                                                {/* <div className="flex justify-between">
                                                    <dt>Shipping</dt>
                                                    <dd className="text-gray-900">{shipping}</dd>
                                                </div> */}
                                                <div className="flex items-center justify-between border-t border-gray-200 pt-6 text-gray-900">
                                                    <dt>Total</dt>
                                                    <dd className="text-base">{formatPrice(pagototal - descuento)}</dd>
                                                </div>
                                            </dl>
                                        </div>
                                    </section>

                                    {/* Checkout form */}
                                    <section
                                        aria-labelledby="payment-heading"
                                        className="flex-auto overflow-y-auto px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:px-8 lg:pt-0 lg:pb-24"
                                    >
                                        <h2 id="payment-heading" className="sr-only">
                                            Detalles del servicio
                                        </h2>

                                        <div className="mx-auto max-w-lg">

                                            <form onSubmit={form.handleSubmit(onSubmit)} className="">
                                                <h1 className="text-lg font-bold text-zinc-950">Datos para el pago</h1>
                                                <div className="grid grid-cols-12 gap-x-4 gap-y-2">

                                                    <div className="col-span-full">
                                                        <label htmlFor="tipoDocumentoId" className="block text-sm/6 text-zinc-950">
                                                            Tipo de documento
                                                        </label>
                                                        <Controller
                                                            control={form.control}
                                                            name='tipoDocumentoId'
                                                            render={({ field: { value, onChange } }) => {
                                                                return <div className="grid grid-cols-1">
                                                                    <select
                                                                        id="tipoDocumentoId"
                                                                        name="tipoDocumentoId"
                                                                        className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2 pr-8 pl-3 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lime-400 sm:text-sm/6 hover:bg-gray-100 border border-gray-500"
                                                                        value={value}
                                                                        onChange={onChange}
                                                                    >
                                                                        <option value="">Seleccione un tipo de documento</option>
                                                                        {tiposDocumento.map((tipo) => (
                                                                            <option key={tipo.id} value={tipo.id}>{tipo.nombre}</option>
                                                                        ))}
                                                                    </select>
                                                                    <ChevronDownIcon
                                                                        aria-hidden="true"
                                                                        className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-950 sm:size-4"
                                                                    />
                                                                </div>
                                                            }}
                                                        />
                                                    </div>

                                                    <div className="col-span-full">
                                                        <label htmlFor="numeroDocumento" className="block text-sm/6 font-medium text-zinc-950">
                                                            Número de documento
                                                        </label>
                                                        <div className="flex">
                                                            <Controller
                                                                control={form.control}
                                                                name='numeroDocumento'
                                                                render={({ field: { value, onChange } }) => {
                                                                    return (
                                                                        <div className="-mr-px grid grow grid-cols-1 focus-within:relative">
                                                                            <input
                                                                                id="numeroDocumento"
                                                                                name="numeroDocumento"
                                                                                type="number"
                                                                                placeholder="Número de documento"
                                                                                className="col-start-1 row-start-1 block w-full rounded-l-xl bg-white py-2 pr-3 pl-10 text-base text-zinc-950 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-400 sm:pl-9 sm:text-sm/6 border-gray-500 border"
                                                                                value={value}
                                                                                onChange={(v) => {
                                                                                    if (form.watch('tipoDocumentoId') === '') {
                                                                                        addToast({
                                                                                            title: 'Error',
                                                                                            description: 'Debe seleccionar un tipo de documento antes de ingresar el número de documento',
                                                                                            color: 'warning',
                                                                                        });
                                                                                        onChange('');
                                                                                        return;
                                                                                    }
                                                                                    onChange(v.target.value);
                                                                                }}
                                                                            />
                                                                            <UsersIcon
                                                                                aria-hidden="true"
                                                                                className="pointer-events-none col-start-1 row-start-1 ml-3 size-5 self-center text-gray-500 sm:size-4"
                                                                            />
                                                                        </div>
                                                                    )
                                                                }}
                                                            />
                                                            <button
                                                                onClick={async () => {
                                                                    if (form.watch('tipoDocumentoId').length === 0 || form.watch('tipoDocumentoId') === '') {
                                                                        addToast({
                                                                            title: 'Error',
                                                                            description: 'Debe seleccionar un tipo de documento antes de buscar',
                                                                            color: 'warning',
                                                                        });
                                                                        return;
                                                                    }
                                                                    await searchDocument(form.watch('tipoDocumentoId'), form.watch('numeroDocumento'));
                                                                }}
                                                                type="button"
                                                                className="flex shrink-0 items-center gap-x-1.5 rounded-r-xl bg-white px-3 py-2 text-sm font-semibold text-white outline-1 -outline-offset-1 outline-gray-700 hover:bg-gray-100 focus:relative focus:outline-2 focus:-outline-offset-2 focus:outline-lime-400"
                                                            >
                                                                <MagnifyingGlassIcon aria-hidden="true" className="-ml-0.5 size-6 text-zinc-950" />
                                                            </button>
                                                        </div>
                                                        {form.formState.errors.numeroDocumento && <p className="text-red-500 text-sm">{form.formState.errors.numeroDocumento.message}</p>}
                                                    </div>

                                                    <div className="col-span-full">
                                                        <Controller
                                                            control={form.control}
                                                            name="nombreCompleto"
                                                            render={({ field: { value, onChange } }) => (
                                                                <div>
                                                                    <label htmlFor="nombreCompleto" className="block text-sm/6 font-medium text-gray-700">
                                                                        Nombre completo
                                                                    </label>
                                                                    <div className="">
                                                                        <input
                                                                            value={value}
                                                                            onChange={onChange}
                                                                            id="nombreCompleto"
                                                                            name="nombreCompleto"
                                                                            type="text"
                                                                            autoComplete="nombreCompleto"
                                                                            className="col-start-1 row-start-1 block w-full rounded-xl bg-white py-2 px-3 text-base text-zinc-950 focus:outline-2 focus:-outline-offset-2 focus:outline-lime-400 sm:text-sm/6 border-gray-500 border"
                                                                        />
                                                                    </div>
                                                                    {form.formState.errors.nombreCompleto && <p className="text-red-500 text-sm">{form.formState.errors.nombreCompleto.message}</p>}
                                                                </div>
                                                            )}
                                                        />
                                                    </div>

                                                    <div className="col-span-full">
                                                        <Controller
                                                            control={form.control}
                                                            name='metodoPagoId'
                                                            render={({ field: { value, onChange } }) => {
                                                                return (
                                                                    <div>
                                                                        <label htmlFor="metodoPagoId" className="block text-sm/6 font-medium text-gray-700">
                                                                            Método de Pago
                                                                        </label>
                                                                        <select
                                                                            name="metodoPagoId"
                                                                            value={value}
                                                                            onChange={onChange}
                                                                            className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2 pr-8 pl-3 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lime-400 sm:text-sm/6 hover:bg-gray-100 border border-gray-500"
                                                                        >
                                                                            <option value="">Seleccione un método de pago</option>
                                                                            {tiposDePago.map((method) => (
                                                                                <option key={method.id} value={method.id}>
                                                                                    {method.nombre}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                        {form.formState.errors.metodoPagoId && <p className="text-red-500 text-sm">{form.formState.errors.metodoPagoId.message}</p>}
                                                                    </div>
                                                                );
                                                            }}
                                                        />
                                                    </div>

                                                    <div className="col-span-full">
                                                        <label htmlFor="direccion" className="block text-sm/6 text-zinc-950">
                                                            Dirección
                                                        </label>
                                                        <Controller
                                                            control={form.control}
                                                            name='direccion'
                                                            render={({ field: { value, onChange } }) => (
                                                                <input
                                                                    value={String(value)}
                                                                    onChange={onChange}
                                                                    id="direccion"
                                                                    name="direccion"
                                                                    type="text"
                                                                    aria-describedby="price-currency"
                                                                    className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2 pr-8 pl-3 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lime-400 sm:text-sm/6 hover:bg-gray-100 border border-gray-500"
                                                                    title="Ingrese la dirección"
                                                                    placeholder="Av. Principal 123"
                                                                />
                                                            )}
                                                        />
                                                    </div>

                                                    <div className='col-span-full'>
                                                        <label htmlFor="telefono" className="block text-sm/6  text-zinc-950">
                                                            Teléfono
                                                        </label>
                                                        <Controller
                                                            control={form.control}
                                                            name='telefono'
                                                            render={({ field: { value, onChange }, fieldState: { error } }) => (
                                                                <input
                                                                    value={String(value)}
                                                                    onChange={onChange}
                                                                    id="telefono"
                                                                    name="telefono"
                                                                    type="tel"
                                                                    aria-describedby="price-currency"
                                                                    className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2 pr-8 pl-3 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lime-400 sm:text-sm/6 hover:bg-gray-100 border border-gray-500"
                                                                    title="Ingrese un número de teléfono de 9 dígitos"
                                                                    placeholder="923456789"
                                                                />
                                                            )}
                                                        />
                                                        {form.formState.errors.telefono && <p className="text-red-500 text-sm">{form.formState.errors.telefono.message}</p>}
                                                    </div>

                                                    <div className="col-span-full">
                                                        <Controller
                                                            control={form.control}
                                                            name='tipoComprobanteId'
                                                            render={({ field: { value, onChange } }) => {
                                                                return (
                                                                    <div>
                                                                        <label htmlFor="tipoComprobanteId" className="block text-sm/6 font-medium text-gray-700">
                                                                            Tipo de Comprobante
                                                                        </label>
                                                                        <select
                                                                            name="tipoComprobanteId"
                                                                            value={value}
                                                                            onChange={onChange}
                                                                            className="col-start-1 row-start-1 w-full appearance-none rounded-xl py-2 pr-8 pl-3 text-base text-zinc-950 outline-1 -outline-offset-1 outline-white/10 *:bg-gray-800 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lime-400 sm:text-sm/6 hover:bg-gray-100 border border-gray-500"
                                                                        >
                                                                            <option value="">Seleccione un tipo de comprobante</option>
                                                                            {tipoComprobante.map((method) => (
                                                                                <option key={method.id} value={method.id}>
                                                                                    {method.nombre}
                                                                                </option>
                                                                            ))}
                                                                        </select>
                                                                        {form.formState.errors.metodoPagoId && <p className="text-red-500 text-sm">{form.formState.errors.metodoPagoId.message}</p>}
                                                                    </div>
                                                                );
                                                            }}
                                                        />
                                                    </div>

                                                </div>

                                                {/* <div className="mt-6 flex gap-3">
                                                    <div className="flex h-5 shrink-0 items-center">
                                                        <div className="group grid size-4 grid-cols-1">
                                                            <input
                                                                defaultChecked
                                                                id="same-as-shipping"
                                                                name="same-as-shipping"
                                                                type="checkbox"
                                                                className="col-start-1 row-start-1 appearance-none rounded-sm border border-gray-300 bg-white checked:border-lime-600 checked:bg-lime-600 indeterminate:border-lime-600 indeterminate:bg-lime-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-600 disabled:border-gray-300 disabled:bg-gray-100 disabled:checked:bg-gray-100 forced-colors:appearance-auto"
                                                            />
                                                            <svg
                                                                fill="none"
                                                                viewBox="0 0 14 14"
                                                                className="pointer-events-none col-start-1 row-start-1 size-3.5 self-center justify-self-center stroke-white group-has-disabled:stroke-gray-950/25"
                                                            >
                                                                <path
                                                                    d="M3 8L6 11L11 3.5"
                                                                    strokeWidth={2}
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    className="opacity-0 group-has-checked:opacity-100"
                                                                />
                                                                <path
                                                                    d="M3 7H11"
                                                                    strokeWidth={2}
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    className="opacity-0 group-has-indeterminate:opacity-100"
                                                                />
                                                            </svg>
                                                        </div>
                                                    </div>
                                                    <label htmlFor="same-as-shipping" className="text-sm font-medium text-gray-900">
                                                        Billing address is the same as shipping address
                                                    </label>
                                                </div> */}

                                                <button
                                                    type="submit"
                                                    className="mt-6 w-full rounded-md border border-transparent bg-lime-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-lime-700 focus:ring-2 focus:ring-lime-500 focus:ring-offset-2 focus:outline-hidden"
                                                >
                                                    Pagar {formatPrice(pagototal - descuento)}
                                                </button>

                                                {/* <p className="mt-6 flex justify-center text-sm font-medium text-gray-500">
                                                    <LockClosedIcon aria-hidden="true" className="mr-1.5 size-5 text-gray-400" />
                                                    Payment details stored in plain text
                                                </p> */}
                                            </form>
                                        </div>
                                    </section>
                                </main>
                            </ModalBody>
                            {/* <CloseButton>
                                Cerrar
                            </CloseButton> */}
                        </>
                    )}
                </ModalContent>
            </Modal>
        </div>
    )
}

export default ModalCheckoutPayment
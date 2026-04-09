import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react';
import React, { Fragment, useEffect, useState } from 'react'
import { ProductoOrder } from './Store';
import { MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { addToast, Input, Select, SelectItem } from '@heroui/react';
import formatPrice from '@/lib/format-price';
import { TipoComprobante, TipoDocumento, TipoPago } from '@/interfaces';
import { ventaStore } from '@/store/ventaStore';
import { useAction } from 'next-safe-action/hooks';
import { comprobanteVentaMarketAction } from '@/server/actions/comprobantes/comprobante-venta-market-action';
import { useRouter } from 'next/navigation';
import { getInfoDocumento } from '@/server/actions/get-info-reservante';
import { Controller, useForm } from 'react-hook-form';
import z from 'zod';
import { pagarOrdenSchema } from '@/types/pagar-orden-schema';
import { zodResolver } from '@hookform/resolvers/zod';

interface ModalPayOrdenProps {
    total: number;
    openmodal: boolean;
    setOpenmodal: (open: boolean) => void;
    orden: ProductoOrder[];
    // setLoading?: (loading: boolean) => void;
    setOrden: (orden: any[]) => void;
    tiposComprobantes: TipoComprobante[];
    habitacionId: string | undefined;
    tiposDePago: TipoPago[];
    tiposDocumentos: TipoDocumento[],
}


const ModalPayOrder = ({ total, openmodal, setOpenmodal, orden, setOrden, tiposComprobantes, habitacionId = '', tiposDePago, tiposDocumentos }: ModalPayOrdenProps) => {
    // console.log(tiposDePago);
    const [pago, setPago] = useState(0);
    const [vuelto, setVuelto] = useState<number>(0);
    const [loading, setLoadingState] = useState(false);
    const [tipoPagoId, setTipoPagoId] = useState('');
    const [tipocomprobante, setTipocomprobante] = useState('');
    // const [tipoComprobanteId, setTipoComprobanteId] = useState<string>('');
    // const [tipoDePagoId, setTipoDePagoId] = useState<string>('');
    // const [cliente, setCliente] = useState('');
    // const [numeroDocumento, setNumeroDocumento] = useState('');
    // const [direccion, setDireccion] = useState('');
    const form = useForm<z.infer<typeof pagarOrdenSchema>>({
        resolver: zodResolver(pagarOrdenSchema),
        defaultValues: {
            tipoComprobanteId: '',
            tipoDePagoId: '',
            tipoDeDocumentoId: '',
            cliente: '',
            numeroDocumento: '',
            direccion: '',
        }
    });
    const { clearLugarId, clearOrder, clearTipoCliente, ordenes, lugarId, tipocliente } = ventaStore();
    const router = useRouter();

    const { execute, status } = useAction(comprobanteVentaMarketAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Exito',
                        description: data.msg,
                        color: 'success'
                    });
                    // setTipoComprobanteId('');
                    clearLugarId();
                    clearOrder();
                    clearTipoCliente();
                    setOpenmodal(false);
                    router.push(`/dashboard/recivos/${data.data?.id}`);
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger'
                    })
                }
            }
        },
        onError: (error) => {
            addToast({
                title: 'Error',
                description: 'Error al procesar el pago',
                color: 'danger'
            })
        }
    });

    useEffect(() => {
        if (orden.length === 0) return;
        const elVuelto = Number(pago) - Number(total);
        setVuelto(Number(elVuelto.toFixed(2)));
        // eslint-disable-next-line
    }, [pago, total])

    const handlePayment = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPago(Number(e.target.value));
    }

    const onSubmit = (data: z.infer<typeof pagarOrdenSchema>) => {

        setLoadingState(true);
        //if (vuelto < 0 || pago <= 0) {
        const tipoSeleccionado = tiposDePago.find((tipo) => tipo.id === data.tipoDePagoId);
        if (!tipoSeleccionado) {
            addToast({
                title: 'Error',
                description: 'Tipo de pago no encontrado',
                color: 'danger'
            });
            setLoadingState(false);
            return;
        }
        // setLoadingState(false);
        // console.log(tipoSeleccionado);
        // return;
        if (habitacionId !== '') {
            // execute({
            //     order: ordenes,
            //     lugarId: lugarId,
            //     tipocliente: tipocliente,
            //     total: total,
            //     habitacionId: habitacionId,
            //     tipoComprobanteId: data.tipoComprobanteId,
            //     tipoDePagoId: data.tipoDePagoId,
            //     tipoDeDocumentoId: data.tipoDeDocumentoId,
            //     cliente: data.cliente,
            //     direccion: data.direccion,
            //     numeroDocumento: data.numeroDocumento,
            // })
            // setLoadingState(false);
            // addToast({
            //     title: 'Todo bien',
            //     timeout: 1000,
            //     color: 'success',
            // })
            if (vuelto < 0 || pago <= 0) {
                addToast({
                    title: 'Error',
                    description: 'No recivio la cantidad suficiente de pago',
                    timeout: 2000,
                    color: 'warning',
                });
                setLoadingState(false);
                return;
            } else {
                execute({
                    order: ordenes,
                    lugarId: lugarId,
                    tipocliente: tipocliente,
                    total: total,
                    habitacionId: habitacionId,
                    tipoComprobanteId: data.tipoComprobanteId,
                    tipoDePagoId: data.tipoDePagoId,
                    tipoDeDocumentoId: data.tipoDeDocumentoId,
                    cliente: data.cliente,
                    direccion: data.direccion,
                    numeroDocumento: data.numeroDocumento,
                });
            }

        } else {
            if (vuelto < 0 || pago <= 0) {
                addToast({
                    title: 'Error',
                    description: 'No recivio la cantidad suficiente de pago',
                    timeout: 2000,
                    color: 'warning',
                });
                setLoadingState(false);
                return;
            } else {
                // execute({
                //     order: ordenes,
                //     lugarId: lugarId,
                //     tipocliente: tipocliente,
                //     total: total,
                //     habitacionId: habitacionId,
                //     tipoComprobanteId: data.tipoComprobanteId,
                //     tipoDePagoId: data.tipoDePagoId,
                //     tipoDeDocumentoId: data.tipoDeDocumentoId,
                //     cliente: data.cliente,
                //     direccion: data.direccion,
                //     numeroDocumento: data.numeroDocumento,
                // })
                execute({
                    order: ordenes,
                    lugarId: lugarId,
                    tipocliente: tipocliente,
                    total: total,
                    habitacionId: habitacionId,
                    tipoComprobanteId: data.tipoComprobanteId,
                    tipoDePagoId: data.tipoDePagoId,
                    tipoDeDocumentoId: data.tipoDeDocumentoId,
                    cliente: data.cliente,
                    direccion: data.direccion,
                    numeroDocumento: data.numeroDocumento,
                });

            }
        }
    }

    const pagarOrden = async () => {
        setLoadingState(true);
        if (vuelto < 0 || pago <= 0) {
            addToast({
                title: 'Error',
                description: 'No recivio la cantidad suficiente de pago',
                timeout: 2000,
                color: 'warning',
            });
            setLoadingState(false);
            return;
        } else {
            // if (tipoDePagoId.trim.length === 0 || tipoDePagoId === '') {
            //     addToast({
            //         title: 'Error en tipo de pago',
            //         description: 'Debe seleccionar un tipo de pago',
            //         color: 'danger'
            //     })
            //     return;
            // }
            // if (tipoComprobanteId.trim.length === 0 || tipoComprobanteId === '') {
            //     addToast({
            //         title: 'Error en tipo de comprobante',
            //         description: 'Debe seleccionar un tipo de comprobante',
            //         color: 'danger'
            //     })
            //     return;
            // }
            // execute({
            //     order: ordenes,
            //     lugarId: lugarId,
            //     tipocliente: tipocliente,
            //     total: total,
            //     habitacionId: habitacionId,
            //     tipoComprobanteId: tipoComprobanteId,
            //     tipoDePagoId: tipoDePagoId,
            // })
            // const sendData = {
            //     orden,
            //     usuario,
            // }
            // const data = await crearOrden(sendData);
            // console.log(data);
            // setLoading(false);
            // if (data.ok === false) {
            //     toast.error(data.msg, {
            //         position: "top-right",
            //         autoClose: 1000,
            //         hideProgressBar: false,
            //         closeOnClick: true,
            //         pauseOnHover: true,
            //         draggable: true,
            //         progress: undefined,
            //         theme: "dark",
            //     });
            // } else {
            //     setPago(0);
            //     setOrden([]);
            //     toast.success(data.msg, {
            //         position: "top-right",
            //         autoClose: 1000,
            //         hideProgressBar: false,
            //         closeOnClick: true,
            //         pauseOnHover: true,
            //         draggable: true,
            //         progress: undefined,
            //         theme: "dark",
            //     });
            //     setOpenmodal(false);
            // }
        }
    }

    const imprimirBoletaPago = async () => { }

    useEffect(() => {
        if (habitacionId === '') {
            const tipoPagoSeleccionado = tiposDePago.find((tipo) => tipo.nombre === "Falta pagar");
            if (tipoPagoSeleccionado) {
                setTipoPagoId(tipoPagoSeleccionado.id);
            }
            return;
        } else {
            const tipoPagoSeleccionado = tiposDePago.find((tipo) => tipo.nombre === "Falta pagar");
            const tipoComprobanteDefault = tiposComprobantes.find((tipo) => tipo.nombre === "Ticket");
            if (tipoPagoSeleccionado) {
                form.setValue('tipoDePagoId', tipoPagoSeleccionado.id);
                setTipoPagoId(tipoPagoSeleccionado.id);
                if (tipoComprobanteDefault) {
                    form.setValue('tipoComprobanteId', tipoComprobanteDefault.id.toString());
                    setTipocomprobante(tipoComprobanteDefault.id.toString());
                }
            }
            return;
        }
    }, [habitacionId])


    const searchDocument = async (tipo: string, numero: string) => {
        // console.log({ tipo, numero });
        // return;
        setLoadingState(true);
        const response = await getInfoDocumento(tipo, numero);
        if (!response) {
            setLoadingState(false);
            return;
        };
        setLoadingState(false);
        if (response.ok && response.isDNI) {
            form.setValue('cliente', `${response.data.nombres} ${response.data.apellidos}`);
        }
        if (response.ok && response.isRuc) {
            form.setValue('cliente', response.data.name);
            form.setValue('direccion', response.data.address || '');
        }
    };

    return (
        <div>
            {
                status === 'executing' || loading
                    ?
                    <div className="fixed inset-0 bg-black/5 flex items-center justify-center z-50 h-full w-full backdrop-blur-2xl">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-400 "></div>
                    </div>
                    :
                    null
            }
            <Transition show={openmodal || false} as={Fragment}>
                <Dialog
                    as="div"
                    className="fixed z-20 inset-0 overflow-y-auto min-h-full"
                    onClose={() => setOpenmodal(true)}
                >
                    <div className="flex text-center md:block md:px-2 lg:px-4 overflow-y-auto" style={{ fontSize: 0 }}>
                        {/* {data} */}
                        {/* {loading && <Loading />} */}
                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0"
                            enterTo="opacity-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100"
                            leaveTo="opacity-0"
                        >
                            <DialogPanel
                                className="hidden fixed inset-0 bg-zinc-950/5 transition-opacity md:block backdrop-blur-2xl overflow-y-auto"
                                onClick={() => setOpenmodal(false)}
                            />
                        </TransitionChild>

                        {/* This element is to trick the browser into centering the modal contents. */}
                        <span className="hidden md:inline-block md:align-middle md:h-screen" aria-hidden="true">
                            &#8203;
                        </span>
                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
                            enterTo="opacity-100 translate-y-0 md:scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 translate-y-0 md:scale-100"
                            leaveTo="opacity-0 translate-y-4 md:translate-y-0 md:scale-95"
                        >
                            <div
                                className="flex text-base text-left transform transition w-full md:inline-block md:max-w-2xl md:my-6 md:align-middle lg:max-w-3xl"
                            >
                                <div
                                    className="w-full relative flex items-center align-middle px-4 pt-14 pb-8 overflow-y-auto shadow-2xl sm:px-3 md:p-6 rounded-lg md:max-w-2xl justify-center lg:max-w-5xl bg-white"
                                    style={{ boxShadow: '0px 10px 50px rgba(0, 0, 0, 0.4)', border: '0.5px solid rgba(255, 255, 255, 0.2)' }}
                                >
                                    <div className="min-h-full flex flex-col justify-center sm:px-6 lg:px-8 w-full">

                                        {/* inicio field */}
                                        <div className="bg-white">
                                            {/* Background color split screen for large screens */}
                                            <div className="hidden lg:block absolute top-0 left-0 w-1/2 h-full bg-white" aria-hidden="true" />
                                            <div className="hidden lg:block absolute top-0 right-0 w-1/2 h-full bg-zinc-800" aria-hidden="true" />
                                            <button
                                                type="button"
                                                className="absolute top-3 right-0 text-red-500 hover:text-red-600 sm:top-5 sm:right-6 md:top-6 md:right-6 lg:top-8 lg:right-8 focus:outline-none border-2 rounded-lg border-red-500 font-extrabold hover:rotate-180"
                                                onClick={() => setOpenmodal(false)}
                                            >
                                                <span className="sr-only">Close</span>
                                                <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                                            </button>

                                            <header className="relative max-w-7xl mx-auto bg-zinc-800 py-2 lg:bg-transparent lg:grid lg:grid-cols-2 lg:gap-x-8 lg:px-8 rounded-t-2xl">
                                                <div className="max-w-2xl mx-auto flex px-4 lg:max-w-lg lg:w-full lg:px-0">
                                                    <div className="sm:mx-auto sm:w-full sm:max-w-md mb-3">
                                                        <h2 className="text-center text-3xl text-transparent bg-linear-to-r from-lime-500 to-[#00C9A0] bg-clip-text font-bold">Pagar Orden</h2>
                                                    </div>
                                                </div>
                                            </header>

                                            <main className="relative grid grid-cols-1 gap-x-16 max-w-7xl mx-auto lg:grid-cols-2">
                                                <h1 className="sr-only">Checkout</h1>

                                                <section
                                                    aria-labelledby="summary-heading"
                                                    className="bg-zinc-800 text-lime-300 pt-6 pb-12 md:px-10 lg:max-w-lg lg:w-full lg:mx-auto lg:px-0 lg:pt-0 lg:pb-24 lg:bg-transparent lg:row-start-1 lg:col-start-2 rounded-b-2xl"
                                                >
                                                    <div className="max-w-2xl mx-auto px-4 lg:max-w-none lg:px-0">
                                                        <h2 id="summary-heading" className="sr-only">
                                                            Order summary
                                                        </h2>

                                                        <dl>
                                                            <dt className="text-sm font-bold">Total a Pagar</dt>
                                                            <dd className="mt-1 text-3xl font-extrabold text-white pb-2">{formatPrice(total)}</dd>
                                                        </dl>

                                                        <dl className="text-sm font-medium space-y-6 border-t border-white border-opacity-10 pt-6">
                                                            <div className="flex items-center justify-between">
                                                                <dt>recivi: </dt>
                                                                <dd>{formatPrice(pago)}</dd>
                                                            </div>

                                                            <div className="flex items-center justify-between">
                                                                <dt>Total: </dt>
                                                                <dd>{formatPrice(total)}</dd>
                                                            </div>

                                                            {/* <div className="flex items-center justify-between">
                                                            <dt>Taxes</dt>
                                                            <dd>$47.60</dd>
                                                        </div> */}

                                                            <div className="flex items-center justify-between border-t border-white border-opacity-10 text-white pt-6">
                                                                <dt className="text-xl">Vuelto</dt>
                                                                <dd className={`text-xl ${vuelto < 0 ? 'text-red-600' : 'text-lime-50'}`}>{formatPrice(vuelto)}</dd>
                                                            </div>
                                                        </dl>
                                                    </div>
                                                </section>

                                                <section
                                                    aria-labelledby="payment-and-shipping-heading"
                                                    className="py-2 lg:max-w-lg lg:w-full lg:mx-auto lg:pt-0 lg:row-start-1 lg:col-start-1"
                                                >
                                                    <h2 id="payment-and-shipping-heading" className="sr-only">
                                                        Payment and shipping details
                                                    </h2>

                                                    <form onSubmit={form.handleSubmit(onSubmit)}>
                                                        <div className="max-w-2xl mx-auto px-4 lg:max-w-none lg:px-0">

                                                            <div className="mt-2">
                                                                {/* <h3 id="payment-heading" className="text-lg font-medium text-gray-900">
                                                                    Payment details
                                                                </h3> */}

                                                                <div className="mt-6 grid grid-cols-3 sm:grid-cols-4 gap-y-1 gap-x-4">
                                                                    <div className="col-span-3 sm:col-span-4 mb-4">
                                                                        <label htmlFor="card-number" className="block text-sm font-bold text-gray-700">
                                                                            Monto recivido
                                                                        </label>
                                                                        <div className="mt-1">
                                                                            <input
                                                                                type="number"
                                                                                id="card-number"
                                                                                name="card-number"
                                                                                autoComplete="cc-number"
                                                                                value={pago}
                                                                                className="block w-full border-gray-600 rounded-md shadow-sm focus:ring-lime-500 focus:border-lime-500 sm:text-sm placeholder-gray-400 px-3 py-2"
                                                                                placeholder='ingrese el monto recivido'
                                                                                min={0}
                                                                                onChange={handlePayment}
                                                                            />
                                                                        </div>
                                                                    </div>

                                                                    <div>
                                                                        <div className="mt-1">
                                                                            <button
                                                                                type='button'
                                                                                className='bg-lime-500 rounded-lg px-1 py-1 text-white font-semibold cursor-pointer'
                                                                                onClick={() => {
                                                                                    setPago(Number(100));
                                                                                }}
                                                                            >
                                                                                .S/100
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <div>
                                                                        <div className="mt-1">
                                                                            <button
                                                                                type='button'
                                                                                className='bg-red-500 rounded-lg px-1 py-1 text-white font-semibold cursor-pointer'
                                                                                onClick={() => {
                                                                                    setPago(Number(50))
                                                                                }}
                                                                            >
                                                                                .S/50
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <div>
                                                                        <div className="mt-1">
                                                                            <button
                                                                                type='button'
                                                                                className='bg-pink-500 rounded-lg px-1 py-1 text-white font-semibold cursor-pointer'
                                                                                onClick={() => {
                                                                                    setPago(Number(20))
                                                                                }}
                                                                            >
                                                                                .S/20
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <div>
                                                                        <div className="mt-1">
                                                                            <button
                                                                                type='button'
                                                                                className='bg-lime-600 rounded-lg px-1 py-1 text-white font-semibold cursor-pointer'
                                                                                onClick={() => {
                                                                                    setPago(Number(10))
                                                                                }}
                                                                            >
                                                                                .S/10
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <div>
                                                                        <div className="mt-1">
                                                                            <button
                                                                                type='button'
                                                                                className='bg-amber-500 rounded-lg px-1 py-1 text-white font-semibold cursor-pointer'
                                                                                onClick={() => {
                                                                                    setPago(Number(200))
                                                                                }}
                                                                            >
                                                                                .S/200
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <div>
                                                                        <div className="mt-1">
                                                                            <button
                                                                                type='button'
                                                                                className='bg-indigo-500 rounded-lg px-1 py-1 text-white font-semibold cursor-pointer'
                                                                                onClick={() => {
                                                                                    setPago(Math.round(total + 1))
                                                                                }}
                                                                            >
                                                                                .S/{Math.round(total + 1)}
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <div>
                                                                        <div className="mt-1">
                                                                            <button
                                                                                type='button'
                                                                                className='bg-indigo-500 rounded-lg px-1 py-1 text-white font-semibold cursor-pointer'
                                                                                onClick={() => {
                                                                                    setPago(Math.round(total) + 2)
                                                                                }}
                                                                            >
                                                                                .S/{Math.round(total) + 2}
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                    <div>
                                                                        <div className="mt-1">
                                                                            <button
                                                                                type='button'
                                                                                className='bg-indigo-500 rounded-lg px-1 py-1 text-white font-semibold cursor-pointer'
                                                                                onClick={() => {
                                                                                    setPago(Math.round(total) + 5)
                                                                                }}
                                                                            >
                                                                                .S/{Math.round(total) + 5}
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="mt-10">
                                                                {/* <h3 className="text-lg font-medium text-gray-900">Seleccione el tipo de comprobante</h3> */}

                                                                <div>
                                                                    <Controller
                                                                        control={form.control}
                                                                        name="tipoComprobanteId"
                                                                        render={({ field: { value, onChange } }) => (
                                                                            <Select
                                                                                disabled={habitacionId.length !== 0 ? true : false}
                                                                                isDisabled={habitacionId.length !== 0 ? true : false}
                                                                                name='tipoComprobanteId'
                                                                                size='sm'
                                                                                variant='bordered'
                                                                                className="max-w-xs"
                                                                                items={tiposComprobantes}
                                                                                label="Tipo de comprobante"
                                                                                placeholder="Selecciones el comprobante"
                                                                                defaultSelectedKeys={habitacionId.length !== 0 ? [tipocomprobante] : []}
                                                                                onSelectionChange={(key) => onChange(key.anchorKey)}
                                                                                value={value}
                                                                            // isInvalid={tipoComprobanteId === ''}
                                                                            // errorMessage={tipoComprobanteId === '' ? 'Seleccione un tipo de comprobante' : ''}
                                                                            >
                                                                                {(comprobante) => <SelectItem key={comprobante.id}>{comprobante.nombre}</SelectItem>}
                                                                            </Select>
                                                                        )}
                                                                    />
                                                                    {form.formState.errors.tipoComprobanteId && (
                                                                        <p className="text-red-500 text-xs mt-1">
                                                                            {form.formState.errors.tipoComprobanteId.message}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                                <div className='mt-2'>
                                                                    <Controller
                                                                        control={form.control}
                                                                        name='tipoDePagoId'
                                                                        render={({ field: { value, onChange } }) => {
                                                                            return (
                                                                                <Select
                                                                                    disabled={habitacionId.length !== 0 ? true : false}
                                                                                    isDisabled={habitacionId.length !== 0 ? true : false}
                                                                                    name='tipoDePagoId'
                                                                                    size='sm'
                                                                                    variant='bordered'
                                                                                    className='max-w-xs'
                                                                                    items={tiposDePago}
                                                                                    placeholder='Seleccione el metodo de pago'
                                                                                    label="Metodo de pago"
                                                                                    disabledKeys={habitacionId.length === 0 ? [tipoPagoId] : []}
                                                                                    defaultSelectedKeys={habitacionId.length !== 0 ? [tipoPagoId] : []}
                                                                                    // selectedKeys={[value]}
                                                                                    value={value}
                                                                                    onSelectionChange={(key) => onChange(key.anchorKey)}
                                                                                // isInvalid={tipoDePagoId === ''}
                                                                                // errorMessage={tipoDePagoId === '' ? 'Seleccione un metodo de pago' : ''}
                                                                                >
                                                                                    {(tipo) => <SelectItem key={tipo.id}>{tipo.nombre}</SelectItem>}
                                                                                </Select>
                                                                            )
                                                                        }}
                                                                    />
                                                                    {form.formState.errors.tipoDePagoId && (
                                                                        <p className="text-red-500 text-xs mt-1">
                                                                            {form.formState.errors.tipoDePagoId.message}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                                {
                                                                    tipocliente === 'natural'
                                                                        ?
                                                                        <div className='mt-2'>
                                                                            <Controller
                                                                                control={form.control}
                                                                                name='tipoDeDocumentoId'
                                                                                render={({ field: { onChange, value } }) => (
                                                                                    <Select
                                                                                        name='tipoDeDocumentoId'
                                                                                        size='sm'
                                                                                        variant='bordered'
                                                                                        className='max-w-xs'
                                                                                        items={tiposDocumentos}
                                                                                        placeholder='Tipo de documento'
                                                                                        label="Tipo de documento"
                                                                                        onSelectionChange={(key) => onChange(key.anchorKey)}
                                                                                        value={value}
                                                                                    // isInvalid={tipoDePagoId === ''}
                                                                                    // errorMessage={tipoDePagoId === '' ? 'Seleccione un metodo de pago' : ''}
                                                                                    >
                                                                                        {(tipo) => <SelectItem key={tipo.id}>{tipo.nombre}</SelectItem>}
                                                                                    </Select>
                                                                                )}
                                                                            />
                                                                        </div>
                                                                        : null
                                                                }
                                                                {tipocliente === 'natural'
                                                                    ?
                                                                    <div className='mt-2 relative'>
                                                                        <Controller
                                                                            control={form.control}
                                                                            name='numeroDocumento'
                                                                            render={({ field: { onChange, value } }) => (
                                                                                <Input
                                                                                    name='numeroDocumento'
                                                                                    endContent={
                                                                                        <button
                                                                                            aria-label="toggle password visibility"
                                                                                            className="focus:outline-solid outline-transparent"
                                                                                            type="button"
                                                                                            onClick={() => {
                                                                                                const tipoDocumento = form.watch('tipoDeDocumentoId');
                                                                                                const numeroDocumento = form.watch('numeroDocumento');
                                                                                                if (tipoDocumento === '') {
                                                                                                    addToast({
                                                                                                        title: 'Elija un tipo de documento',
                                                                                                        description: 'Debe seleccionar un tipo de documento',
                                                                                                        color: 'warning'
                                                                                                    });
                                                                                                    return;
                                                                                                }
                                                                                                if (numeroDocumento === '') {
                                                                                                    addToast({
                                                                                                        title: 'Ingrese un número de documento',
                                                                                                        description: 'Ingrese un numero de documento valido',
                                                                                                        color: 'warning'
                                                                                                    });
                                                                                                    return;
                                                                                                }
                                                                                                searchDocument(tipoDocumento as string, numeroDocumento as string);
                                                                                            }}
                                                                                        >
                                                                                            <MagnifyingGlassIcon
                                                                                                className="text-2xl text-default-900 pointer-events-none size-6"

                                                                                            />
                                                                                        </button>

                                                                                    }
                                                                                    label="Número de documento"
                                                                                    size='sm'
                                                                                    variant='bordered'
                                                                                    placeholder="Número de documento"
                                                                                    // labelPlacement="outside"
                                                                                    value={value}
                                                                                    onChange={(value) => {
                                                                                        const tipoDocumento = form.watch('tipoDeDocumentoId');
                                                                                        if (tipoDocumento !== '') {
                                                                                            onChange(value)
                                                                                        } else {
                                                                                            addToast({
                                                                                                title: 'Debe seleccionar un tipo de documento',
                                                                                                description: 'Seleccione un tipo de documento antes de ingresar el número',
                                                                                                color: 'warning'
                                                                                            })
                                                                                        }
                                                                                    }}
                                                                                />
                                                                            )}
                                                                        />
                                                                    </div>
                                                                    :
                                                                    null
                                                                }
                                                                {tipocliente === 'natural'
                                                                    ?
                                                                    <div className='mt-2'>
                                                                        <Controller
                                                                            control={form.control}
                                                                            name='cliente'
                                                                            render={({ field: { value, onChange } }) => {
                                                                                return (
                                                                                    <Input
                                                                                        name='cliente'
                                                                                        value={value}
                                                                                        onChange={onChange}
                                                                                        label="Nombre cliente"
                                                                                        size='sm'
                                                                                        variant='bordered'
                                                                                        // labelPlacement="outside"
                                                                                        placeholder="Nombre"
                                                                                    />
                                                                                )
                                                                            }}
                                                                        />
                                                                    </div>
                                                                    :
                                                                    null
                                                                }
                                                                {tipocliente === 'natural'
                                                                    ?
                                                                    <div className='mt-2'>
                                                                        <Controller
                                                                            control={form.control}
                                                                            name='direccion'
                                                                            render={({ field: { value, onChange } }) => {
                                                                                return (
                                                                                    <Input
                                                                                        name='direccion'
                                                                                        value={value}
                                                                                        onChange={onChange}
                                                                                        label="Dirección"
                                                                                        size='sm'
                                                                                        variant='bordered'
                                                                                        // labelPlacement="outside"
                                                                                        placeholder="Dirección"
                                                                                    />
                                                                                )
                                                                            }}
                                                                        />
                                                                    </div>
                                                                    :
                                                                    null
                                                                }
                                                                {/* <div className="mt-6 grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-3">
                                                                    <div className="sm:col-span-3">
                                                                        <svg
                                                                            onClick={async () => {
                                                                                imprimirBoletaPago()
                                                                            }}
                                                                            xmlns="http://www.w3.org/2000/svg"
                                                                            fill="none"
                                                                            viewBox="0 0 24 24"
                                                                            strokeWidth={1.5}
                                                                            stroke="currentColor"
                                                                            className="w-6 h-6 hover:text-gray-700 cursor-pointer"
                                                                        >
                                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0110.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0l.229 2.523a1.125 1.125 0 01-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0021 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 00-1.913-.247M6.34 18H5.25A2.25 2.25 0 013 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 011.913-.247m10.5 0a48.536 48.536 0 00-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5zm-3 0h.008v.008H15V10.5z" />
                                                                        </svg>

                                                                    </div>
                                                                </div> */}
                                                            </div>

                                                            <div className="mt-2 flex justify-end pt-6 border-t border-gray-200 gap-3">
                                                                <button
                                                                    type="submit"
                                                                    className="bg-lime-600 border border-transparent rounded-md shadow-sm py-2 px-5 text-sm font-medium text-white hover:bg-lime-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-lime-500"
                                                                // onClick={pagarOrden}
                                                                >
                                                                    Cobrar
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    className="bg-blue-600 border border-transparent rounded-md shadow-sm py-2 px-5 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 focus:ring-blue-500"
                                                                // onClick={pagarOrden}
                                                                >
                                                                    Cobrar e imprimir
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </form>
                                                </section>
                                            </main>
                                        </div>
                                        {/* end field */}
                                    </div>
                                </div>
                            </div>
                        </TransitionChild>
                    </div>
                </Dialog>
            </Transition>
        </div>
    )
}

export default ModalPayOrder
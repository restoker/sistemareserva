'use client';

import { usePreOrderStore } from '@/store/preOrderStore';
import { addToast, Modal, ModalBody, ModalContent, ModalHeader, Spinner, cn } from '@heroui/react';
import formatPrice from '@/lib/format-price';
import {
    ChevronDownIcon,
    MagnifyingGlassIcon,
    UsersIcon,
    XMarkIcon,
    CreditCardIcon,
    ReceiptPercentIcon,
    DocumentTextIcon,
    SparklesIcon,
    ShieldCheckIcon,
    ArrowRightIcon,
    TagIcon,
    BuildingOfficeIcon,
    PhoneIcon,
    MapPinIcon,
    ShoppingBagIcon,
    HomeModernIcon,
    TruckIcon,
} from '@heroicons/react/24/outline';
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
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

interface ModalCheckoutPaymentProps {
    tiposDePago: TipoPago[];
    tiposDocumento: TipoDocumento[];
    idRoom: string;
    tipoComprobante: TipoComprobante[];
}

const ModalCheckoutPayment = ({
    tiposDePago,
    tiposDocumento,
    idRoom,
    tipoComprobante,
}: ModalCheckoutPaymentProps) => {
    const {
        open,
        setOpen,
        dataToProcess,
        cleanDataToProcess,
        pagototal,
        cleanTotalPayment,
        cleanIsRoom,
        isRoom,
        dataRoom,
        dataExtra,
    } = usePreOrderStore();

    const [loading, setLoading] = useState(false);
    const [descuento, setDescuento] = useState(0);
    const descuentoRef = useRef<HTMLInputElement>(null);
    const modalContainerRef = useRef<HTMLDivElement>(null);
    const router = useRouter();

    const { execute, status } = useAction(checkoutHospedajeAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Checkout realizado',
                        description: data.msg,
                        color: 'success',
                    });
                    router.push('/dashboard/recepcion');
                    setOpen(false);
                } else {
                    addToast({
                        title: 'Error en el checkout',
                        description: data.msg,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error de red o servidor',
                description: 'No se pudo completar la operacion de checkout.',
                color: 'danger',
            });
        },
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
        },
    });

    const onSubmit = (data: z.infer<typeof checkoutSchema>) => {
        if (descuento > pagototal) {
            addToast({
                title: 'Descuento no valido',
                description: 'El descuento no puede ser mayor al monto total a pagar.',
                color: 'danger',
            });
            return;
        }

        data.roomId = idRoom;

        if (isRoom) {
            const habitacion = dataRoom.filter((room) => room.id === 0);
            if (habitacion) {
                data.extras = dataRoom
                    .filter((dRoom) => dRoom.id !== 0)
                    .map((dRoom) => dRoom.realId);
                data.isRoom = true;
                execute(data);
            } else {
                data.extras = dataRoom.map((dRoom) => dRoom.realId);
                execute(data);
            }
        } else {
            data.extras = dataExtra.map((dRoom) => dRoom.realId);
            execute(data);
        }
    };

    const searchDocument = async (tipo: string, numero: string) => {
        if (!tipo || !numero) return;
        setLoading(true);

        try {
            const response = await getInfoDocumento(tipo, numero);
            if (!response) {
                setLoading(false);
                return;
            }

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
        } catch {
            setLoading(false);
            addToast({
                title: 'Error de consulta',
                description: 'Ocurrio un problema al consultar el documento.',
                color: 'danger',
            });
        }
    };

    useEffect(() => {
        if (!pagototal) return;
        form.setValue('monto', pagototal);
    }, [pagototal, form]);

    const handleDiscountApply = (amount: number) => {
        const parsed = isNaN(amount) || amount < 0 ? 0 : amount;
        if (parsed > pagototal) {
            addToast({
                title: 'Descuento excesivo',
                description: 'El descuento no puede exceder el monto total adeudado.',
                color: 'warning',
            });
            return;
        }
        setDescuento(parsed);
        form.setValue('discount', parsed);
    };

    const isSubmitting = status === 'executing';
    const totalFinal = Math.max(0, pagototal - descuento);
    const subtotalCalculado = parseFloat((totalFinal / 1.18).toFixed(2));
    const igvCalculado = parseFloat((totalFinal - subtotalCalculado).toFixed(2));

    // useGSAP(
    //     () => {
    //         if (!open) return;
    //         gsap.fromTo(
    //             '.gsap-fade-up',
    //             { opacity: 0, y: 16 },
    //             {
    //                 opacity: 1,
    //                 y: 0,
    //                 duration: 0.45,
    //                 stagger: 0.05,
    //                 ease: 'power3.out',
    //             }
    //         );
    //     },
    //     { dependencies: [open], scope: modalContainerRef }
    // );

    const handleModalClose = () => {
        setOpen(false);
        cleanDataToProcess();
        cleanTotalPayment();
        cleanIsRoom();
        form.reset();
        setDescuento(0);
    };

    return (
        <div>
            {loading && (
                <div className="fixed inset-0 z-9999 flex flex-col items-center justify-center bg-zinc-950/70 backdrop-blur-md">
                    <div className="relative flex items-center justify-center">
                        <div className="size-20 rounded-full border-2 border-lime-400/20 border-t-lime-400 animate-spin" />
                        <SparklesIcon className="size-8 text-lime-400 absolute animate-pulse" />
                    </div>
                    <span className="mt-4 text-xs font-mono font-semibold tracking-wider text-zinc-300 uppercase">
                        Consultando documento oficial...
                    </span>
                </div>
            )}

            <Modal
                size="full"
                backdrop="blur"
                isOpen={open}
                scrollBehavior="inside"
                onOpenChange={handleModalClose}
                onClose={handleModalClose}
                placement="center"
                isDismissable={false}
                isKeyboardDismissDisabled={true}
                classNames={{
                    backdrop: 'bg-zinc-950/85 backdrop-blur-xl',
                    base: 'bg-transparent shadow-none max-w-7xl w-full mx-auto my-auto p-2 sm:p-4 md:p-6 h-[100dvh] sm:h-[95dvh] max-h-[100dvh] sm:max-h-[95dvh] flex flex-col justify-center overflow-hidden',
                    wrapper: 'overflow-hidden flex items-center justify-center',
                    body: 'p-0',
                    closeButton: 'hidden',
                }}
            >
                <ModalContent>
                    {() => (
                        <div
                            ref={modalContainerRef}
                            className="relative w-full h-full max-h-full rounded-2xl sm:rounded-3xl bg-zinc-950 border border-white/10 shadow-[0_25px_70px_rgba(0,0,0,0.85)] flex flex-col min-h-0 overflow-hidden"
                        >
                            {/* Ambient Glows */}
                            <div className="absolute top-0 right-0 w-96 h-96 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
                            <div className="absolute bottom-0 left-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                            {/* Modal Header */}
                            <ModalHeader className="shrink-0 relative z-20 flex items-center justify-between px-5 py-4 sm:px-6 sm:py-5 border-b border-white/10 bg-zinc-900/90 backdrop-blur-md">
                                <div className="flex items-center gap-3.5">
                                    <div className="size-11 rounded-2xl bg-lime-400/10 border border-lime-400/30 flex items-center justify-center text-lime-400 shadow-inner">
                                        <ReceiptPercentIcon className="size-6" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-mono font-bold tracking-widest text-lime-400 uppercase bg-lime-400/10 border border-lime-400/20 px-2 py-0.5 rounded-md">
                                                Checkout Seguro
                                            </span>
                                            <span className="text-[11px] text-zinc-400 font-mono">
                                                Habitacion Ref. {idRoom}
                                            </span>
                                        </div>
                                        <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-0.5">
                                            Liquidacion y Pago de Cuenta
                                        </h1>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleModalClose}
                                    className="group relative size-10 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white hover:border-white/30 hover:bg-zinc-800 transition-all duration-300 cursor-pointer"
                                    aria-label="Cerrar modal"
                                >
                                    <XMarkIcon className="size-5 group-hover:rotate-90 transition-transform duration-300" />
                                </button>
                            </ModalHeader>

                            {/* Modal Body */}
                            <ModalBody className="relative z-10 flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 lg:p-8 overscroll-contain [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-zinc-900/40 [&::-webkit-scrollbar-thumb]:bg-zinc-700/60 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-zinc-500">
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
                                    {/* Left Column: Order Breakdown & Calculation Console (5 Cols) */}
                                    <section className="lg:col-span-5 flex flex-col gap-5 order-2 lg:order-1">
                                        <div className="gsap-fade-up bg-zinc-900/70 border border-white/10 rounded-2xl p-5 shadow-lg backdrop-blur-md flex flex-col gap-4">
                                            <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                                <div className="flex items-center gap-2">
                                                    <ShoppingBagIcon className="size-4 text-lime-400" />
                                                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-300">
                                                        Detalles del Consumo
                                                    </span>
                                                </div>
                                                <span className="text-[11px] font-mono text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded-lg border border-white/5">
                                                    {dataToProcess.length} items seleccionados
                                                </span>
                                            </div>

                                            {/* Scrollable Items Bento */}
                                            <div className="max-h-52 sm:max-h-64 overflow-y-auto pr-1 space-y-2.5 divide-y divide-white/5 overscroll-contain [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-zinc-800 [&::-webkit-scrollbar-thumb]:rounded-full">
                                                {dataToProcess.length === 0 ? (
                                                    <div className="py-8 text-center text-xs text-zinc-500 font-mono">
                                                        No se han seleccionado cargos para procesar.
                                                    </div>
                                                ) : (
                                                    dataToProcess.map((item) => (
                                                        <div
                                                            key={item.realId}
                                                            className="pt-2.5 first:pt-0 flex items-center justify-between gap-3 group"
                                                        >
                                                            <div className="flex items-center gap-3 min-w-0">
                                                                <div className="size-11 rounded-xl bg-zinc-950 border border-white/10 flex items-center justify-center shrink-0 overflow-hidden relative">
                                                                    {item.imagen ? (
                                                                        <img
                                                                            src={item.imagen}
                                                                            alt={item.nombre}
                                                                            className="size-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                                        />
                                                                    ) : item.isHospedaje ? (
                                                                        <HomeModernIcon className="size-5 text-lime-400" />
                                                                    ) : (
                                                                        <TruckIcon className="size-5 text-emerald-400" />
                                                                    )}
                                                                </div>
                                                                <div className="min-w-0">
                                                                    <p className="text-xs font-bold text-white truncate group-hover:text-lime-300 transition-colors">
                                                                        {item.nombre}
                                                                    </p>
                                                                    <div className="flex items-center gap-2 text-[10px] text-zinc-400 font-mono mt-0.5">
                                                                        <span className="text-zinc-500">
                                                                            {item.cantidad} {item.id === 0 ? 'Noches' : 'Und.'}
                                                                        </span>
                                                                        <span>•</span>
                                                                        <span>Unit. {formatPrice(Number(item.precioUnidad))}</span>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="text-right shrink-0">
                                                                <span className="text-xs font-mono font-bold text-white">
                                                                    {formatPrice(Number(item.total))}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))
                                                )}
                                            </div>
                                        </div>

                                        {/* Discount Controller Module */}
                                        <div className="gsap-fade-up bg-zinc-900/70 border border-white/10 rounded-2xl p-5 shadow-lg backdrop-blur-md flex flex-col gap-3">
                                            <div className="flex items-center justify-between">
                                                <label
                                                    htmlFor="discount"
                                                    className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2"
                                                >
                                                    <TagIcon className="size-4 text-lime-400" />
                                                    Descuento Comercial
                                                </label>
                                                <span className="text-[10px] text-zinc-400 font-mono">Opcional</span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <div className="relative flex-1">
                                                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono font-bold text-zinc-500 pointer-events-none">
                                                        S/
                                                    </span>
                                                    <input
                                                        ref={descuentoRef}
                                                        id="discount"
                                                        name="discount"
                                                        type="number"
                                                        min={0}
                                                        step="0.01"
                                                        placeholder="0.00"
                                                        onChange={(e) => {
                                                            const val = parseFloat(e.target.value);
                                                            handleDiscountApply(isNaN(val) ? 0 : val);
                                                        }}
                                                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-zinc-950/80 border border-white/10 text-white font-mono font-bold text-sm focus:border-lime-400 focus:ring-1 focus:ring-lime-400 outline-none transition-all placeholder:text-zinc-600"
                                                    />
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const val = parseFloat(descuentoRef.current?.value || '0');
                                                        handleDiscountApply(val);
                                                    }}
                                                    className="px-4 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-bold text-white border border-white/10 transition-colors cursor-pointer"
                                                >
                                                    Aplicar
                                                </button>
                                            </div>
                                        </div>

                                        {/* Financial Summary Bento Box */}
                                        <div className="gsap-fade-up bg-zinc-900/90 border border-white/10 rounded-2xl p-5 shadow-2xl backdrop-blur-md flex flex-col gap-3.5">
                                            <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                                                <span>Subtotal (Base Imponible)</span>
                                                <span className="text-zinc-200 font-semibold">{formatPrice(subtotalCalculado)}</span>
                                            </div>

                                            <div className="flex items-center justify-between text-xs font-mono text-zinc-400">
                                                <span>I.G.V. (18%)</span>
                                                <span className="text-zinc-200 font-semibold">{formatPrice(igvCalculado)}</span>
                                            </div>

                                            {descuento > 0 && (
                                                <div className="flex items-center justify-between text-xs font-mono text-rose-400">
                                                    <span>Descuento Aplicado</span>
                                                    <span className="font-bold">-{formatPrice(descuento)}</span>
                                                </div>
                                            )}

                                            <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
                                                <div>
                                                    <span className="text-xs font-bold uppercase tracking-wider text-lime-400 block">
                                                        Total a Cancelar
                                                    </span>
                                                    <span className="text-[10px] text-zinc-400 font-mono">
                                                        Moneda oficial: Soles (PEN)
                                                    </span>
                                                </div>
                                                <div className="text-right">
                                                    <span className="text-2xl sm:text-3xl font-black font-mono text-white tracking-tight bg-linear-to-r from-white via-zinc-100 to-lime-300 bg-clip-text">
                                                        {formatPrice(totalFinal)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Right Column: Billing Data & Payment Mode Form (7 Cols) */}
                                    <section className="lg:col-span-7 flex flex-col gap-6 order-1 lg:order-2">
                                        <div className="gsap-fade-up bg-zinc-900/70 border border-white/10 rounded-2xl p-5 sm:p-7 shadow-xl backdrop-blur-md">
                                            <div className="flex items-center gap-2 pb-4 mb-5 border-b border-white/10">
                                                <CreditCardIcon className="size-5 text-lime-400" />
                                                <div>
                                                    <h2 className="text-sm font-bold uppercase tracking-wider text-white">
                                                        Datos de Facturacion y Cobro
                                                    </h2>
                                                    <p className="text-[11px] text-zinc-400 mt-0.5">
                                                        Complete la identificacion del cliente y confirme el medio de liquidacion.
                                                    </p>
                                                </div>
                                            </div>

                                            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    {/* Tipo de Comprobante */}
                                                    <div className="space-y-1.5">
                                                        <label
                                                            htmlFor="tipoComprobanteId"
                                                            className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1"
                                                        >
                                                            <DocumentTextIcon className="size-3.5 text-lime-400" />
                                                            Tipo de Comprobante <span className="text-lime-400">*</span>
                                                        </label>
                                                        <Controller
                                                            control={form.control}
                                                            name="tipoComprobanteId"
                                                            render={({ field: { value, onChange } }) => (
                                                                <div className="relative">
                                                                    <select
                                                                        id="tipoComprobanteId"
                                                                        name="tipoComprobanteId"
                                                                        value={value}
                                                                        onChange={onChange}
                                                                        className="w-full appearance-none rounded-xl bg-zinc-950/80 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-white focus:border-lime-400 focus:ring-1 focus:ring-lime-400 outline-none transition-all cursor-pointer"
                                                                    >
                                                                        <option value="" className="bg-zinc-900 text-zinc-500">
                                                                            Seleccione comprobante
                                                                        </option>
                                                                        {tipoComprobante.map((tipo) => (
                                                                            <option
                                                                                key={tipo.id}
                                                                                value={tipo.id}
                                                                                className="bg-zinc-900 text-white"
                                                                            >
                                                                                {tipo.nombre}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                    <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
                                                                </div>
                                                            )}
                                                        />
                                                        {form.formState.errors.tipoComprobanteId && (
                                                            <p className="text-rose-400 text-xs font-medium">
                                                                {form.formState.errors.tipoComprobanteId.message}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Metodo de Pago */}
                                                    <div className="space-y-1.5">
                                                        <label
                                                            htmlFor="metodoPagoId"
                                                            className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1"
                                                        >
                                                            <CreditCardIcon className="size-3.5 text-lime-400" />
                                                            Metodo de Pago <span className="text-lime-400">*</span>
                                                        </label>
                                                        <Controller
                                                            control={form.control}
                                                            name="metodoPagoId"
                                                            render={({ field: { value, onChange } }) => (
                                                                <div className="relative">
                                                                    <select
                                                                        id="metodoPagoId"
                                                                        name="metodoPagoId"
                                                                        value={value}
                                                                        onChange={onChange}
                                                                        className="w-full appearance-none rounded-xl bg-zinc-950/80 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-white focus:border-lime-400 focus:ring-1 focus:ring-lime-400 outline-none transition-all cursor-pointer"
                                                                    >
                                                                        <option value="" className="bg-zinc-900 text-zinc-500">
                                                                            Seleccione metodo
                                                                        </option>
                                                                        {tiposDePago.map((method) => (
                                                                            <option
                                                                                key={method.id}
                                                                                value={method.id}
                                                                                className="bg-zinc-900 text-white"
                                                                            >
                                                                                {method.nombre}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                    <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
                                                                </div>
                                                            )}
                                                        />
                                                        {form.formState.errors.metodoPagoId && (
                                                            <p className="text-rose-400 text-xs font-medium">
                                                                {form.formState.errors.metodoPagoId.message}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Tipo de Documento */}
                                                    <div className="space-y-1.5">
                                                        <label
                                                            htmlFor="tipoDocumentoId"
                                                            className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1"
                                                        >
                                                            <DocumentTextIcon className="size-3.5 text-lime-400" />
                                                            Tipo de Documento <span className="text-lime-400">*</span>
                                                        </label>
                                                        <Controller
                                                            control={form.control}
                                                            name="tipoDocumentoId"
                                                            render={({ field: { value, onChange } }) => (
                                                                <div className="relative">
                                                                    <select
                                                                        id="tipoDocumentoId"
                                                                        name="tipoDocumentoId"
                                                                        value={value}
                                                                        onChange={onChange}
                                                                        className="w-full appearance-none rounded-xl bg-zinc-950/80 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-white focus:border-lime-400 focus:ring-1 focus:ring-lime-400 outline-none transition-all cursor-pointer"
                                                                    >
                                                                        <option value="" className="bg-zinc-900 text-zinc-500">
                                                                            Seleccione tipo
                                                                        </option>
                                                                        {tiposDocumento.map((tipo) => (
                                                                            <option
                                                                                key={tipo.id}
                                                                                value={tipo.id}
                                                                                className="bg-zinc-900 text-white"
                                                                            >
                                                                                {tipo.nombre}
                                                                            </option>
                                                                        ))}
                                                                    </select>
                                                                    <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 size-4 text-zinc-400" />
                                                                </div>
                                                            )}
                                                        />
                                                        {form.formState.errors.tipoDocumentoId && (
                                                            <p className="text-rose-400 text-xs font-medium">
                                                                {form.formState.errors.tipoDocumentoId.message}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Numero de Documento con Busqueda */}
                                                    <div className="space-y-1.5">
                                                        <label
                                                            htmlFor="numeroDocumento"
                                                            className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1"
                                                        >
                                                            <UsersIcon className="size-3.5 text-lime-400" />
                                                            N° Documento <span className="text-lime-400">*</span>
                                                        </label>
                                                        <div className="flex items-center rounded-xl bg-zinc-950/80 border border-white/10 overflow-hidden focus-within:border-lime-400 focus-within:ring-1 focus-within:ring-lime-400 transition-all">
                                                            <Controller
                                                                control={form.control}
                                                                name="numeroDocumento"
                                                                render={({ field: { value, onChange } }) => (
                                                                    <input
                                                                        id="numeroDocumento"
                                                                        name="numeroDocumento"
                                                                        type="text"
                                                                        placeholder="Numero DNI o RUC"
                                                                        value={value}
                                                                        onChange={(e) => {
                                                                            if (!form.watch('tipoDocumentoId')) {
                                                                                addToast({
                                                                                    title: 'Atencion',
                                                                                    description: 'Seleccione primero el tipo de documento.',
                                                                                    color: 'warning',
                                                                                });
                                                                                return;
                                                                            }
                                                                            onChange(e.target.value);
                                                                        }}
                                                                        className="w-full bg-transparent px-3.5 py-2.5 text-xs sm:text-sm font-mono font-semibold text-white placeholder:text-zinc-600 outline-none"
                                                                    />
                                                                )}
                                                            />
                                                            <button
                                                                type="button"
                                                                onClick={async () => {
                                                                    const tId = form.watch('tipoDocumentoId');
                                                                    const nDoc = form.watch('numeroDocumento');
                                                                    if (!tId) {
                                                                        addToast({
                                                                            title: 'Tipo requerido',
                                                                            description: 'Debe seleccionar un tipo de documento antes de buscar.',
                                                                            color: 'warning',
                                                                        });
                                                                        return;
                                                                    }
                                                                    if (!nDoc) {
                                                                        addToast({
                                                                            title: 'Numero requerido',
                                                                            description: 'Ingrese el numero de documento para consultar.',
                                                                            color: 'warning',
                                                                        });
                                                                        return;
                                                                    }
                                                                    await searchDocument(tId, nDoc);
                                                                }}
                                                                className="px-3.5 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-lime-400 border-l border-white/10 transition-colors flex items-center justify-center cursor-pointer"
                                                                title="Consultar datos en padron oficial"
                                                            >
                                                                <MagnifyingGlassIcon className="size-4" />
                                                            </button>
                                                        </div>
                                                        {form.formState.errors.numeroDocumento && (
                                                            <p className="text-rose-400 text-xs font-medium">
                                                                {form.formState.errors.numeroDocumento.message}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Nombre Completo / Razon Social */}
                                                    <div className="col-span-full space-y-1.5">
                                                        <label
                                                            htmlFor="nombreCompleto"
                                                            className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1"
                                                        >
                                                            <BuildingOfficeIcon className="size-3.5 text-lime-400" />
                                                            Nombre Completo o Razon Social <span className="text-lime-400">*</span>
                                                        </label>
                                                        <Controller
                                                            control={form.control}
                                                            name="nombreCompleto"
                                                            render={({ field: { value, onChange } }) => (
                                                                <input
                                                                    id="nombreCompleto"
                                                                    name="nombreCompleto"
                                                                    type="text"
                                                                    value={value}
                                                                    onChange={onChange}
                                                                    placeholder="Nombres y apellidos completos o razon social"
                                                                    className="w-full rounded-xl bg-zinc-950/80 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-white placeholder:text-zinc-600 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 outline-none transition-all"
                                                                />
                                                            )}
                                                        />
                                                        {form.formState.errors.nombreCompleto && (
                                                            <p className="text-rose-400 text-xs font-medium">
                                                                {form.formState.errors.nombreCompleto.message}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Direccion */}
                                                    <div className="col-span-full space-y-1.5">
                                                        <label
                                                            htmlFor="direccion"
                                                            className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1"
                                                        >
                                                            <MapPinIcon className="size-3.5 text-lime-400" />
                                                            Direccion Fiscal / Domicilio
                                                        </label>
                                                        <Controller
                                                            control={form.control}
                                                            name="direccion"
                                                            render={({ field: { value, onChange } }) => (
                                                                <input
                                                                    id="direccion"
                                                                    name="direccion"
                                                                    type="text"
                                                                    value={value || ''}
                                                                    onChange={onChange}
                                                                    placeholder="Av. Principal 123, Ciudad"
                                                                    className="w-full rounded-xl bg-zinc-950/80 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm font-medium text-white placeholder:text-zinc-600 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 outline-none transition-all"
                                                                />
                                                            )}
                                                        />
                                                    </div>

                                                    {/* Telefono */}
                                                    <div className="col-span-full space-y-1.5">
                                                        <label
                                                            htmlFor="telefono"
                                                            className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1"
                                                        >
                                                            <PhoneIcon className="size-3.5 text-lime-400" />
                                                            Telefono de Contacto <span className="text-lime-400">*</span>
                                                        </label>
                                                        <Controller
                                                            control={form.control}
                                                            name="telefono"
                                                            render={({ field: { value, onChange } }) => (
                                                                <input
                                                                    id="telefono"
                                                                    name="telefono"
                                                                    type="tel"
                                                                    value={value || ''}
                                                                    onChange={onChange}
                                                                    placeholder="987654321"
                                                                    className="w-full rounded-xl bg-zinc-950/80 border border-white/10 px-3.5 py-2.5 text-xs sm:text-sm font-mono font-medium text-white placeholder:text-zinc-600 focus:border-lime-400 focus:ring-1 focus:ring-lime-400 outline-none transition-all"
                                                                />
                                                            )}
                                                        />
                                                        {form.formState.errors.telefono && (
                                                            <p className="text-rose-400 text-xs font-medium">
                                                                {form.formState.errors.telefono.message}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Submit CTA Button */}
                                                <div className="pt-3">
                                                    <button
                                                        type="submit"
                                                        disabled={isSubmitting || dataToProcess.length === 0}
                                                        className={cn(
                                                            'group relative w-full flex items-center justify-between px-6 py-4 rounded-2xl font-black text-sm uppercase tracking-wider transition-all duration-300 select-none shadow-xl cursor-pointer',
                                                            isSubmitting || dataToProcess.length === 0
                                                                ? 'bg-zinc-800 text-zinc-500 border border-white/5 cursor-not-allowed'
                                                                : 'bg-lime-400 hover:bg-lime-300 text-zinc-950 shadow-lime-400/20 active:scale-[0.99]'
                                                        )}
                                                    >
                                                        <div className="flex items-center gap-2.5">
                                                            {isSubmitting ? (
                                                                <Spinner size="sm" color="current" />
                                                            ) : (
                                                                <ShieldCheckIcon className="size-5 text-zinc-950" />
                                                            )}
                                                            <span>
                                                                {isSubmitting
                                                                    ? 'Procesando checkout...'
                                                                    : 'Confirmar y Realizar Checkout'}
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center gap-2">
                                                            <span className="font-mono text-base font-black">
                                                                {formatPrice(totalFinal)}
                                                            </span>
                                                            <div className="size-7 rounded-full bg-zinc-950/15 flex items-center justify-center group-hover:translate-x-1 transition-transform">
                                                                <ArrowRightIcon className="size-4 text-zinc-950" />
                                                            </div>
                                                        </div>
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    </section>
                                </div>
                            </ModalBody>
                        </div>
                    )}
                </ModalContent>
            </Modal>
        </div>
    );
};

export default ModalCheckoutPayment;
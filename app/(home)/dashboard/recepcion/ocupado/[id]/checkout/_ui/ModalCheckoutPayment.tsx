'use client';

import { usePreOrderStore } from '@/store/preOrderStore';
import { addToast, Modal, ModalBody, ModalContent, ModalHeader, Spinner, cn } from '@heroui/react';
import formatPrice from '@/lib/format-price';
import {
    ChevronDownIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
    ArrowRightIcon,
    HomeModernIcon,
    TruckIcon,
    ShoppingBagIcon,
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

    const handleModalClose = () => {
        setOpen(false);
        cleanDataToProcess();
        cleanTotalPayment();
        cleanIsRoom();
        form.reset();
        setDescuento(0);
    };

    const controlClass =
        'w-full h-10 rounded-lg bg-zinc-950 border border-zinc-800 px-3.5 text-sm text-white placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none transition-colors';

    return (
        <div>
            <Modal
                size="full"
                backdrop="opaque"
                isOpen={open}
                scrollBehavior="inside"
                onOpenChange={handleModalClose}
                onClose={handleModalClose}
                placement="center"
                isDismissable={false}
                isKeyboardDismissDisabled={true}
                classNames={{
                    backdrop: 'bg-black/80',
                    base: 'bg-transparent max-w-6xl w-full mx-auto my-auto p-2 sm:p-4 md:p-6 h-[100dvh] sm:h-[92dvh] max-h-[100dvh] sm:max-h-[860px] flex flex-col justify-center overflow-hidden',
                    wrapper: 'overflow-hidden flex items-center justify-center',
                    body: 'p-0',
                    closeButton: 'hidden',
                }}
            >
                <ModalContent>
                    {() => (
                        <div
                            ref={modalContainerRef}
                            className="relative w-full h-full max-h-full rounded-xl bg-zinc-950 border border-zinc-800 flex flex-col min-h-0 overflow-hidden"
                        >
                            {/* Modal Header */}
                            <ModalHeader className="shrink-0 flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950">
                                <div className="flex flex-col gap-0.5">
                                    <div className="flex items-center gap-2.5">
                                        <h1 className="text-xl font-semibold text-white tracking-tight">
                                            Liquidación y emisión de comprobante
                                        </h1>
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-zinc-900 text-zinc-300 border border-zinc-800">
                                            {isRoom ? 'Alojamiento y cargos' : 'Consumos adicionales'}
                                        </span>
                                    </div>
                                    <p className="text-xs text-zinc-400">
                                        Verifique el desglose fiscal y complete los datos del titular para registrar el pago.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleModalClose}
                                    className="size-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white hover:border-zinc-700 hover:bg-zinc-800 transition-colors cursor-pointer"
                                    aria-label="Cerrar ventana de liquidación"
                                >
                                    <XMarkIcon className="size-4" />
                                </button>
                            </ModalHeader>

                            {/* Modal Body */}
                            <ModalBody className="flex-1 min-h-0 overflow-y-auto p-5 sm:p-6 bg-zinc-950 overscroll-contain [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-zinc-950 [&::-webkit-scrollbar-thumb]:bg-zinc-800">
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch min-h-full">
                                    {/* Left Column: Folio Ledger & Tax Breakdown (5 Cols) */}
                                    <section className="lg:col-span-5 flex flex-col order-2 lg:order-1">
                                        <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl flex flex-col justify-between overflow-hidden">
                                            {/* Ledger Items Section */}
                                            <div className="p-5 flex flex-col gap-4 flex-1 min-h-0">
                                                <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                                                    <h2 className="text-sm font-medium text-white">
                                                        Conceptos por liquidar
                                                    </h2>
                                                    <span className="text-xs text-zinc-400 tabular-nums">
                                                        {dataToProcess.length}{' '}
                                                        {dataToProcess.length === 1 ? 'concepto' : 'conceptos'}
                                                    </span>
                                                </div>

                                                {/* Scrollable Items List */}
                                                <div className="flex-1 max-h-60 lg:max-h-72 overflow-y-auto pr-1 divide-y divide-zinc-800/80 overscroll-contain [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-zinc-800">
                                                    {dataToProcess.length === 0 ? (
                                                        <div className="py-10 px-4 text-center border border-dashed border-zinc-800 rounded-lg">
                                                            <p className="text-sm text-zinc-400">
                                                                No hay cargos seleccionados en esta cuenta.
                                                            </p>
                                                        </div>
                                                    ) : (
                                                        dataToProcess.map((item) => (
                                                            <div
                                                                key={item.realId}
                                                                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                                                            >
                                                                <div className="flex items-center gap-3 min-w-0">
                                                                    <div className="size-9 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0 overflow-hidden text-zinc-400">
                                                                        {item.imagen ? (
                                                                            <img
                                                                                src={item.imagen}
                                                                                alt={item.nombre}
                                                                                className="size-full object-cover"
                                                                            />
                                                                        ) : item.isHospedaje ? (
                                                                            <HomeModernIcon className="size-4" />
                                                                        ) : item.nombre.toLowerCase().includes('recojo') ||
                                                                          item.nombre.toLowerCase().includes('traslado') ? (
                                                                            <TruckIcon className="size-4" />
                                                                        ) : (
                                                                            <ShoppingBagIcon className="size-4" />
                                                                        )}
                                                                    </div>
                                                                    <div className="min-w-0">
                                                                        <p className="text-sm font-medium text-white truncate">
                                                                            {item.nombre}
                                                                        </p>
                                                                        <p className="text-xs text-zinc-400 tabular-nums mt-0.5">
                                                                            {item.cantidad}{' '}
                                                                            {item.id === 0 ? 'noches' : 'und.'} ×{' '}
                                                                            {formatPrice(Number(item.precioUnidad))}
                                                                        </p>
                                                                    </div>
                                                                </div>

                                                                <div className="text-right shrink-0">
                                                                    <span className="text-sm font-medium text-white tabular-nums">
                                                                        {formatPrice(Number(item.total))}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                            </div>

                                            {/* Integrated Discount & Financial Footer */}
                                            <div className="border-t border-zinc-800 bg-zinc-950/60 p-5 flex flex-col gap-4">
                                                {/* Commercial Discount Control */}
                                                <div className="flex flex-col gap-2 pb-4 border-b border-zinc-800">
                                                    <div className="flex items-center justify-between">
                                                        <label
                                                            htmlFor="discount"
                                                            className="text-xs font-medium text-zinc-300"
                                                        >
                                                            Descuento comercial
                                                        </label>
                                                        <span className="text-xs text-zinc-400">Opcional</span>
                                                    </div>

                                                    <div className="flex items-center">
                                                        <div className="relative flex-1">
                                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-medium text-zinc-400 pointer-events-none">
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
                                                                className="w-full h-9 pl-8 pr-3 rounded-l-lg bg-zinc-950 border border-zinc-800 text-white tabular-nums text-sm focus:border-zinc-500 focus:outline-none transition-colors placeholder:text-zinc-400"
                                                            />
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const val = parseFloat(
                                                                    descuentoRef.current?.value || '0'
                                                                );
                                                                handleDiscountApply(val);
                                                            }}
                                                            className="h-9 px-3.5 rounded-r-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white border border-l-0 border-zinc-800 transition-colors cursor-pointer"
                                                        >
                                                            Aplicar
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Tax & Subtotal Rows */}
                                                <div className="flex flex-col gap-2 text-xs">
                                                    <div className="flex items-center justify-between text-zinc-400">
                                                        <span>Op. gravada (Base imponible)</span>
                                                        <span className="text-zinc-300 tabular-nums font-medium">
                                                            {formatPrice(subtotalCalculado)}
                                                        </span>
                                                    </div>

                                                    <div className="flex items-center justify-between text-zinc-400">
                                                        <span>I.G.V. (18%)</span>
                                                        <span className="text-zinc-300 tabular-nums font-medium">
                                                            {formatPrice(igvCalculado)}
                                                        </span>
                                                    </div>

                                                    {descuento > 0 && (
                                                        <div className="flex items-center justify-between text-rose-400">
                                                            <span>Descuento aplicado</span>
                                                            <span className="tabular-nums font-medium">
                                                                -{formatPrice(descuento)}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Lead Answer Figure: Total to Pay */}
                                                <div className="pt-3 border-t border-zinc-800 flex items-baseline justify-between gap-4">
                                                    <div>
                                                        <span className="text-sm font-medium text-white block">
                                                            Total a cancelar
                                                        </span>
                                                        <span className="text-xs text-zinc-400">
                                                            Soles peruanos (PEN)
                                                        </span>
                                                    </div>
                                                    <span className="text-2xl sm:text-3xl font-bold text-lime-400 tabular-nums tracking-tight">
                                                        {formatPrice(totalFinal)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Right Column: Billing Data & Payment Form (7 Cols) */}
                                    <section className="lg:col-span-7 flex flex-col order-1 lg:order-2">
                                        <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
                                            <div>
                                                <div className="pb-4 mb-5 border-b border-zinc-800">
                                                    <h2 className="text-base font-semibold text-white">
                                                        Datos de facturación y medio de pago
                                                    </h2>
                                                    <p className="text-xs text-zinc-400 mt-0.5">
                                                        Consulte el padrón oficial con DNI o RUC para completar los datos del cliente.
                                                    </p>
                                                </div>

                                                <form
                                                    id="checkout-payment-form"
                                                    onSubmit={form.handleSubmit(onSubmit)}
                                                    className="space-y-5"
                                                >
                                                    {/* Group 1: Voucher & Payment Method */}
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                        {/* Tipo de Comprobante */}
                                                        <div className="flex flex-col gap-2">
                                                            <label
                                                                htmlFor="tipoComprobanteId"
                                                                className="text-sm font-medium text-zinc-300"
                                                            >
                                                                Tipo de comprobante <span className="text-lime-400">*</span>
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
                                                                            className={cn(
                                                                                controlClass,
                                                                                'appearance-none pr-9 cursor-pointer'
                                                                            )}
                                                                        >
                                                                            <option
                                                                                value=""
                                                                                className="bg-zinc-900 text-zinc-400"
                                                                            >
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
                                                                <p className="text-rose-400 text-xs">
                                                                    {form.formState.errors.tipoComprobanteId.message}
                                                                </p>
                                                            )}
                                                        </div>

                                                        {/* Metodo de Pago */}
                                                        <div className="flex flex-col gap-2">
                                                            <label
                                                                htmlFor="metodoPagoId"
                                                                className="text-sm font-medium text-zinc-300"
                                                            >
                                                                Método de pago <span className="text-lime-400">*</span>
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
                                                                            className={cn(
                                                                                controlClass,
                                                                                'appearance-none pr-9 cursor-pointer'
                                                                            )}
                                                                        >
                                                                            <option
                                                                                value=""
                                                                                className="bg-zinc-900 text-zinc-400"
                                                                            >
                                                                                Seleccione medio de pago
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
                                                                <p className="text-rose-400 text-xs">
                                                                    {form.formState.errors.metodoPagoId.message}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Group 2: Document Lookup */}
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-zinc-800/70">
                                                        {/* Tipo de Documento */}
                                                        <div className="flex flex-col gap-2">
                                                            <label
                                                                htmlFor="tipoDocumentoId"
                                                                className="text-sm font-medium text-zinc-300"
                                                            >
                                                                Tipo de documento <span className="text-lime-400">*</span>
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
                                                                            className={cn(
                                                                                controlClass,
                                                                                'appearance-none pr-9 cursor-pointer'
                                                                            )}
                                                                        >
                                                                            <option
                                                                                value=""
                                                                                className="bg-zinc-900 text-zinc-400"
                                                                            >
                                                                                Seleccione documento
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
                                                                <p className="text-rose-400 text-xs">
                                                                    {form.formState.errors.tipoDocumentoId.message}
                                                                </p>
                                                            )}
                                                        </div>

                                                        {/* Numero de Documento con Busqueda */}
                                                        <div className="flex flex-col gap-2">
                                                            <label
                                                                htmlFor="numeroDocumento"
                                                                className="text-sm font-medium text-zinc-300"
                                                            >
                                                                Número de documento <span className="text-lime-400">*</span>
                                                            </label>
                                                            <div className="flex items-center">
                                                                <Controller
                                                                    control={form.control}
                                                                    name="numeroDocumento"
                                                                    render={({ field: { value, onChange } }) => (
                                                                        <input
                                                                            id="numeroDocumento"
                                                                            name="numeroDocumento"
                                                                            type="text"
                                                                            placeholder="DNI o RUC"
                                                                            value={value}
                                                                            onChange={(e) => {
                                                                                if (!form.watch('tipoDocumentoId')) {
                                                                                    addToast({
                                                                                        title: 'Atencion',
                                                                                        description:
                                                                                            'Seleccione primero el tipo de documento.',
                                                                                        color: 'warning',
                                                                                    });
                                                                                    return;
                                                                                }
                                                                                onChange(e.target.value);
                                                                            }}
                                                                            className="w-full h-10 rounded-l-lg bg-zinc-950 border border-zinc-800 px-3.5 text-sm tabular-nums text-white placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none transition-colors"
                                                                        />
                                                                    )}
                                                                />
                                                                <button
                                                                    type="button"
                                                                    disabled={loading}
                                                                    onClick={async () => {
                                                                        const tId = form.watch('tipoDocumentoId');
                                                                        const nDoc = form.watch('numeroDocumento');
                                                                        if (!tId) {
                                                                            addToast({
                                                                                title: 'Tipo requerido',
                                                                                description:
                                                                                    'Debe seleccionar un tipo de documento antes de buscar.',
                                                                                color: 'warning',
                                                                            });
                                                                            return;
                                                                        }
                                                                        if (!nDoc) {
                                                                            addToast({
                                                                                title: 'Numero requerido',
                                                                                description:
                                                                                    'Ingrese el numero de documento para consultar.',
                                                                                color: 'warning',
                                                                            });
                                                                            return;
                                                                        }
                                                                        await searchDocument(tId, nDoc);
                                                                    }}
                                                                    className="h-10 px-3.5 rounded-r-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-60 text-xs font-medium text-white border border-l-0 border-zinc-800 transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer"
                                                                    title="Consultar datos en padrón oficial"
                                                                >
                                                                    {loading ? (
                                                                        <Spinner size="sm" color="current" />
                                                                    ) : (
                                                                        <MagnifyingGlassIcon className="size-4 text-zinc-300" />
                                                                    )}
                                                                    <span>{loading ? 'Buscando' : 'Consultar'}</span>
                                                                </button>
                                                            </div>
                                                            {form.formState.errors.numeroDocumento && (
                                                                <p className="text-rose-400 text-xs">
                                                                    {form.formState.errors.numeroDocumento.message}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Group 3: Holder Details */}
                                                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-1 border-t border-zinc-800/70">
                                                        {/* Nombre Completo / Razon Social */}
                                                        <div className="sm:col-span-12 flex flex-col gap-2">
                                                            <label
                                                                htmlFor="nombreCompleto"
                                                                className="text-sm font-medium text-zinc-300"
                                                            >
                                                                Nombre completo o razón social{' '}
                                                                <span className="text-lime-400">*</span>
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
                                                                        placeholder="Nombres y apellidos o denominación social"
                                                                        className={controlClass}
                                                                    />
                                                                )}
                                                            />
                                                            {form.formState.errors.nombreCompleto && (
                                                                <p className="text-rose-400 text-xs">
                                                                    {form.formState.errors.nombreCompleto.message}
                                                                </p>
                                                            )}
                                                        </div>

                                                        {/* Direccion */}
                                                        <div className="sm:col-span-7 flex flex-col gap-2">
                                                            <label
                                                                htmlFor="direccion"
                                                                className="text-sm font-medium text-zinc-300"
                                                            >
                                                                Dirección fiscal o domicilio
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
                                                                        className={controlClass}
                                                                    />
                                                                )}
                                                            />
                                                        </div>

                                                        {/* Telefono */}
                                                        <div className="sm:col-span-5 flex flex-col gap-2">
                                                            <label
                                                                htmlFor="telefono"
                                                                className="text-sm font-medium text-zinc-300"
                                                            >
                                                                Teléfono de contacto{' '}
                                                                <span className="text-lime-400">*</span>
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
                                                                        placeholder="987 654 321"
                                                                        className={cn(controlClass, 'tabular-nums')}
                                                                    />
                                                                )}
                                                            />
                                                            {form.formState.errors.telefono && (
                                                                <p className="text-rose-400 text-xs">
                                                                    {form.formState.errors.telefono.message}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Primary Action Footer */}
                                                    <div className="pt-4 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                                                        <button
                                                            type="button"
                                                            onClick={handleModalClose}
                                                            className="w-full sm:w-auto h-11 px-5 rounded-lg bg-zinc-950 hover:bg-zinc-800 text-sm font-medium text-zinc-300 border border-zinc-800 transition-colors cursor-pointer"
                                                        >
                                                            Cancelar
                                                        </button>

                                                        <button
                                                            type="submit"
                                                            disabled={isSubmitting || dataToProcess.length === 0}
                                                            className={cn(
                                                                'w-full sm:w-auto flex-1 sm:max-w-md h-11 px-5 rounded-lg font-semibold text-sm flex items-center justify-between gap-4 transition-colors select-none cursor-pointer',
                                                                isSubmitting || dataToProcess.length === 0
                                                                    ? 'bg-zinc-800 text-zinc-400 border border-zinc-700 cursor-not-allowed'
                                                                    : 'bg-lime-400 hover:bg-lime-300 text-zinc-950'
                                                            )}
                                                        >
                                                            <span className="flex items-center gap-2">
                                                                {isSubmitting && (
                                                                    <Spinner size="sm" color="current" />
                                                                )}
                                                                <span>
                                                                    {isSubmitting
                                                                        ? 'Procesando liquidación...'
                                                                        : 'Confirmar y realizar checkout'}
                                                                </span>
                                                            </span>

                                                            <span className="flex items-center gap-2 tabular-nums font-bold">
                                                                <span>{formatPrice(totalFinal)}</span>
                                                                <ArrowRightIcon className="size-4" />
                                                            </span>
                                                        </button>
                                                    </div>
                                                </form>
                                            </div>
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

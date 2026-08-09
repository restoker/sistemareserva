import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react';
import React, { Fragment, useEffect, useState } from 'react';
import { ProductoOrder } from './Store';
import {
    MagnifyingGlassIcon,
    XMarkIcon,
    SparklesIcon,
    CheckCircleIcon,
    BanknotesIcon,
    PrinterIcon,
    ExclamationTriangleIcon,
    ArrowRightIcon
} from '@heroicons/react/24/outline';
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
import clsx from 'clsx';
import { motion } from 'framer-motion';

interface ModalPayOrdenProps {
    total: number;
    openmodal: boolean;
    setOpenmodal: (open: boolean) => void;
    orden: ProductoOrder[];
    setOrden: (orden: any[]) => void;
    tiposComprobantes: TipoComprobante[];
    habitacionId: string | undefined;
    tiposDePago: TipoPago[];
    tiposDocumentos: TipoDocumento[];
}

const ModalPayOrder = ({
    total,
    openmodal,
    setOpenmodal,
    orden,
    setOrden,
    tiposComprobantes,
    habitacionId = '',
    tiposDePago,
    tiposDocumentos
}: ModalPayOrdenProps) => {
    const [pago, setPago] = useState(0);
    const [vuelto, setVuelto] = useState<number>(0);
    const [loading, setLoadingState] = useState(false);
    const [tipoPagoId, setTipoPagoId] = useState('');
    const [tipocomprobante, setTipocomprobante] = useState('');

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
                        title: 'Operación Exitosa',
                        description: data.msg,
                        color: 'success'
                    });
                    clearLugarId();
                    clearOrder();
                    clearTipoCliente();
                    setOpenmodal(false);
                    router.push(`/dashboard/recivos/${data.data?.id}`);
                } else {
                    addToast({
                        title: 'Error de Cobro',
                        description: data.msg,
                        color: 'danger'
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error de Procesamiento',
                description: 'Error al procesar el pago de la orden',
                color: 'danger'
            });
        }
    });

    useEffect(() => {
        if (orden.length === 0) return;
        const elVuelto = Number(pago) - Number(total);
        setVuelto(Number(elVuelto.toFixed(2)));
    }, [pago, total, orden]);

    const handlePayment = (e: React.ChangeEvent<HTMLInputElement>) => {
        setPago(Number(e.target.value));
    };

    const onSubmit = (data: z.infer<typeof pagarOrdenSchema>) => {
        setLoadingState(true);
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

        if (vuelto < 0 || pago <= 0) {
            addToast({
                title: 'Monto Insuficiente',
                description: 'No ingresó la cantidad suficiente para cubrir el total',
                timeout: 2000,
                color: 'warning',
            });
            setLoadingState(false);
            return;
        }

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
    };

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
    }, [habitacionId, tiposDePago, tiposComprobantes, form]);

    const searchDocument = async (tipo: string, numero: string) => {
        setLoadingState(true);
        const response = await getInfoDocumento(tipo, numero);
        if (!response) {
            setLoadingState(false);
            return;
        }
        setLoadingState(false);
        if (response.ok && response.isDNI) {
            form.setValue('cliente', `${response.data.nombres} ${response.data.apellidos}`);
        }
        if (response.ok && response.isRuc) {
            form.setValue('cliente', response.data.name);
            form.setValue('direccion', response.data.address || '');
        }
    };

    const quickCashPills = [
        { label: 'S/ 10', amount: 10 },
        { label: 'S/ 20', amount: 20 },
        { label: 'S/ 50', amount: 50 },
        { label: 'S/ 100', amount: 100 },
        { label: 'S/ 200', amount: 200 },
        { label: `S/ ${Math.round(total + 1)}`, amount: Math.round(total + 1) },
        { label: `S/ ${Math.round(total) + 2}`, amount: Math.round(total) + 2 },
        { label: `S/ ${Math.round(total) + 5}`, amount: Math.round(total) + 5 },
    ];

    return (
        <div>
            {/* Loading Overlay */}
            {(status === 'executing' || loading) && (
                <div className="fixed inset-0 bg-zinc-950/85 flex items-center justify-center z-50 h-full w-full backdrop-blur-2xl">
                    <div className="flex flex-col items-center gap-3 p-6 rounded-3xl bg-zinc-900/90 border border-white/10 shadow-2xl">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-lime-400 shadow-lg shadow-lime-500/20"></div>
                        <p className="text-sm font-extrabold text-lime-400 tracking-wide">Procesando Cobro...</p>
                    </div>
                </div>
            )}

            <Transition show={openmodal || false} as={Fragment}>
                <Dialog
                    as="div"
                    className="fixed z-50 inset-0 overflow-y-auto"
                    onClose={() => setOpenmodal(true)}
                >
                    <div className="min-h-screen px-4 text-center flex items-center justify-center">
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
                                className="fixed inset-0 bg-zinc-950/85 backdrop-blur-2xl transition-opacity"
                                onClick={() => setOpenmodal(false)}
                            />
                        </TransitionChild>

                        {/* Double-Bezel Modal Container (gpt-taste architecture) */}
                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95 translate-y-4 md:translate-y-0"
                            enterTo="opacity-100 scale-100 translate-y-0"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100 translate-y-0"
                            leaveTo="opacity-0 scale-95 translate-y-4 md:translate-y-0"
                        >
                            <div className="relative z-10 w-full max-w-4xl my-8 text-left transition-all transform">
                                {/* Outer Doppelrand Enclosure */}
                                <div>
                                    {/* Ambient Glow background */}
                                    <div className="absolute top-0 right-0 -mt-16 -mr-16 w-80 h-80 bg-lime-500/10 rounded-full blur-3xl pointer-events-none"></div>
                                    <div className="absolute bottom-0 left-0 -mb-16 -ml-16 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

                                    {/* Inner Core Enclosure */}
                                    <div className="relative rounded-[2rem] bg-zinc-900/90 border border-white/10 p-5 sm:p-8 backdrop-blur-xl overflow-hidden">

                                        {/* Modal Header */}
                                        <div className="flex items-center justify-between pb-6 mb-6 border-b border-white/10">
                                            <div>
                                                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-400 text-[10px] font-extrabold uppercase tracking-[0.2em] mb-1">
                                                    <SparklesIcon className="h-3.5 w-3.5" />
                                                    Terminal de Venta & Emisión
                                                </div>
                                                <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-lime-400 via-emerald-300 to-teal-300 tracking-tight">
                                                    Procesar Pago de Orden
                                                </h2>
                                            </div>

                                            {/* Circular Floating Close Button */}
                                            <button
                                                type="button"
                                                className="group flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-rose-500/20 border border-white/10 hover:border-rose-500/40 text-zinc-400 hover:text-rose-400 transition-all duration-300 cursor-pointer active:scale-95"
                                                onClick={() => setOpenmodal(false)}
                                            >
                                                <XMarkIcon className="h-5 w-5 group-hover:rotate-90 transition-transform duration-300" />
                                                <span className="sr-only">Cerrar</span>
                                            </button>
                                        </div>

                                        {/* Main Form & Financial Summary Grid */}
                                        <form onSubmit={form.handleSubmit(onSubmit)}>
                                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

                                                {/* Left Column: Payment Amount & Document Details */}
                                                <div className="lg:col-span-7 space-y-6">

                                                    {/* Payment Amount Card */}
                                                    <div className="p-4 rounded-2xl bg-zinc-950/60 border border-white/10 shadow-inner">
                                                        <label htmlFor="pago-monto" className="block text-xs font-bold text-zinc-300 uppercase tracking-wider mb-2">
                                                            Monto Recibido en Efectivo / Digital
                                                        </label>
                                                        <div className="relative flex items-center">
                                                            <span className="absolute left-4 text-lg font-bold text-lime-400">S/</span>
                                                            <input
                                                                type="number"
                                                                id="pago-monto"
                                                                step="0.01"
                                                                value={pago || ''}
                                                                onChange={handlePayment}
                                                                placeholder="0.00"
                                                                className="w-full bg-zinc-900 border border-white/15 rounded-xl pl-10 pr-4 py-3 text-xl font-extrabold text-white placeholder:text-zinc-600 focus:outline-none focus:border-lime-500 focus:ring-1 focus:ring-lime-500 transition-all"
                                                            />
                                                        </div>

                                                        {/* Quick Payment Bento Pills */}
                                                        <div className="mt-4">
                                                            <span className="text-[11px] font-semibold text-zinc-400 block mb-2">Atajos de efectivo rápido:</span>
                                                            <div className="grid grid-cols-4 gap-2">
                                                                {quickCashPills.map((pill, idx) => (
                                                                    <motion.button
                                                                        key={idx}
                                                                        type="button"
                                                                        whileTap={{ scale: 0.95 }}
                                                                        onClick={() => setPago(pill.amount)}
                                                                        className="py-2 px-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-white/10 hover:border-lime-500/50 text-xs font-extrabold text-zinc-200 hover:text-lime-400 transition-all duration-200 cursor-pointer shadow-sm text-center"
                                                                    >
                                                                        {pill.label}
                                                                    </motion.button>
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Select Comprobante & Método Pago */}
                                                    <div className="space-y-4">
                                                        <div>
                                                            <Controller
                                                                control={form.control}
                                                                name="tipoComprobanteId"
                                                                render={({ field: { value, onChange } }) => (
                                                                    <Select
                                                                        isDisabled={habitacionId.length !== 0}
                                                                        name="tipoComprobanteId"
                                                                        size="sm"
                                                                        variant="bordered"
                                                                        className="w-full"
                                                                        items={tiposComprobantes}
                                                                        label="Tipo de Comprobante"
                                                                        placeholder="Seleccione comprobante..."
                                                                        defaultSelectedKeys={habitacionId.length !== 0 ? [tipocomprobante] : []}
                                                                        classNames={{
                                                                            label: '!text-zinc-300 font-medium text-xs',
                                                                            trigger: 'border-white/20 bg-zinc-950/60 hover:border-lime-500/50 text-white min-h-10 rounded-xl',
                                                                            value: '!text-white font-semibold text-xs',
                                                                            popoverContent: 'bg-zinc-900 border border-white/10 text-white shadow-2xl'
                                                                        }}
                                                                        listboxProps={{
                                                                            itemClasses: {
                                                                                base: [
                                                                                    'bg-zinc-900',
                                                                                    'text-zinc-100',
                                                                                    'data-[hover=true]:bg-zinc-800',
                                                                                    'data-[hover=true]:text-lime-400',
                                                                                    'data-[selected=true]:bg-lime-500/20',
                                                                                    'data-[selected=true]:text-lime-400',
                                                                                ]
                                                                            }
                                                                        }}
                                                                        onSelectionChange={(key) => onChange(key.anchorKey)}
                                                                        value={value}
                                                                    >
                                                                        {(comprobante) => (
                                                                            <SelectItem key={comprobante.id} textValue={comprobante.nombre}>
                                                                                <span className="text-current font-semibold">{comprobante.nombre}</span>
                                                                            </SelectItem>
                                                                        )}
                                                                    </Select>
                                                                )}
                                                            />
                                                            {form.formState.errors.tipoComprobanteId && (
                                                                <p className="text-rose-400 text-xs mt-1 font-medium">
                                                                    {form.formState.errors.tipoComprobanteId.message}
                                                                </p>
                                                            )}
                                                        </div>

                                                        <div>
                                                            <Controller
                                                                control={form.control}
                                                                name="tipoDePagoId"
                                                                render={({ field: { value, onChange } }) => (
                                                                    <Select
                                                                        isDisabled={habitacionId.length !== 0}
                                                                        name="tipoDePagoId"
                                                                        size="sm"
                                                                        variant="bordered"
                                                                        className="w-full"
                                                                        items={tiposDePago}
                                                                        placeholder="Seleccione método de pago..."
                                                                        label="Método de Pago"
                                                                        disabledKeys={habitacionId.length === 0 ? [tipoPagoId] : []}
                                                                        defaultSelectedKeys={habitacionId.length !== 0 ? [tipoPagoId] : []}
                                                                        classNames={{
                                                                            label: '!text-zinc-300 font-medium text-xs',
                                                                            trigger: 'border-white/20 bg-zinc-950/60 hover:border-lime-500/50 text-white min-h-10 rounded-xl',
                                                                            value: '!text-white font-semibold text-xs',
                                                                            popoverContent: 'bg-zinc-900 border border-white/10 text-white shadow-2xl'
                                                                        }}
                                                                        listboxProps={{
                                                                            itemClasses: {
                                                                                base: [
                                                                                    'bg-zinc-900',
                                                                                    'text-zinc-100',
                                                                                    'data-[hover=true]:bg-zinc-800',
                                                                                    'data-[hover=true]:text-lime-400',
                                                                                    'data-[selected=true]:bg-lime-500/20',
                                                                                    'data-[selected=true]:text-lime-400',
                                                                                ]
                                                                            }
                                                                        }}
                                                                        value={value}
                                                                        onSelectionChange={(key) => onChange(key.anchorKey)}
                                                                    >
                                                                        {(tipo) => (
                                                                            <SelectItem key={tipo.id} textValue={tipo.nombre}>
                                                                                <span className="text-current font-semibold">{tipo.nombre}</span>
                                                                            </SelectItem>
                                                                        )}
                                                                    </Select>
                                                                )}
                                                            />
                                                            {form.formState.errors.tipoDePagoId && (
                                                                <p className="text-rose-400 text-xs mt-1 font-medium">
                                                                    {form.formState.errors.tipoDePagoId.message}
                                                                </p>
                                                            )}
                                                        </div>

                                                        {/* Document Type & DNI / RUC Search (If applicable) */}
                                                        {tipocliente === 'natural' && (
                                                            <div className="space-y-3 pt-2">
                                                                <Controller
                                                                    control={form.control}
                                                                    name="tipoDeDocumentoId"
                                                                    render={({ field: { onChange, value } }) => (
                                                                        <Select
                                                                            name="tipoDeDocumentoId"
                                                                            size="sm"
                                                                            variant="bordered"
                                                                            className="w-full"
                                                                            items={tiposDocumentos}
                                                                            placeholder="Seleccione tipo documento..."
                                                                            label="Tipo de Documento"
                                                                            classNames={{
                                                                                label: '!text-zinc-300 font-medium text-xs',
                                                                                trigger: 'border-white/20 bg-zinc-950/60 hover:border-lime-500/50 text-white min-h-10 rounded-xl',
                                                                                value: 'text-white font-semibold text-xs',
                                                                                popoverContent: 'bg-zinc-900 border border-white/10 text-white shadow-2xl'
                                                                            }}
                                                                            onSelectionChange={(key) => onChange(key.anchorKey)}
                                                                            value={value}
                                                                        >
                                                                            {(tipo) => (
                                                                                <SelectItem key={tipo.id} textValue={tipo.nombre}>
                                                                                    <span className="text-current font-semibold">{tipo.nombre}</span>
                                                                                </SelectItem>
                                                                            )}
                                                                        </Select>
                                                                    )}
                                                                />

                                                                <Controller
                                                                    control={form.control}
                                                                    name="numeroDocumento"
                                                                    render={({ field: { onChange, value } }) => (
                                                                        <Input
                                                                            name="numeroDocumento"
                                                                            endContent={
                                                                                <button
                                                                                    type="button"
                                                                                    className="p-1 rounded-lg text-lime-400 hover:text-lime-300 hover:bg-lime-500/10 transition-colors"
                                                                                    onClick={() => {
                                                                                        const tipoDocumento = form.watch('tipoDeDocumentoId');
                                                                                        const numeroDocumento = form.watch('numeroDocumento');
                                                                                        if (!tipoDocumento) {
                                                                                            addToast({
                                                                                                title: 'Tipo Requerido',
                                                                                                description: 'Seleccione un tipo de documento',
                                                                                                color: 'warning'
                                                                                            });
                                                                                            return;
                                                                                        }
                                                                                        if (!numeroDocumento) {
                                                                                            addToast({
                                                                                                title: 'Número Requerido',
                                                                                                description: 'Ingrese el número de documento',
                                                                                                color: 'warning'
                                                                                            });
                                                                                            return;
                                                                                        }
                                                                                        searchDocument(tipoDocumento as string, numeroDocumento as string);
                                                                                    }}
                                                                                >
                                                                                    <MagnifyingGlassIcon className="h-5 w-5" />
                                                                                </button>
                                                                            }
                                                                            label="Número de Documento"
                                                                            size="sm"
                                                                            variant="bordered"
                                                                            placeholder="Número de DNI o RUC..."
                                                                            classNames={{
                                                                                label: '!text-zinc-300 font-medium text-xs',
                                                                                inputWrapper: 'border-white/20 bg-zinc-950/60 hover:border-lime-500/50 text-white rounded-xl',
                                                                                input: 'text-white font-semibold text-xs'
                                                                            }}
                                                                            value={value}
                                                                            onChange={(val) => {
                                                                                const tipoDocumento = form.watch('tipoDeDocumentoId');
                                                                                if (tipoDocumento) {
                                                                                    onChange(val);
                                                                                } else {
                                                                                    addToast({
                                                                                        title: 'Tipo Requerido',
                                                                                        description: 'Seleccione un tipo de documento antes de ingresar el número',
                                                                                        color: 'warning'
                                                                                    });
                                                                                }
                                                                            }}
                                                                        />
                                                                    )}
                                                                />

                                                                <Controller
                                                                    control={form.control}
                                                                    name="cliente"
                                                                    render={({ field: { value, onChange } }) => (
                                                                        <Input
                                                                            name="cliente"
                                                                            value={value}
                                                                            onChange={onChange}
                                                                            label="Nombre del Cliente / Razón Social"
                                                                            size="sm"
                                                                            variant="bordered"
                                                                            placeholder="Nombre completo..."
                                                                            classNames={{
                                                                                label: '!text-zinc-300 font-medium text-xs',
                                                                                inputWrapper: 'border-white/20 bg-zinc-950/60 hover:border-lime-500/50 text-white rounded-xl',
                                                                                input: 'text-white font-semibold text-xs'
                                                                            }}
                                                                        />
                                                                    )}
                                                                />

                                                                <Controller
                                                                    control={form.control}
                                                                    name="direccion"
                                                                    render={({ field: { value, onChange } }) => (
                                                                        <Input
                                                                            name="direccion"
                                                                            value={value}
                                                                            onChange={onChange}
                                                                            label="Dirección Fiscal (Opcional)"
                                                                            size="sm"
                                                                            variant="bordered"
                                                                            placeholder="Dirección..."
                                                                            classNames={{
                                                                                label: '!text-zinc-300 font-medium text-xs',
                                                                                inputWrapper: 'border-white/20 bg-zinc-950/60 hover:border-lime-500/50 text-white rounded-xl',
                                                                                input: 'text-white font-semibold text-xs'
                                                                            }}
                                                                        />
                                                                    )}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Right Column: Financial Summary Card & Action Buttons */}
                                                <div className="lg:col-span-5 flex flex-col justify-between h-full bg-zinc-950/80 border border-white/10 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                                                    <div className="absolute top-0 right-0 w-36 h-36 bg-lime-500/10 rounded-full blur-2xl pointer-events-none"></div>

                                                    <div className="space-y-6">
                                                        <div className="flex items-center justify-between pb-3 border-b border-white/10">
                                                            <span className="text-xs font-bold uppercase tracking-wider text-zinc-400">Resumen Financiero</span>
                                                            <BanknotesIcon className="h-5 w-5 text-lime-400" />
                                                        </div>

                                                        {/* Total to Pay Display */}
                                                        <div>
                                                            <span className="text-xs text-zinc-400 block uppercase font-bold">Total a Cobrar</span>
                                                            <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                                                                {formatPrice(total)}
                                                            </span>
                                                        </div>

                                                        {/* Financial Breakdown */}
                                                        <div className="space-y-3 pt-4 border-t border-white/10 text-sm">
                                                            <div className="flex items-center justify-between text-zinc-400">
                                                                <span>Monto Recibido:</span>
                                                                <span className="font-bold text-white">{formatPrice(pago)}</span>
                                                            </div>

                                                            <div className="flex items-center justify-between text-zinc-400">
                                                                <span>Total Orden:</span>
                                                                <span className="font-bold text-white">{formatPrice(total)}</span>
                                                            </div>

                                                            {/* Vuelto Calculation Box */}
                                                            <div className={clsx(
                                                                'p-3.5 rounded-xl border flex items-center justify-between transition-all duration-300 mt-2',
                                                                vuelto < 0
                                                                    ? 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                                                                    : 'bg-lime-500/10 border-lime-500/30 text-lime-300'
                                                            )}>
                                                                <div className="flex items-center gap-2">
                                                                    {vuelto < 0 ? (
                                                                        <ExclamationTriangleIcon className="h-5 w-5 text-rose-400 animate-pulse" />
                                                                    ) : (
                                                                        <CheckCircleIcon className="h-5 w-5 text-lime-400" />
                                                                    )}
                                                                    <span className="text-sm font-bold">Vuelto</span>
                                                                </div>
                                                                <span className="text-xl font-extrabold tracking-tight">
                                                                    {formatPrice(vuelto)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Island Action Buttons */}
                                                    <div className="mt-8 space-y-3 pt-4 border-t border-white/10">
                                                        <button
                                                            type="submit"
                                                            className="w-full py-3.5 px-6 rounded-xl font-black text-sm bg-gradient-to-r from-lime-500 to-emerald-400 text-zinc-950 shadow-lg shadow-lime-500/25 hover:shadow-lime-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 group"
                                                        >
                                                            <SparklesIcon className="h-4 w-4" />
                                                            <span>Cobrar Orden</span>
                                                            <ArrowRightIcon className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={form.handleSubmit(onSubmit)}
                                                            className="w-full py-3.5 px-6 rounded-xl font-bold text-sm bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-white/10 hover:border-white/20 transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]"
                                                        >
                                                            <PrinterIcon className="h-4 w-4 text-lime-400" />
                                                            <span>Cobrar e Imprimir</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        </TransitionChild>
                    </div>
                </Dialog>
            </Transition>
        </div>
    );
};

export default ModalPayOrder;
import {
    Dialog,
    DialogPanel,
    Listbox,
    ListboxButton,
    ListboxOption,
    ListboxOptions,
    Transition,
    TransitionChild,
} from '@headlessui/react';
import React, { Fragment, useEffect, useState } from 'react';
import { ProductoOrder } from './Store';
import {
    MagnifyingGlassIcon,
    XMarkIcon,
    CheckCircleIcon,
    BanknotesIcon,
    PrinterIcon,
    ExclamationTriangleIcon,
    ArrowRightIcon,
    ChevronUpDownIcon,
    CheckIcon,
} from '@heroicons/react/24/outline';
import { addToast } from '@heroui/react';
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

interface ModalPayOrdenProps {
    total: number;
    openmodal: boolean;
    setOpenmodal: (open: boolean) => void;
    orden: ProductoOrder[];
    setOrden: (orden: ProductoOrder[]) => void;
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
    tiposComprobantes,
    habitacionId = '',
    tiposDePago,
    tiposDocumentos,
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
        },
    });

    const { clearLugarId, clearOrder, clearTipoCliente, ordenes, lugarId, tipocliente } = ventaStore();
    const router = useRouter();

    const { execute, status } = useAction(comprobanteVentaMarketAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Operación exitosa',
                        description: data.msg,
                        color: 'success',
                    });
                    clearLugarId();
                    clearOrder();
                    clearTipoCliente();
                    setOpenmodal(false);
                    router.push(`/dashboard/recivos/${data.data?.id}`);
                } else {
                    addToast({
                        title: 'Error de cobro',
                        description: data.msg,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error de procesamiento',
                description: 'Error al procesar el pago de la comanda',
                color: 'danger',
            });
        },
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
                description: 'Método de pago no encontrado',
                color: 'danger',
            });
            setLoadingState(false);
            return;
        }

        if (vuelto < 0 || pago <= 0) {
            addToast({
                title: 'Monto insuficiente',
                description: 'El monto recibido no cubre el total de la comanda',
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
            const tipoPagoSeleccionado = tiposDePago.find((tipo) => tipo.nombre === 'Falta pagar');
            if (tipoPagoSeleccionado) {
                setTipoPagoId(tipoPagoSeleccionado.id);
            }
            return;
        } else {
            const tipoPagoSeleccionado = tiposDePago.find((tipo) => tipo.nombre === 'Falta pagar');
            const tipoComprobanteDefault = tiposComprobantes.find((tipo) => tipo.nombre === 'Ticket');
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
        { label: `Exacto (S/ ${total.toFixed(2)})`, amount: Number(total.toFixed(2)) },
        { label: 'S/ 10', amount: 10 },
        { label: 'S/ 20', amount: 20 },
        { label: 'S/ 50', amount: 50 },
        { label: 'S/ 100', amount: 100 },
        { label: 'S/ 200', amount: 200 },
        { label: `S/ ${Math.ceil(total + 5)}`, amount: Math.ceil(total + 5) },
        { label: `S/ ${Math.ceil(total + 10)}`, amount: Math.ceil(total + 10) },
    ];

    return (
        <div>
            {/* Loading Overlay */}
            {(status === 'executing' || loading) && (
                <div className="fixed inset-0 bg-zinc-950/90 flex items-center justify-center z-50 h-full w-full">
                    <div className="flex flex-col items-center gap-3 p-6 rounded-xl bg-zinc-900 border border-zinc-800">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-lime-400"></div>
                        <p className="text-xs font-semibold text-zinc-200">Procesando cobro de comanda…</p>
                    </div>
                </div>
            )}

            <Transition show={openmodal || false} as={Fragment}>
                <Dialog
                    as="div"
                    className="fixed z-50 inset-0 overflow-y-auto"
                    onClose={() => {}}
                >
                    <div className="min-h-screen px-4 text-center flex items-center justify-center">
                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-200"
                            enterFrom="opacity-0"
                            enterTo="opacity-100"
                            leave="ease-out duration-150"
                            leaveFrom="opacity-100"
                            leaveTo="opacity-0"
                        >
                            <div
                                aria-hidden="true"
                                className="fixed inset-0 bg-zinc-950/85 transition-opacity"
                                onClick={() => setOpenmodal(false)}
                            />
                        </TransitionChild>

                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-200"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-out duration-150"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <DialogPanel className="relative z-10 w-full max-w-4xl my-8 text-left transform">
                                <div className="relative rounded-xl bg-zinc-900 border border-zinc-800 p-5 sm:p-7">
                                    {/* Modal Header */}
                                    <div className="flex items-center justify-between pb-5 mb-6 border-b border-zinc-800">
                                        <div>
                                            <span className="text-xs font-medium text-zinc-400 block mb-0.5">
                                                Emisión de comprobante y registro en caja
                                            </span>
                                            <h2 className="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
                                                Liquidar Comanda
                                            </h2>
                                        </div>

                                        <button
                                            type="button"
                                            className="flex items-center justify-center w-8 h-8 rounded-md bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-zinc-100 transition-colors cursor-pointer"
                                            onClick={() => setOpenmodal(false)}
                                        >
                                            <XMarkIcon className="h-4 w-4" />
                                            <span className="sr-only">Cerrar</span>
                                        </button>
                                    </div>

                                    {/* Main Form & Financial Summary Grid */}
                                    <form onSubmit={form.handleSubmit(onSubmit)}>
                                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                                            {/* Left Column: Payment Amount & Document Details */}
                                            <div className="lg:col-span-7 space-y-5">
                                                {/* Payment Amount Card */}
                                                <div className="p-4 rounded-lg bg-zinc-950 border border-zinc-800">
                                                    <label
                                                        htmlFor="pago-monto"
                                                        className="block text-xs font-medium text-zinc-300 mb-2"
                                                    >
                                                        Monto recibido (efectivo o digital)
                                                    </label>
                                                    <div className="relative flex items-center">
                                                        <span className="absolute left-3.5 text-base font-semibold text-zinc-400">
                                                            S/
                                                        </span>
                                                        <input
                                                            type="number"
                                                            id="pago-monto"
                                                            step="0.01"
                                                            value={pago || ''}
                                                            onChange={handlePayment}
                                                            placeholder="0.00"
                                                            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-4 py-2.5 text-lg font-bold text-zinc-100 tabular-nums placeholder:text-zinc-600 focus:outline-none focus:border-lime-400 transition-colors"
                                                        />
                                                    </div>

                                                    {/* Quick Payment Shortcuts */}
                                                    <div className="mt-3.5">
                                                        <span className="text-xs text-zinc-400 block mb-2">
                                                            Importes rápidos:
                                                        </span>
                                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                                            {quickCashPills.map((pill, idx) => (
                                                                <button
                                                                    key={idx}
                                                                    type="button"
                                                                    onClick={(e) => {
                                                                        e.preventDefault();
                                                                        e.stopPropagation();
                                                                        setPago(pill.amount);
                                                                    }}
                                                                    className={clsx(
                                                                        'py-1.5 px-2.5 rounded-md border text-xs font-medium tabular-nums transition-colors cursor-pointer text-center truncate',
                                                                        pago === pill.amount
                                                                            ? 'bg-zinc-900 border-lime-400 text-lime-400'
                                                                            : 'bg-zinc-900 hover:bg-zinc-800 border-zinc-800 text-zinc-200'
                                                                    )}
                                                                >
                                                                    {pill.label}
                                                                </button>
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
                                                            render={({ field: { value, onChange } }) => {
                                                                const selectedKey =
                                                                    value || (habitacionId.length !== 0 ? tipocomprobante : '');
                                                                const selectedComprobante = tiposComprobantes.find(
                                                                    (c) => String(c.id) === String(selectedKey)
                                                                );
                                                                const isLocked = habitacionId.length !== 0;

                                                                return (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                                                            Tipo de comprobante
                                                                        </label>
                                                                        <Listbox
                                                                            value={String(selectedKey)}
                                                                            onChange={(val: string) => onChange(val)}
                                                                            disabled={isLocked}
                                                                        >
                                                                            <div className="relative">
                                                                                <ListboxButton
                                                                                    className={clsx(
                                                                                        'relative w-full h-10 rounded-lg bg-zinc-950 border border-zinc-800 pl-3.5 pr-10 text-left text-xs font-medium transition-colors focus:outline-none focus:border-lime-400',
                                                                                        isLocked
                                                                                            ? 'opacity-60 cursor-not-allowed text-zinc-400'
                                                                                            : 'hover:border-zinc-700 cursor-pointer text-zinc-100'
                                                                                    )}
                                                                                >
                                                                                    <span
                                                                                        className={clsx(
                                                                                            'block truncate',
                                                                                            selectedComprobante
                                                                                                ? 'text-zinc-100'
                                                                                                : 'text-zinc-500'
                                                                                        )}
                                                                                    >
                                                                                        {selectedComprobante
                                                                                            ? selectedComprobante.nombre
                                                                                            : 'Seleccione comprobante...'}
                                                                                    </span>
                                                                                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                                                                        <ChevronUpDownIcon
                                                                                            className="h-4 w-4 text-zinc-400"
                                                                                            aria-hidden="true"
                                                                                        />
                                                                                    </span>
                                                                                </ListboxButton>

                                                                                <ListboxOptions className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg bg-zinc-900 border border-zinc-800 py-1 text-xs focus:outline-none">
                                                                                    {tiposComprobantes.map((comprobante) => (
                                                                                        <ListboxOption
                                                                                            key={comprobante.id}
                                                                                            value={String(comprobante.id)}
                                                                                            className="group relative cursor-pointer select-none py-2 pl-3.5 pr-9 text-zinc-200 data-focus:bg-zinc-800 data-focus:text-lime-400 data-selected:bg-zinc-800/60 data-selected:text-lime-400"
                                                                                        >
                                                                                            <span className="block truncate font-medium group-data-selected:font-semibold">
                                                                                                {comprobante.nombre}
                                                                                            </span>
                                                                                            <span className="absolute inset-y-0 right-0 hidden items-center pr-3 text-lime-400 group-data-selected:flex">
                                                                                                <CheckIcon
                                                                                                    className="h-4 w-4"
                                                                                                    aria-hidden="true"
                                                                                                />
                                                                                            </span>
                                                                                        </ListboxOption>
                                                                                    ))}
                                                                                </ListboxOptions>
                                                                            </div>
                                                                        </Listbox>
                                                                    </div>
                                                                );
                                                            }}
                                                        />
                                                        {form.formState.errors.tipoComprobanteId && (
                                                            <p className="text-[#e5566f] text-xs mt-1 font-medium">
                                                                {form.formState.errors.tipoComprobanteId.message}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <Controller
                                                            control={form.control}
                                                            name="tipoDePagoId"
                                                            render={({ field: { value, onChange } }) => {
                                                                const selectedKey =
                                                                    value || (habitacionId.length !== 0 ? tipoPagoId : '');
                                                                const selectedTipoPago = tiposDePago.find(
                                                                    (t) => String(t.id) === String(selectedKey)
                                                                );
                                                                const isLocked = habitacionId.length !== 0;

                                                                return (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                                                            Método de pago
                                                                        </label>
                                                                        <Listbox
                                                                            value={String(selectedKey)}
                                                                            onChange={(val: string) => onChange(val)}
                                                                            disabled={isLocked}
                                                                        >
                                                                            <div className="relative">
                                                                                <ListboxButton
                                                                                    className={clsx(
                                                                                        'relative w-full h-10 rounded-lg bg-zinc-950 border border-zinc-800 pl-3.5 pr-10 text-left text-xs font-medium transition-colors focus:outline-none focus:border-lime-400',
                                                                                        isLocked
                                                                                            ? 'opacity-60 cursor-not-allowed text-zinc-400'
                                                                                            : 'hover:border-zinc-700 cursor-pointer text-zinc-100'
                                                                                    )}
                                                                                >
                                                                                    <span
                                                                                        className={clsx(
                                                                                            'block truncate',
                                                                                            selectedTipoPago
                                                                                                ? 'text-zinc-100'
                                                                                                : 'text-zinc-500'
                                                                                        )}
                                                                                    >
                                                                                        {selectedTipoPago
                                                                                            ? selectedTipoPago.nombre
                                                                                            : 'Seleccione método de pago...'}
                                                                                    </span>
                                                                                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                                                                        <ChevronUpDownIcon
                                                                                            className="h-4 w-4 text-zinc-400"
                                                                                            aria-hidden="true"
                                                                                        />
                                                                                    </span>
                                                                                </ListboxButton>

                                                                                <ListboxOptions className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg bg-zinc-900 border border-zinc-800 py-1 text-xs focus:outline-none">
                                                                                    {tiposDePago.map((tipo) => {
                                                                                        const isOptionDisabled =
                                                                                            habitacionId.length === 0 &&
                                                                                            tipo.id === tipoPagoId;
                                                                                        return (
                                                                                            <ListboxOption
                                                                                                key={tipo.id}
                                                                                                value={tipo.id}
                                                                                                disabled={isOptionDisabled}
                                                                                                className={clsx(
                                                                                                    'group relative select-none py-2 pl-3.5 pr-9',
                                                                                                    isOptionDisabled
                                                                                                        ? 'opacity-40 cursor-not-allowed text-zinc-500'
                                                                                                        : 'cursor-pointer text-zinc-200 data-focus:bg-zinc-800 data-focus:text-lime-400 data-selected:bg-zinc-800/60 data-selected:text-lime-400'
                                                                                                )}
                                                                                            >
                                                                                                <span className="block truncate font-medium group-data-selected:font-semibold">
                                                                                                    {tipo.nombre}
                                                                                                </span>
                                                                                                <span className="absolute inset-y-0 right-0 hidden items-center pr-3 text-lime-400 group-data-selected:flex">
                                                                                                    <CheckIcon
                                                                                                        className="h-4 w-4"
                                                                                                        aria-hidden="true"
                                                                                                    />
                                                                                                </span>
                                                                                            </ListboxOption>
                                                                                        );
                                                                                    })}
                                                                                </ListboxOptions>
                                                                            </div>
                                                                        </Listbox>
                                                                    </div>
                                                                );
                                                            }}
                                                        />
                                                        {form.formState.errors.tipoDePagoId && (
                                                            <p className="text-[#e5566f] text-xs mt-1 font-medium">
                                                                {form.formState.errors.tipoDePagoId.message}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Document Type & DNI / RUC Search */}
                                                    {tipocliente === 'natural' && (
                                                        <div className="space-y-3 pt-2">
                                                            <Controller
                                                                control={form.control}
                                                                name="tipoDeDocumentoId"
                                                                render={({ field: { onChange, value } }) => {
                                                                    const selectedDoc = tiposDocumentos.find(
                                                                        (d) => String(d.id) === String(value || '')
                                                                    );
                                                                    return (
                                                                        <div>
                                                                            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                                                                Tipo de documento
                                                                            </label>
                                                                            <Listbox
                                                                                value={value || ''}
                                                                                onChange={(val: string) => onChange(val)}
                                                                            >
                                                                                <div className="relative">
                                                                                    <ListboxButton className="relative w-full h-10 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-700 pl-3.5 pr-10 text-left text-xs font-medium text-zinc-100 transition-colors cursor-pointer focus:outline-none focus:border-lime-400">
                                                                                        <span
                                                                                            className={clsx(
                                                                                                'block truncate',
                                                                                                selectedDoc
                                                                                                    ? 'text-zinc-100'
                                                                                                    : 'text-zinc-500'
                                                                                            )}
                                                                                        >
                                                                                            {selectedDoc
                                                                                                ? selectedDoc.nombre
                                                                                                : 'Seleccione tipo documento...'}
                                                                                        </span>
                                                                                        <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                                                                                            <ChevronUpDownIcon
                                                                                                className="h-4 w-4 text-zinc-400"
                                                                                                aria-hidden="true"
                                                                                            />
                                                                                        </span>
                                                                                    </ListboxButton>

                                                                                    <ListboxOptions className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-lg bg-zinc-900 border border-zinc-800 py-1 text-xs focus:outline-none">
                                                                                        {tiposDocumentos.map((tipo) => (
                                                                                            <ListboxOption
                                                                                                key={tipo.id}
                                                                                                value={tipo.id}
                                                                                                className="group relative cursor-pointer select-none py-2 pl-3.5 pr-9 text-zinc-200 data-focus:bg-zinc-800 data-focus:text-lime-400 data-selected:bg-zinc-800/60 data-selected:text-lime-400"
                                                                                            >
                                                                                                <span className="block truncate font-medium group-data-selected:font-semibold">
                                                                                                    {tipo.nombre}
                                                                                                </span>
                                                                                                <span className="absolute inset-y-0 right-0 hidden items-center pr-3 text-lime-400 group-data-selected:flex">
                                                                                                    <CheckIcon
                                                                                                        className="h-4 w-4"
                                                                                                        aria-hidden="true"
                                                                                                    />
                                                                                                </span>
                                                                                            </ListboxOption>
                                                                                        ))}
                                                                                    </ListboxOptions>
                                                                                </div>
                                                                            </Listbox>
                                                                        </div>
                                                                    );
                                                                }}
                                                            />

                                                            <Controller
                                                                control={form.control}
                                                                name="numeroDocumento"
                                                                render={({ field: { onChange, value } }) => (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                                                            Número de documento
                                                                        </label>
                                                                        <div className="relative flex items-center">
                                                                            <input
                                                                                type="text"
                                                                                name="numeroDocumento"
                                                                                value={value || ''}
                                                                                placeholder="Número de DNI o RUC..."
                                                                                className="w-full h-10 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-700 pl-3.5 pr-10 text-xs font-medium text-zinc-100 tabular-nums placeholder:text-zinc-500 focus:outline-none focus:border-lime-400 transition-colors"
                                                                                onChange={(val) => {
                                                                                    const tipoDocumento =
                                                                                        form.watch('tipoDeDocumentoId');
                                                                                    if (tipoDocumento) {
                                                                                        onChange(val);
                                                                                    } else {
                                                                                        addToast({
                                                                                            title: 'Tipo requerido',
                                                                                            description:
                                                                                                'Seleccione un tipo de documento antes de ingresar el número',
                                                                                            color: 'warning',
                                                                                        });
                                                                                    }
                                                                                }}
                                                                            />
                                                                            <button
                                                                                type="button"
                                                                                aria-label="Consultar documento"
                                                                                className="absolute right-2 p-1.5 rounded-md text-lime-400 hover:bg-zinc-800 transition-colors cursor-pointer"
                                                                                onClick={() => {
                                                                                    const tipoDocumento =
                                                                                        form.watch('tipoDeDocumentoId');
                                                                                    const numeroDocumento =
                                                                                        form.watch('numeroDocumento');
                                                                                    if (!tipoDocumento) {
                                                                                        addToast({
                                                                                            title: 'Tipo requerido',
                                                                                            description:
                                                                                                'Seleccione un tipo de documento',
                                                                                            color: 'warning',
                                                                                        });
                                                                                        return;
                                                                                    }
                                                                                    if (!numeroDocumento) {
                                                                                        addToast({
                                                                                            title: 'Número requerido',
                                                                                            description:
                                                                                                'Ingrese el número de documento',
                                                                                            color: 'warning',
                                                                                        });
                                                                                        return;
                                                                                    }
                                                                                    searchDocument(
                                                                                        tipoDocumento as string,
                                                                                        numeroDocumento as string
                                                                                    );
                                                                                }}
                                                                            >
                                                                                <MagnifyingGlassIcon className="h-4 w-4" />
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            />

                                                            <Controller
                                                                control={form.control}
                                                                name="cliente"
                                                                render={({ field: { value, onChange } }) => (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                                                            Nombre del cliente o razón social
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            name="cliente"
                                                                            value={value || ''}
                                                                            onChange={onChange}
                                                                            placeholder="Nombre completo..."
                                                                            className="w-full h-10 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-700 px-3.5 text-xs font-medium text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-lime-400 transition-colors"
                                                                        />
                                                                    </div>
                                                                )}
                                                            />

                                                            <Controller
                                                                control={form.control}
                                                                name="direccion"
                                                                render={({ field: { value, onChange } }) => (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                                                                            Dirección fiscal (opcional)
                                                                        </label>
                                                                        <input
                                                                            type="text"
                                                                            name="direccion"
                                                                            value={value || ''}
                                                                            onChange={onChange}
                                                                            placeholder="Dirección..."
                                                                            className="w-full h-10 rounded-lg bg-zinc-950 border border-zinc-800 hover:border-zinc-700 px-3.5 text-xs font-medium text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-lime-400 transition-colors"
                                                                        />
                                                                    </div>
                                                                )}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Right Column: Financial Summary Card & Action Buttons */}
                                            <div className="lg:col-span-5 flex flex-col justify-between h-full bg-zinc-950 border border-zinc-800 rounded-lg p-5">
                                                <div className="space-y-5">
                                                    <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
                                                        <span className="text-xs font-medium text-zinc-400">
                                                            Resumen de liquidación
                                                        </span>
                                                        <BanknotesIcon className="h-4 w-4 text-zinc-400" />
                                                    </div>

                                                    {/* Total to Pay Display */}
                                                    <div>
                                                        <span className="text-xs text-zinc-400 block">
                                                            Total a cobrar
                                                        </span>
                                                        <span className="text-3xl font-bold text-zinc-100 tracking-tight tabular-nums mt-0.5 block">
                                                            {formatPrice(total)}
                                                        </span>
                                                    </div>

                                                    {/* Financial Breakdown */}
                                                    <div className="space-y-2.5 pt-4 border-t border-zinc-800 text-xs">
                                                        <div className="flex items-center justify-between text-zinc-400">
                                                            <span>Monto recibido</span>
                                                            <span className="font-semibold text-zinc-100 tabular-nums">
                                                                {formatPrice(pago)}
                                                            </span>
                                                        </div>

                                                        <div className="flex items-center justify-between text-zinc-400">
                                                            <span>Importe de la orden</span>
                                                            <span className="font-semibold text-zinc-100 tabular-nums">
                                                                {formatPrice(total)}
                                                            </span>
                                                        </div>

                                                        {/* Vuelto Calculation Box */}
                                                        <div
                                                            className={clsx(
                                                                'p-3 rounded-lg border flex items-center justify-between mt-2',
                                                                vuelto < 0
                                                                    ? 'bg-[#2c1a20] border-[#e5566f]/40 text-[#e5566f]'
                                                                    : 'bg-[#1b2828] border-[#5fc39c]/30 text-[#5fc39c]'
                                                            )}
                                                        >
                                                            <div className="flex items-center gap-2">
                                                                {vuelto < 0 ? (
                                                                    <ExclamationTriangleIcon className="h-4 w-4 shrink-0" />
                                                                ) : (
                                                                    <CheckCircleIcon className="h-4 w-4 shrink-0" />
                                                                )}
                                                                <span className="text-xs font-semibold">
                                                                    {vuelto < 0 ? 'Faltante' : 'Vuelto a entregar'}
                                                                </span>
                                                            </div>
                                                            <span className="text-base font-bold tabular-nums">
                                                                {formatPrice(Math.abs(vuelto))}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Action Buttons */}
                                                <div className="mt-6 space-y-2.5 pt-4 border-t border-zinc-800">
                                                    <button
                                                        type="submit"
                                                        className="w-full h-10 px-5 rounded-md font-semibold text-xs bg-lime-400 hover:bg-lime-300 text-zinc-950 transition-colors cursor-pointer flex items-center justify-center gap-2"
                                                    >
                                                        <span>Confirmar cobro</span>
                                                        <ArrowRightIcon className="h-3.5 w-3.5" />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={form.handleSubmit(onSubmit)}
                                                        className="w-full h-10 px-5 rounded-md font-medium text-xs bg-zinc-900 hover:bg-zinc-800 text-zinc-200 border border-zinc-800 transition-colors cursor-pointer flex items-center justify-center gap-2"
                                                    >
                                                        <PrinterIcon className="h-3.5 w-3.5 text-zinc-400" />
                                                        <span>Cobrar e imprimir comprobante</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </form>
                                </div>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </Dialog>
            </Transition>
        </div>
    );
};

export default ModalPayOrder;

'use client';

import { TipoPago } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import { pagarRecojoAction } from '@/server/actions/recojo/pagar-recojo-action';
import { useGSAP } from '@gsap/react';
import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react';
import {
    ArrowPathIcon,
    BanknotesIcon,
    BuildingLibraryIcon,
    CheckCircleIcon,
    CreditCardIcon,
    CurrencyDollarIcon,
    QrCodeIcon,
    ShieldCheckIcon,
    TicketIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { addToast } from '@heroui/react';
import gsap from 'gsap';
import { useAction } from 'next-safe-action/hooks';
import React, { useId, useRef, useState } from 'react';

gsap.registerPlugin(useGSAP);

interface IProps {
    open: boolean;
    setOpen: (open: boolean) => void;
    tiposPago: TipoPago[];
    idRecojo: string;
    precio: number;
}

interface PaymentVisualConfig {
    icon: React.ComponentType<{ className?: string }>;
    accentColor: string;
    badgeText: string;
}

const getPaymentVisualConfig = (nombre: string): PaymentVisualConfig => {
    const normalized = nombre.toLowerCase().trim();
    if (normalized.includes('efectivo')) {
        return {
            icon: BanknotesIcon,
            accentColor: 'emerald',
            badgeText: 'Efectivo',
        };
    }
    if (normalized.includes('tarjeta')) {
        return {
            icon: CreditCardIcon,
            accentColor: 'blue',
            badgeText: 'POS / Tarjeta',
        };
    }
    if (normalized.includes('yape')) {
        return {
            icon: QrCodeIcon,
            accentColor: 'purple',
            badgeText: 'Billetera QR',
        };
    }
    if (normalized.includes('plin')) {
        return {
            icon: QrCodeIcon,
            accentColor: 'cyan',
            badgeText: 'Billetera QR',
        };
    }
    if (normalized.includes('deposito') || normalized.includes('transferencia')) {
        return {
            icon: BuildingLibraryIcon,
            accentColor: 'amber',
            badgeText: 'Bancario',
        };
    }
    return {
        icon: CurrencyDollarIcon,
        accentColor: 'zinc',
        badgeText: 'Digital',
    };
};

const ModalPagarRecojo = ({ idRecojo, open, setOpen, tiposPago, precio }: IProps) => {
    const modalScopeRef = useRef<HTMLDivElement | null>(null);
    const tiposPagoFilter = tiposPago.filter(tipo => tipo.nombre !== 'Falta pagar');
    const [selectedPaymentId, setSelectedPaymentId] = useState<string>('');
    const [validationError, setValidationError] = useState<boolean>(false);
    const headingId = useId();

    const { execute, status } = useAction(pagarRecojoAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Operacion exitosa',
                        description: data.msg,
                        color: 'success',
                        shouldShowTimeoutProgress: true,
                    });
                    setSelectedPaymentId('');
                    setValidationError(false);
                    setOpen(false);
                    // if (data.ticketId) {
                    //     window.open(`/dashboard/comprobante/${data.ticketId}`, '_blank');
                    // }
                } else {
                    addToast({
                        title: 'Error de cobro',
                        description: data.msg,
                        color: 'danger',
                        shouldShowTimeoutProgress: true,
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error del sistema',
                description: 'Error al procesar el pago del recojo. Intente nuevamente.',
                color: 'danger',
                shouldShowTimeoutProgress: true,
            });
        }
    });

    const isExecuting = status === 'executing';

    useGSAP(
        () => {
            if (!open) return;

            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

            tl.fromTo(
                '.gsap-modal-header',
                { opacity: 0, y: -12 },
                { opacity: 1, y: 0, duration: 0.35 }
            )
                .fromTo(
                    '.gsap-ledger-card',
                    { opacity: 0, y: 16, scale: 0.98 },
                    { opacity: 1, y: 0, scale: 1, duration: 0.4 },
                    '-=0.2'
                )
                .fromTo(
                    '.gsap-payment-card',
                    { opacity: 0, y: 14, scale: 0.96 },
                    {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        duration: 0.32,
                        stagger: 0.04,
                        ease: 'back.out(1.2)',
                    },
                    '-=0.25'
                )
                .fromTo(
                    '.gsap-modal-footer',
                    { opacity: 0, y: 8 },
                    { opacity: 1, y: 0, duration: 0.28 },
                    '-=0.15'
                );
        },
        { dependencies: [open], scope: modalScopeRef }
    );

    const handleSelectPayment = (id: string) => {
        if (isExecuting) return;
        setSelectedPaymentId(id);
        if (validationError) setValidationError(false);
    };

    const handleConfirmPayment = () => {
        if (!idRecojo) return;
        if (!selectedPaymentId) {
            setValidationError(true);
            return;
        }
        execute({ recojoId: idRecojo, tipoPagoId: selectedPaymentId });
    };

    const handleClose = () => {
        if (isExecuting) return;
        setValidationError(false);
        setOpen(false);
    };

    const selectedMethod = tiposPagoFilter.find(item => item.id === selectedPaymentId);

    return (
        <Dialog
            open={open}
            onClose={handleClose}
            className="relative z-50"
        >
            <DialogBackdrop
                transition
                className="fixed inset-0 bg-zinc-950/70 backdrop-blur-md transition-opacity duration-300 data-closed:opacity-0 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in"
            />

            <div className="fixed inset-0 z-10 w-screen overflow-y-auto">
                <div className="flex min-h-full items-center justify-center p-4 text-center sm:p-6">
                    <DialogPanel
                        ref={modalScopeRef}
                        transition
                        className="relative w-full max-w-xl overflow-hidden rounded-3xl bg-white/95 text-left shadow-2xl ring-1 ring-zinc-900/10 transition-all dark:bg-zinc-950/90 dark:ring-white/10 backdrop-blur-2xl data-closed:translate-y-4 data-closed:opacity-0 data-closed:sm:scale-95 data-enter:duration-300 data-enter:ease-out data-leave:duration-200 data-leave:ease-in"
                    >
                        {/* Ambient Radial Accent */}
                        <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-lime-500/15 blur-3xl dark:bg-lime-400/10" />
                        <div className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl dark:bg-emerald-400/5" />

                        {/* Top Control Bar */}
                        <div className="gsap-modal-header relative flex items-center justify-between border-b border-zinc-200/80 px-6 py-5 dark:border-zinc-800/80">
                            <div className="flex items-center gap-3">
                                <div className="flex size-11 items-center justify-center rounded-2xl bg-lime-500/10 text-lime-600 ring-1 ring-lime-500/20 dark:bg-lime-400/10 dark:text-lime-400 dark:ring-lime-400/20">
                                    <CurrencyDollarIcon className="size-6 stroke-2" aria-hidden="true" />
                                </div>
                                <div>
                                    <DialogTitle
                                        as="h3"
                                        id={headingId}
                                        className="text-lg font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
                                    >
                                        Liquidacion y Pago de Recojo
                                    </DialogTitle>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400">
                                        Selecciona el metodo para registrar el ingreso y emitir el ticket
                                    </p>
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={isExecuting}
                                className="group -mr-1 flex size-9 items-center justify-center rounded-xl text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                                aria-label="Cerrar modal"
                            >
                                <XMarkIcon className="size-5 transition-transform duration-200 group-hover:scale-110" />
                            </button>
                        </div>

                        {/* Main Modal Body */}
                        <div className="space-y-5 px-6 py-6">
                            {/* Bento Ledger Summary Card */}
                            <div className="gsap-ledger-card relative overflow-hidden rounded-2xl border border-zinc-200/90 bg-linear-to-br from-zinc-50 via-white to-zinc-50/50 p-5 shadow-xs dark:border-zinc-800/90 dark:from-zinc-900/90 dark:via-zinc-900/60 dark:to-zinc-950/80">
                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <span className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase dark:text-zinc-400">
                                                Total a liquidar
                                            </span>
                                            <span className="inline-flex items-center rounded-md bg-lime-500/10 px-2 py-0.5 text-[10px] font-medium text-lime-700 dark:bg-lime-400/10 dark:text-lime-300">
                                                Recojo pendiente
                                            </span>
                                        </div>
                                        <div className="text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-white sm:text-4xl">
                                            {formatPrice(precio)}
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-start gap-1.5 rounded-xl border border-zinc-200/80 bg-white/70 px-3.5 py-2.5 sm:items-end dark:border-zinc-800/80 dark:bg-zinc-950/50">
                                        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200">
                                            <TicketIcon className="size-4 text-lime-600 dark:text-lime-400" />
                                            <span>Emision de Ticket</span>
                                        </div>
                                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                            Apertura directa de comprobante
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Methods Section */}
                            <div className="space-y-3">
                                <div className="flex items-center justify-between">
                                    <label className="text-xs font-semibold tracking-wide text-zinc-700 uppercase dark:text-zinc-300">
                                        Metodo de pago
                                    </label>
                                    <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
                                        {selectedMethod ? `Seleccionado: ${selectedMethod.nombre}` : 'Requerido'}
                                    </span>
                                </div>

                                {/* Gapless Responsive Bento Grid */}
                                <div className="grid grid-flow-dense grid-cols-2 gap-2.5 sm:grid-cols-3">
                                    {tiposPagoFilter.map((pago) => {
                                        const config = getPaymentVisualConfig(pago.nombre);
                                        const IconComponent = config.icon;
                                        const isSelected = selectedPaymentId === pago.id;

                                        return (
                                            <button
                                                key={pago.id}
                                                type="button"
                                                onClick={() => handleSelectPayment(pago.id)}
                                                disabled={isExecuting}
                                                className={`gsap-payment-card group relative flex flex-col justify-between overflow-hidden rounded-xl border p-3.5 text-left transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-lime-500 disabled:opacity-50 ${isSelected
                                                    ? 'border-lime-500 bg-lime-500/10 shadow-sm ring-1 ring-lime-500 dark:border-lime-400 dark:bg-lime-400/10 dark:ring-lime-400'
                                                    : 'border-zinc-200/80 bg-zinc-50/50 hover:border-zinc-300 hover:bg-zinc-100/80 hover:shadow-xs dark:border-zinc-800/80 dark:bg-zinc-900/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-900/80'
                                                    }`}
                                            >
                                                <div className="flex items-center justify-between">
                                                    <div
                                                        className={`flex size-8 items-center justify-center rounded-lg transition-transform duration-300 group-hover:scale-105 ${isSelected
                                                            ? 'bg-lime-600 text-white dark:bg-lime-400 dark:text-zinc-950'
                                                            : 'bg-zinc-200/60 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                                                            }`}
                                                    >
                                                        <IconComponent className="size-4.5" />
                                                    </div>
                                                    {isSelected && (
                                                        <CheckCircleIcon className="size-5 text-lime-600 dark:text-lime-400" />
                                                    )}
                                                </div>

                                                <div className="mt-3">
                                                    <span className="block truncate text-xs font-bold text-zinc-900 dark:text-zinc-100">
                                                        {pago.nombre}
                                                    </span>
                                                    <span className="block text-[10px] text-zinc-500 dark:text-zinc-400">
                                                        {config.badgeText}
                                                    </span>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>

                                {validationError && (
                                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 dark:text-red-400">
                                        Debes seleccionar un metodo de pago antes de continuar.
                                    </div>
                                )}
                            </div>

                            {/* Security & Caja Information Pill */}
                            <div className="flex items-center gap-2.5 rounded-xl border border-zinc-200/60 bg-zinc-100/50 px-3.5 py-2.5 text-xs text-zinc-600 dark:border-zinc-800/60 dark:bg-zinc-900/40 dark:text-zinc-400">
                                <ShieldCheckIcon className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                <span>
                                    El cobro se asociara de forma automatica a la caja abierta de turno.
                                </span>
                            </div>
                        </div>

                        {/* High-Contrast Action Footer */}
                        <div className="gsap-modal-footer flex flex-col-reverse items-stretch gap-2.5 border-t border-zinc-200/80 bg-zinc-50/50 px-6 py-4 sm:flex-row sm:items-center sm:justify-end dark:border-zinc-800/80 dark:bg-zinc-950/40">
                            <button
                                type="button"
                                onClick={handleClose}
                                disabled={isExecuting}
                                className="inline-flex items-center justify-center rounded-xl border border-zinc-300 px-4 py-2.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-100 disabled:opacity-50 sm:w-auto dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                onClick={handleConfirmPayment}
                                disabled={isExecuting}
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-lime-600 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-lime-600/20 transition-all duration-150 hover:bg-lime-500 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto dark:bg-lime-500 dark:text-zinc-950 dark:shadow-none dark:hover:bg-lime-400"
                            >
                                {isExecuting ? (
                                    <>
                                        <ArrowPathIcon className="size-4 animate-spin" />
                                        <span>Procesando pago...</span>
                                    </>
                                ) : (
                                    <>
                                        <CheckCircleIcon className="size-4" />
                                        <span>Cobrar {formatPrice(precio)}</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </DialogPanel>
                </div>
            </div>
        </Dialog>
    );
};

export default ModalPagarRecojo;
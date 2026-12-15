'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { addToast, cn } from '@heroui/react';
import {
    CheckCircleIcon,
    DocumentTextIcon,
    ExclamationTriangleIcon,
    LockClosedIcon,
    MagnifyingGlassIcon,
    PlusIcon,
    TrashIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import formatPrice from '@/lib/format-price';
import {
    crearNotaCreditoSchema,
    MOTIVOS_NOTA_CREDITO,
    SUNAT_DOC_FACTURA,
    type CodMotivoNotaCredito,
    type CrearNotaCreditoFormValues,
    type SunatTipoDocAfectado,
} from '@/types/nota-credito-schema';
import { emitirNotaCreditoAction } from '@/server/actions/comprobantes/emitir-nota-credito-action';

export interface ComprobanteAfectableItem {
    id: number;
    serie: string;
    numero: string;
    tipDoc: SunatTipoDocAfectado;
    tipoNombre: string;
    monto: number;
    moneda: string;
    clienteNombre: string;
    clienteNumeroDocumento: string;
    estadoSunat: string | null;
    tipoOperacion: string | null;
    createdAt: string;
}

export interface DefaultSeriesNotaCredito {
    factura: string;
    boleta: string;
}

interface ModalNuevaNotaCreditoProps {
    isOpen: boolean;
    onClose: () => void;
    comprobantes: ComprobanteAfectableItem[];
    defaultSeries: DefaultSeriesNotaCredito;
    igvPorcentaje: number;
}

type FiltroTipoComprobante = 'todos' | 'factura' | 'boleta';

const MOTIVO_LABELS: Record<number, string> = {
    1: 'Anulación de la operación',
    2: 'Anulación por error en el RUC',
    3: 'Corrección por error en la descripción',
    4: 'Descuento global',
    5: 'Descuento por ítem',
    6: 'Devolución total',
    7: 'Devolución por ítem',
    8: 'Bonificación',
    9: 'Disminución en el valor',
    10: 'Otros conceptos',
    11: 'Ajustes de operaciones de exportación',
    12: 'Ajustes afectos al IVAP',
    13: 'Ajustes de montos o fechas de pago',
};

const getMotivoText = (code: string): string => {
    const num = Number.parseInt(code, 10);
    return MOTIVO_LABELS[num] ?? `Motivo ${code}`;
};

const formatCurrency = (amount: number, moneda?: string | null): string => {
    const code = (moneda ?? 'PEN').trim().toUpperCase();
    if (!code || code === 'PEN') return formatPrice(amount);
    try {
        return new Intl.NumberFormat('es-PE', {
            style: 'currency',
            currency: code,
        }).format(amount);
    } catch {
        return formatPrice(amount);
    }
};

const formatFechaCorta = (iso: string): string => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    });
};

const ModalNuevaNotaCredito = ({
    isOpen,
    onClose,
    comprobantes,
    defaultSeries,
    igvPorcentaje,
}: ModalNuevaNotaCreditoProps) => {
    const router = useRouter();
    const [searchComp, setSearchComp] = useState('');
    const [tipoFiltro, setTipoFiltro] = useState<FiltroTipoComprobante>('todos');
    const [serverError, setServerError] = useState<string | null>(null);

    const {
        register,
        control,
        handleSubmit,
        watch,
        setValue,
        reset,
        formState: { errors },
    } = useForm<CrearNotaCreditoFormValues>({
        resolver: zodResolver(crearNotaCreditoSchema),
        defaultValues: {
            comprobanteAfectadoId: 0,
            tipDocAfectado: SUNAT_DOC_FACTURA,
            montoMaximoComprobante: 1,
            serie: defaultSeries.factura,
            codMotivo: MOTIVOS_NOTA_CREDITO[0],
            desMotivo: getMotivoText(MOTIVOS_NOTA_CREDITO[0]),
            items: [
                {
                    descripcion: '',
                    unidad: 'ZZ',
                    cantidad: 1,
                    precioUnitario: 0,
                },
            ],
        },
    });

    const { fields, append, remove, replace } = useFieldArray({
        control,
        name: 'items',
    });

    const selectedComprobanteId = watch('comprobanteAfectadoId');
    const watchedCodMotivo = watch('codMotivo');
    const watchedDesMotivo = watch('desMotivo');
    const watchedItems = watch('items');

    const selectedComprobante = useMemo(
        () => comprobantes.find((c) => c.id === selectedComprobanteId) ?? null,
        [comprobantes, selectedComprobanteId]
    );

    const { execute, status } = useAction(emitirNotaCreditoAction, {
        onSuccess: ({ data }) => {
            if (!data) return;
            if (data.ok) {
                addToast({
                    title: data.warning
                        ? 'Nota de crédito registrada con aviso'
                        : 'Nota de crédito emitida',
                    description: data.msg,
                    color: data.warning ? 'warning' : 'success',
                });
                reset();
                setSearchComp('');
                setTipoFiltro('todos');
                setServerError(null);
                onClose();
                router.refresh();
            } else {
                setServerError(data.msg);
                addToast({
                    title: 'No se pudo emitir la nota de crédito',
                    description: data.msg,
                    color: 'danger',
                });
            }
        },
        onError: () => {
            const msg = 'No se pudo completar la solicitud. Intenta nuevamente.';
            setServerError(msg);
            addToast({
                title: 'Error inesperado',
                description: msg,
                color: 'danger',
            });
        },
    });

    const isSubmitting = status === 'executing';

    useEffect(() => {
        if (!isOpen) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && !isSubmitting) {
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, isSubmitting, onClose]);

    const filteredComprobantes = useMemo(() => {
        const q = searchComp.trim().toLowerCase();
        return comprobantes.filter((comp) => {
            const tipNum = Number.parseInt(comp.tipDoc, 10);
            if (tipoFiltro === 'factura' && tipNum !== 1) return false;
            if (tipoFiltro === 'boleta' && tipNum !== 3) return false;
            if (!q) return true;

            const serieNum = `${comp.serie}-${comp.numero}`.toLowerCase();
            return (
                serieNum.includes(q) ||
                comp.numero.toLowerCase().includes(q) ||
                comp.clienteNombre.toLowerCase().includes(q) ||
                comp.clienteNumeroDocumento.toLowerCase().includes(q)
            );
        });
    }, [comprobantes, searchComp, tipoFiltro]);

    const handleSelectComprobante = (comp: ComprobanteAfectableItem) => {
        const isFactura = Number.parseInt(comp.tipDoc, 10) === 1;
        setServerError(null);
        setValue('comprobanteAfectadoId', comp.id, { shouldValidate: true });
        setValue('tipDocAfectado', comp.tipDoc, { shouldValidate: true });
        setValue('montoMaximoComprobante', comp.monto, { shouldValidate: false });
        setValue('serie', isFactura ? defaultSeries.factura : defaultSeries.boleta, {
            shouldValidate: true,
        });

        const labelDoc = isFactura ? 'Factura' : 'Boleta';
        replace([
            {
                descripcion: `${getMotivoText(watchedCodMotivo)} de ${labelDoc} ${comp.serie}-${comp.numero}`,
                unidad: 'ZZ',
                cantidad: 1,
                precioUnitario: Number(comp.monto.toFixed(2)),
            },
        ]);
    };

    const handleClearComprobante = () => {
        setServerError(null);
        setValue('comprobanteAfectadoId', 0, { shouldValidate: false });
        setValue('montoMaximoComprobante', 1, { shouldValidate: false });
        replace([
            {
                descripcion: '',
                unidad: 'ZZ',
                cantidad: 1,
                precioUnitario: 0,
            },
        ]);
    };

    const handleMotivoChange = (nextMotivo: CodMotivoNotaCredito) => {
        const prevDefaultLabel = getMotivoText(watchedCodMotivo);
        const nextDefaultLabel = getMotivoText(nextMotivo);
        setValue('codMotivo', nextMotivo, { shouldValidate: true });

        if (
            !watchedDesMotivo.trim() ||
            watchedDesMotivo.trim() === prevDefaultLabel
        ) {
            setValue('desMotivo', nextDefaultLabel, { shouldValidate: true });
        }
    };

    const totals = useMemo(() => {
        const total =
            Math.round(
                (watchedItems ?? []).reduce((acc, item) => {
                    const qty = Number.isFinite(item?.cantidad) ? Number(item.cantidad) : 0;
                    const price = Number.isFinite(item?.precioUnitario)
                        ? Number(item.precioUnitario)
                        : 0;
                    return acc + Math.max(0, qty) * Math.max(0, price);
                }, 0) * 100
            ) / 100;

        const isExport =
            Number.parseInt(watchedCodMotivo, 10) === 11 ||
            selectedComprobante?.tipoOperacion === '0202';
        const tasaIgv = isExport ? 0 : igvPorcentaje;

        if (tasaIgv <= 0) {
            return { subtotal: total, igv: 0, total, tasaIgv: 0 };
        }

        const subtotal = Math.round((total / (1 + tasaIgv / 100)) * 100) / 100;
        const igv = Math.round((total - subtotal) * 100) / 100;
        return { subtotal, igv, total, tasaIgv };
    }, [watchedItems, watchedCodMotivo, selectedComprobante, igvPorcentaje]);

    const onSubmit = (values: CrearNotaCreditoFormValues) => {
        setServerError(null);
        execute({
            ...values,
            serie: values.serie.trim().toUpperCase(),
        });
    };

    if (!isOpen) return null;

    const monedaActual = selectedComprobante?.moneda ?? 'PEN';
    const itemsBloqueados = !selectedComprobante;
    const disableItems = isSubmitting || itemsBloqueados;
    const excedeMonto =
        selectedComprobante !== null &&
        totals.total > selectedComprobante.monto + 0.01;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="nueva-nota-credito-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-4"
            onClick={() => {
                if (!isSubmitting) onClose();
            }}
        >
            <div
                data-ui="modal-nueva-nota-credito"
                className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-lg border border-zinc-300 bg-white overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-zinc-200">
                    <div className="space-y-0.5">
                        <h2
                            id="nueva-nota-credito-title"
                            className="text-lg font-semibold tracking-tight text-zinc-950"
                        >
                            Nueva nota de crédito
                        </h2>
                        <p className="text-xs text-zinc-600">
                            Selecciona una boleta o factura emitida, indica el motivo Catálogo 09 y valida los importes antes de enviar a SUNAT.
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={onClose}
                        aria-label="Cerrar formulario"
                        className="inline-flex size-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-50 cursor-pointer shrink-0"
                    >
                        <XMarkIcon className="size-4" aria-hidden="true" />
                    </button>
                </div>

                {/* Form */}
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                    className="flex-1 flex flex-col min-h-0"
                >
                    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                        {serverError && (
                            <div
                                role="alert"
                                className="rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 flex items-start gap-2.5 text-xs text-rose-900"
                            >
                                <ExclamationTriangleIcon
                                    className="size-4 text-rose-700 shrink-0 mt-0.5"
                                    aria-hidden="true"
                                />
                                <span>{serverError}</span>
                            </div>
                        )}

                        {/* Step 1: Select Boleta or Factura */}
                        <fieldset className="space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                                <legend className="text-xs font-semibold text-zinc-900">
                                    Comprobante afectado (Boleta o Factura)
                                </legend>
                                {selectedComprobante && (
                                    <button
                                        type="button"
                                        onClick={handleClearComprobante}
                                        disabled={isSubmitting}
                                        className="text-xs font-medium text-zinc-600 hover:text-zinc-950 underline underline-offset-2 cursor-pointer"
                                    >
                                        Cambiar comprobante
                                    </button>
                                )}
                            </div>

                            {selectedComprobante ? (
                                <div className="rounded-md border border-zinc-300 bg-zinc-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="space-y-0.5 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <CheckCircleIcon
                                                className="size-4 text-emerald-700 shrink-0"
                                                aria-hidden="true"
                                            />
                                            <span className="text-sm font-semibold text-zinc-950 tabular-nums">
                                                {selectedComprobante.serie}-{selectedComprobante.numero}
                                            </span>
                                            <span className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-xs font-medium text-zinc-700">
                                                {selectedComprobante.tipoNombre}
                                            </span>
                                        </div>
                                        <p className="text-xs text-zinc-700 truncate">
                                            {selectedComprobante.clienteNombre} ·{' '}
                                            <span className="tabular-nums">
                                                {selectedComprobante.clienteNumeroDocumento}
                                            </span>
                                        </p>
                                    </div>
                                    <div className="text-left sm:text-right shrink-0">
                                        <p className="text-xs text-zinc-500">Importe original</p>
                                        <p className="text-sm font-semibold text-zinc-950 tabular-nums">
                                            {formatCurrency(
                                                selectedComprobante.monto,
                                                selectedComprobante.moneda
                                            )}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-md border border-zinc-200 bg-white overflow-hidden">
                                    <div className="p-2.5 border-b border-zinc-200 bg-zinc-50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <div className="flex items-center gap-1.5">
                                            {(
                                                [
                                                    { key: 'todos', label: 'Todos' },
                                                    { key: 'factura', label: 'Facturas' },
                                                    { key: 'boleta', label: 'Boletas' },
                                                ] as Array<{
                                                    key: FiltroTipoComprobante;
                                                    label: string;
                                                }>
                                            ).map((tab) => (
                                                <button
                                                    key={tab.key}
                                                    type="button"
                                                    onClick={() => setTipoFiltro(tab.key)}
                                                    className={cn(
                                                        'h-7 rounded border px-2.5 text-xs font-medium transition-colors cursor-pointer',
                                                        tipoFiltro === tab.key
                                                            ? 'border-zinc-900 bg-zinc-900 text-white'
                                                            : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100'
                                                    )}
                                                >
                                                    {tab.label}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="relative w-full sm:w-64">
                                            <MagnifyingGlassIcon
                                                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-zinc-500"
                                                aria-hidden="true"
                                            />
                                            <input
                                                type="search"
                                                value={searchComp}
                                                onChange={(e) => setSearchComp(e.target.value)}
                                                placeholder="Buscar serie, cliente o RUC/DNI..."
                                                aria-label="Buscar boleta o factura"
                                                className="h-7 w-full rounded border border-zinc-300 bg-white pl-8 pr-2.5 text-xs text-zinc-950 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none"
                                            />
                                        </div>
                                    </div>

                                    {comprobantes.length === 0 ? (
                                        <div className="py-8 px-4 text-center space-y-1">
                                            <DocumentTextIcon
                                                className="size-5 text-zinc-400 mx-auto"
                                                aria-hidden="true"
                                            />
                                            <p className="text-xs font-medium text-zinc-800">
                                                No hay boletas ni facturas vigentes disponibles
                                            </p>
                                            <p className="text-xs text-zinc-500">
                                                Primero debes emitir una boleta o factura electrónica activa.
                                            </p>
                                        </div>
                                    ) : filteredComprobantes.length === 0 ? (
                                        <div className="py-6 px-4 text-center text-xs text-zinc-500">
                                            No se encontraron comprobantes con ese criterio.
                                        </div>
                                    ) : (
                                        <ul className="max-h-48 overflow-y-auto divide-y divide-zinc-100">
                                            {filteredComprobantes.slice(0, 40).map((comp) => (
                                                <li key={comp.id}>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSelectComprobante(comp)}
                                                        className="w-full px-3.5 py-2.5 text-left hover:bg-zinc-50 transition-colors flex items-center justify-between gap-3 cursor-pointer"
                                                    >
                                                        <div className="min-w-0 space-y-0.5">
                                                            <div className="flex items-center gap-2">
                                                                <span className="text-xs font-semibold text-zinc-950 tabular-nums">
                                                                    {comp.serie}-{comp.numero}
                                                                </span>
                                                                <span className="text-xs text-zinc-500">
                                                                    {comp.tipoNombre} ·{' '}
                                                                    <span className="tabular-nums">
                                                                        {formatFechaCorta(comp.createdAt)}
                                                                    </span>
                                                                </span>
                                                            </div>
                                                            <p className="text-xs text-zinc-600 truncate">
                                                                {comp.clienteNombre} ·{' '}
                                                                <span className="tabular-nums">
                                                                    {comp.clienteNumeroDocumento}
                                                                </span>
                                                            </p>
                                                        </div>
                                                        <div className="text-right shrink-0">
                                                            <p className="text-xs font-semibold text-zinc-950 tabular-nums">
                                                                {formatCurrency(comp.monto, comp.moneda)}
                                                            </p>
                                                            {comp.estadoSunat && (
                                                                <p className="text-xs text-zinc-500">
                                                                    {comp.estadoSunat}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            )}

                            {errors.comprobanteAfectadoId && (
                                <p role="alert" className="text-xs text-rose-700">
                                    {errors.comprobanteAfectadoId.message}
                                </p>
                            )}
                        </fieldset>

                        {/* Step 2: Serie + Motivo Catálogo 09 */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <div className="sm:col-span-3 space-y-1">
                                <label
                                    htmlFor="nc-serie"
                                    className="block text-xs font-medium text-zinc-700"
                                >
                                    Serie
                                </label>
                                <input
                                    id="nc-serie"
                                    type="text"
                                    maxLength={4}
                                    disabled={isSubmitting}
                                    {...register('serie', {
                                        onChange: (e) => {
                                            e.target.value = e.target.value.toUpperCase();
                                        },
                                    })}
                                    aria-invalid={Boolean(errors.serie)}
                                    placeholder="FC01"
                                    className={cn(
                                        'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 tabular-nums focus:outline-none focus:ring-1 transition-colors',
                                        errors.serie
                                            ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                            : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                    )}
                                />
                                {errors.serie && (
                                    <p role="alert" className="text-xs text-rose-700">
                                        {errors.serie.message}
                                    </p>
                                )}
                            </div>

                            <div className="sm:col-span-9 space-y-1">
                                <label
                                    htmlFor="nc-motivo"
                                    className="block text-xs font-medium text-zinc-700"
                                >
                                    Motivo SUNAT (Catálogo 09)
                                </label>
                                <select
                                    id="nc-motivo"
                                    disabled={isSubmitting}
                                    value={watchedCodMotivo}
                                    onChange={(e) =>
                                        handleMotivoChange(e.target.value as CodMotivoNotaCredito)
                                    }
                                    aria-invalid={Boolean(errors.codMotivo)}
                                    className={cn(
                                        'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 focus:outline-none focus:ring-1 transition-colors',
                                        errors.codMotivo
                                            ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                            : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                    )}
                                >
                                    {MOTIVOS_NOTA_CREDITO.map((code) => (
                                        <option key={code} value={code}>
                                            {code} · {getMotivoText(code)}
                                        </option>
                                    ))}
                                </select>
                                {errors.codMotivo && (
                                    <p role="alert" className="text-xs text-rose-700">
                                        {errors.codMotivo.message}
                                    </p>
                                )}
                            </div>

                            <div className="sm:col-span-12 space-y-1">
                                <div className="flex items-center justify-between gap-2">
                                    <label
                                        htmlFor="nc-des-motivo"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Sustento o descripción del motivo
                                    </label>
                                    <span className="text-xs text-zinc-500 tabular-nums">
                                        {(watchedDesMotivo ?? '').length}/250
                                    </span>
                                </div>
                                <input
                                    id="nc-des-motivo"
                                    type="text"
                                    maxLength={250}
                                    disabled={isSubmitting}
                                    {...register('desMotivo')}
                                    aria-invalid={Boolean(errors.desMotivo)}
                                    placeholder="Ej. Anulación por error en facturación o descuento acordado"
                                    className={cn(
                                        'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none focus:ring-1 transition-colors',
                                        errors.desMotivo
                                            ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                            : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                    )}
                                />
                                {errors.desMotivo && (
                                    <p role="alert" className="text-xs text-rose-700">
                                        {errors.desMotivo.message}
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Step 3: Line Items (useFieldArray) */}
                        <fieldset
                            disabled={disableItems}
                            aria-disabled={itemsBloqueados}
                            className="space-y-2.5"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                    {itemsBloqueados && (
                                        <LockClosedIcon
                                            className="size-3.5 text-zinc-500 shrink-0"
                                            aria-hidden="true"
                                        />
                                    )}
                                    <legend className="text-xs font-semibold text-zinc-900">
                                        Ítems a acreditar
                                    </legend>
                                </div>
                                <button
                                    type="button"
                                    disabled={disableItems}
                                    onClick={() =>
                                        append({
                                            descripcion: '',
                                            unidad: 'ZZ',
                                            cantidad: 1,
                                            precioUnitario: 0,
                                        })
                                    }
                                    className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    <PlusIcon className="size-3.5" aria-hidden="true" />
                                    <span>Agregar ítem</span>
                                </button>
                            </div>

                            {itemsBloqueados && (
                                <p className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
                                    Selecciona primero una boleta o factura afectada para habilitar la edición de ítems a acreditar.
                                </p>
                            )}

                            <div
                                className={cn(
                                    'space-y-2.5 transition-opacity',
                                    itemsBloqueados && 'opacity-55'
                                )}
                            >
                                {fields.map((field, index) => {
                                    const itemErrors = errors.items?.[index];
                                    const currentItem = watchedItems?.[index];
                                    const lineTotal =
                                        (Number.isFinite(currentItem?.cantidad)
                                            ? Number(currentItem.cantidad)
                                            : 0) *
                                        (Number.isFinite(currentItem?.precioUnitario)
                                            ? Number(currentItem.precioUnitario)
                                            : 0);

                                    return (
                                        <div
                                            key={field.id}
                                            className="rounded-md border border-zinc-200 bg-zinc-50/70 p-3 space-y-2.5"
                                        >
                                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                                                <div className="sm:col-span-6 space-y-1">
                                                    <label
                                                        htmlFor={`nc-item-desc-${index}`}
                                                        className="block text-xs font-medium text-zinc-600"
                                                    >
                                                        Descripción
                                                    </label>
                                                    <input
                                                        id={`nc-item-desc-${index}`}
                                                        type="text"
                                                        maxLength={250}
                                                        disabled={disableItems}
                                                        {...register(`items.${index}.descripcion`)}
                                                        aria-invalid={Boolean(itemErrors?.descripcion)}
                                                        placeholder="Concepto del servicio o producto"
                                                        className={cn(
                                                            'h-8 w-full rounded border bg-white px-2.5 text-xs text-zinc-950 focus:outline-none focus:ring-1 disabled:bg-zinc-100 disabled:text-zinc-500 disabled:cursor-not-allowed',
                                                            itemErrors?.descripcion
                                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                                        )}
                                                    />
                                                    {itemErrors?.descripcion && (
                                                        <p role="alert" className="text-xs text-rose-700">
                                                            {itemErrors.descripcion.message}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="sm:col-span-2 space-y-1">
                                                    <label
                                                        htmlFor={`nc-item-unidad-${index}`}
                                                        className="block text-xs font-medium text-zinc-600"
                                                    >
                                                        Unidad
                                                    </label>
                                                    <select
                                                        id={`nc-item-unidad-${index}`}
                                                        disabled={disableItems}
                                                        {...register(`items.${index}.unidad`)}
                                                        className="h-8 w-full rounded border border-zinc-300 bg-white px-2 text-xs text-zinc-950 focus:border-zinc-900 focus:outline-none disabled:bg-zinc-100 disabled:text-zinc-500 disabled:cursor-not-allowed"
                                                    >
                                                        <option value="ZZ">ZZ · Serv.</option>
                                                        <option value="NIU">NIU · Bien</option>
                                                    </select>
                                                </div>

                                                <div className="sm:col-span-2 space-y-1">
                                                    <label
                                                        htmlFor={`nc-item-cant-${index}`}
                                                        className="block text-xs font-medium text-zinc-600"
                                                    >
                                                        Cant.
                                                    </label>
                                                    <input
                                                        id={`nc-item-cant-${index}`}
                                                        type="number"
                                                        step="any"
                                                        min="0.01"
                                                        disabled={disableItems}
                                                        {...register(`items.${index}.cantidad`, {
                                                            valueAsNumber: true,
                                                        })}
                                                        aria-invalid={Boolean(itemErrors?.cantidad)}
                                                        className={cn(
                                                            'h-8 w-full rounded border bg-white px-2.5 text-right text-xs text-zinc-950 tabular-nums focus:outline-none focus:ring-1 disabled:bg-zinc-100 disabled:text-zinc-500 disabled:cursor-not-allowed',
                                                            itemErrors?.cantidad
                                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                                        )}
                                                    />
                                                    {itemErrors?.cantidad && (
                                                        <p role="alert" className="text-xs text-rose-700">
                                                            {itemErrors.cantidad.message}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="sm:col-span-2 space-y-1">
                                                    <label
                                                        htmlFor={`nc-item-precio-${index}`}
                                                        className="block text-xs font-medium text-zinc-600"
                                                    >
                                                        P. unit.
                                                    </label>
                                                    <input
                                                        id={`nc-item-precio-${index}`}
                                                        type="number"
                                                        step="0.01"
                                                        min="0.01"
                                                        disabled={disableItems}
                                                        {...register(`items.${index}.precioUnitario`, {
                                                            valueAsNumber: true,
                                                        })}
                                                        aria-invalid={Boolean(
                                                            itemErrors?.precioUnitario
                                                        )}
                                                        className={cn(
                                                            'h-8 w-full rounded border bg-white px-2.5 text-right text-xs text-zinc-950 tabular-nums focus:outline-none focus:ring-1 disabled:bg-zinc-100 disabled:text-zinc-500 disabled:cursor-not-allowed',
                                                            itemErrors?.precioUnitario
                                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                                        )}
                                                    />
                                                    {itemErrors?.precioUnitario && (
                                                        <p role="alert" className="text-xs text-rose-700">
                                                            {itemErrors.precioUnitario.message}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center justify-between pt-1 border-t border-zinc-200/80 text-xs">
                                                <span className="text-zinc-600 tabular-nums">
                                                    Importe línea:{' '}
                                                    <strong className="font-medium text-zinc-900">
                                                        {formatCurrency(lineTotal, monedaActual)}
                                                    </strong>
                                                </span>

                                                {fields.length > 1 && (
                                                    <button
                                                        type="button"
                                                        disabled={disableItems}
                                                        onClick={() => remove(index)}
                                                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:text-rose-900 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                                                    >
                                                        <TrashIcon className="size-3.5" aria-hidden="true" />
                                                        <span>Quitar</span>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {errors.items?.root?.message && (
                                <p role="alert" className="text-xs text-rose-700">
                                    {errors.items.root.message}
                                </p>
                            )}
                            {typeof errors.items?.message === 'string' && (
                                <p role="alert" className="text-xs text-rose-700">
                                    {errors.items.message}
                                </p>
                            )}
                        </fieldset>

                        {/* Totals Preview */}
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-3 border-t border-zinc-200">
                            <div className="text-xs text-zinc-600 space-y-0.5">
                                {excedeMonto && selectedComprobante && (
                                    <p className="font-medium text-rose-700 tabular-nums">
                                        El total supera el importe del comprobante original (
                                        {formatCurrency(
                                            selectedComprobante.monto,
                                            selectedComprobante.moneda
                                        )}
                                        ).
                                    </p>
                                )}
                                <p className="tabular-nums">
                                    IGV aplicado: {totals.tasaIgv}% · Moneda: {monedaActual}
                                </p>
                            </div>

                            <dl className="w-full sm:w-64 space-y-1 text-xs">
                                <div className="flex items-center justify-between text-zinc-600">
                                    <dt>Subtotal</dt>
                                    <dd className="tabular-nums">
                                        {formatCurrency(totals.subtotal, monedaActual)}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between text-zinc-600">
                                    <dt>IGV ({totals.tasaIgv}%)</dt>
                                    <dd className="tabular-nums">
                                        {formatCurrency(totals.igv, monedaActual)}
                                    </dd>
                                </div>
                                <div className="flex items-center justify-between pt-1.5 border-t border-zinc-200 text-sm font-semibold text-zinc-950">
                                    <dt>Total a acreditar</dt>
                                    <dd className="tabular-nums">
                                        {formatCurrency(totals.total, monedaActual)}
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-3.5 border-t border-zinc-200 bg-zinc-50">
                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={onClose}
                            className="inline-flex h-9 items-center rounded-md border border-zinc-300 bg-white px-3.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || comprobantes.length === 0}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-900 px-4 text-xs font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span>
                                {isSubmitting
                                    ? 'Emitiendo ante SUNAT...'
                                    : 'Emitir nota de crédito'}
                            </span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ModalNuevaNotaCredito;

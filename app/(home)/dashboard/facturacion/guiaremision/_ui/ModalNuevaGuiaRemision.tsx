'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAction } from 'next-safe-action/hooks';
import { addToast, cn } from '@heroui/react';
import {
    ExclamationTriangleIcon,
    PlusIcon,
    TrashIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import {
    crearGuiaRemisionSchema,
    MODALIDAD_PRIVADO,
    MODALIDAD_PUBLICO,
    MOTIVOS_TRASLADO_GUIA,
    UNIDADES_PESO_GUIA,
    type CrearGuiaRemisionFormValues,
    type TipoDocIdentidadSunat,
} from '@/types/guia-remision-schema';
import { emitirGuiaRemisionAction } from '@/server/actions/comprobantes/emitir-guia-remision-action';

export interface ComprobanteVinculableGuia {
    id: number;
    serie: string;
    numero: string;
    tipoNombre: string;
    clienteNombre: string;
    clienteNumeroDocumento: string;
    clienteTipoDocSunat: TipoDocIdentidadSunat;
}

export interface DefaultPartidaEmpresa {
    ubigueo: string;
    direccion: string;
}

interface ModalNuevaGuiaRemisionProps {
    isOpen: boolean;
    onClose: () => void;
    defaultSerie: string;
    defaultPartida: DefaultPartidaEmpresa;
    comprobantes: ComprobanteVinculableGuia[];
}

const MOTIVO_TRASLADO_LABELS: Record<number, string> = {
    1: 'Venta',
    2: 'Compra',
    4: 'Traslado entre establecimientos de la misma empresa',
    8: 'Importación',
    9: 'Exportación',
    13: 'Otros',
    14: 'Venta sujeta a confirmación del comprador',
    18: 'Traslado emisor itinerante de comprobantes',
    19: 'Traslado a zona primaria',
};

const UNIDADES_BIEN = [
    { value: 'NIU', label: 'NIU · Unidad' },
    { value: 'KGM', label: 'KGM · Kilogramo' },
    { value: 'BX', label: 'BX · Caja' },
    { value: 'BG', label: 'BG · Bolsa' },
    { value: 'LTR', label: 'LTR · Litro' },
    { value: 'ZZ', label: 'ZZ · Servicio' },
];

const getMotivoTrasladoLabel = (code: string): string => {
    const num = Number.parseInt(code, 10);
    return MOTIVO_TRASLADO_LABELS[num] ?? `Motivo ${code}`;
};

const getTodayLimaYmd = (): string =>
    new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Lima',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
    }).format(new Date());

const ModalNuevaGuiaRemision = ({
    isOpen,
    onClose,
    defaultSerie,
    defaultPartida,
    comprobantes,
}: ModalNuevaGuiaRemisionProps) => {
    const router = useRouter();
    const [serverError, setServerError] = useState<string | null>(null);

    const buildDefaults = (): CrearGuiaRemisionFormValues => ({
        serie: defaultSerie,
        comprobantePagoId: null,
        observacion: '',
        destinatarioTipoDoc: '6',
        destinatarioNumDoc: '',
        destinatarioNombre: '',
        codTraslado: MOTIVOS_TRASLADO_GUIA[0],
        desTraslado: '',
        modTraslado: MODALIDAD_PUBLICO,
        vehiculoM1L: false,
        fecTraslado: getTodayLimaYmd(),
        pesoTotal: 1,
        undPesoTotal: 'KGM',
        numBultos: 1,
        partidaUbigueo: defaultPartida.ubigueo,
        partidaDireccion: defaultPartida.direccion,
        llegadaUbigueo: '',
        llegadaDireccion: '',
        transportistaNumDoc: '',
        transportistaRznSocial: '',
        transportistaNroMtc: '',
        vehiculoPlaca: '',
        vehiculoNroCirculacion: '',
        conductorTipoDoc: '1',
        conductorNroDoc: '',
        conductorNombres: '',
        conductorApellidos: '',
        conductorLicencia: '',
        items: [
            {
                codigo: 'BIEN-1',
                descripcion: '',
                unidad: 'NIU',
                cantidad: 1,
            },
        ],
    });

    const {
        register,
        control,
        handleSubmit,
        watch,
        setValue,
        reset,
        formState: { errors },
    } = useForm<CrearGuiaRemisionFormValues>({
        resolver: zodResolver(crearGuiaRemisionSchema),
        defaultValues: buildDefaults(),
    });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'items',
    });

    const watchedModTraslado = watch('modTraslado');
    const watchedCodTraslado = watch('codTraslado');
    const watchedVehiculoM1L = watch('vehiculoM1L');
    const watchedComprobanteId = watch('comprobantePagoId');

    const { execute, status } = useAction(emitirGuiaRemisionAction, {
        onSuccess: ({ data }) => {
            if (!data) return;
            if (data.ok) {
                addToast({
                    title: data.warning
                        ? 'Guía de remisión registrada con aviso'
                        : 'Guía de remisión emitida',
                    description: data.msg,
                    color: data.warning ? 'warning' : 'success',
                });
                reset(buildDefaults());
                setServerError(null);
                onClose();
                router.refresh();
            } else {
                setServerError(data.msg);
                addToast({
                    title: 'No se pudo emitir la guía de remisión',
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

    const handleSelectComprobante = (rawId: string) => {
        if (!rawId) {
            setValue('comprobantePagoId', null);
            return;
        }
        const parsedId = Number(rawId);
        const found = comprobantes.find((c) => c.id === parsedId);
        if (!found) return;

        setValue('comprobantePagoId', found.id, { shouldValidate: true });
        setValue('destinatarioTipoDoc', found.clienteTipoDocSunat, { shouldValidate: true });
        setValue('destinatarioNumDoc', found.clienteNumeroDocumento, { shouldValidate: true });
        setValue('destinatarioNombre', found.clienteNombre, { shouldValidate: true });
    };

    const onSubmit = (values: CrearGuiaRemisionFormValues) => {
        setServerError(null);
        execute({
            ...values,
            serie: values.serie.trim().toUpperCase(),
            numBultos:
                values.numBultos && Number.isFinite(values.numBultos)
                    ? values.numBultos
                    : null,
        });
    };

    if (!isOpen) return null;

    const esTransportePublico = watchedModTraslado === MODALIDAD_PUBLICO;
    const esMotivoOtros = Number.parseInt(watchedCodTraslado, 10) === 13;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="nueva-guia-remision-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-4"
            onClick={() => {
                if (!isSubmitting) onClose();
            }}
        >
            <div
                data-ui="modal-nueva-guia-remision"
                className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-lg border border-zinc-300 bg-white overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-zinc-200">
                    <div className="space-y-0.5">
                        <h2
                            id="nueva-guia-remision-title"
                            className="text-lg font-semibold tracking-tight text-zinc-950"
                        >
                            Nueva guía de remisión remitente
                        </h2>
                        <p className="text-xs text-zinc-600">
                            Completa destinatario, ruta, transporte y detalle de bienes para emitir la GRE 2022 (tipo 09) ante SUNAT.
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
                    <div className="flex-1 overflow-y-auto px-5 py-4 space-y-6">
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

                        {/* Section 1: Documento y Destinatario */}
                        <fieldset className="space-y-3">
                            <legend className="text-xs font-semibold text-zinc-900">
                                Documento y destinatario
                            </legend>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                <div className="sm:col-span-3 space-y-1">
                                    <label
                                        htmlFor="gre-serie"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Serie GRE
                                    </label>
                                    <input
                                        id="gre-serie"
                                        type="text"
                                        maxLength={4}
                                        disabled={isSubmitting}
                                        {...register('serie', {
                                            onChange: (e) => {
                                                e.target.value = e.target.value.toUpperCase();
                                            },
                                        })}
                                        aria-invalid={Boolean(errors.serie)}
                                        placeholder="TG01"
                                        className={cn(
                                            'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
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
                                        htmlFor="gre-comprobante"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Comprobante relacionado (opcional)
                                    </label>
                                    <select
                                        id="gre-comprobante"
                                        disabled={isSubmitting}
                                        value={watchedComprobanteId ?? ''}
                                        onChange={(e) => handleSelectComprobante(e.target.value)}
                                        className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                                    >
                                        <option value="">Sin comprobante vinculado</option>
                                        {comprobantes.slice(0, 80).map((comp) => (
                                            <option key={comp.id} value={comp.id}>
                                                {comp.serie}-{comp.numero} · {comp.tipoNombre} ·{' '}
                                                {comp.clienteNombre} ({comp.clienteNumeroDocumento})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="sm:col-span-3 space-y-1">
                                    <label
                                        htmlFor="gre-dest-tipo"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Tipo doc.
                                    </label>
                                    <select
                                        id="gre-dest-tipo"
                                        disabled={isSubmitting}
                                        {...register('destinatarioTipoDoc')}
                                        className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                                    >
                                        <option value="6">RUC</option>
                                        <option value="1">DNI</option>
                                        <option value="4">Carnet de extranjería</option>
                                        <option value="7">Pasaporte</option>
                                        <option value="0">Sin documento / Otros</option>
                                    </select>
                                </div>

                                <div className="sm:col-span-3 space-y-1">
                                    <label
                                        htmlFor="gre-dest-num"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        N° documento
                                    </label>
                                    <input
                                        id="gre-dest-num"
                                        type="text"
                                        maxLength={15}
                                        disabled={isSubmitting}
                                        {...register('destinatarioNumDoc')}
                                        aria-invalid={Boolean(errors.destinatarioNumDoc)}
                                        placeholder="20100047218"
                                        className={cn(
                                            'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
                                            errors.destinatarioNumDoc
                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                        )}
                                    />
                                    {errors.destinatarioNumDoc && (
                                        <p role="alert" className="text-xs text-rose-700">
                                            {errors.destinatarioNumDoc.message}
                                        </p>
                                    )}
                                </div>

                                <div className="sm:col-span-6 space-y-1">
                                    <label
                                        htmlFor="gre-dest-nombre"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Destinatario (razón social o nombres)
                                    </label>
                                    <input
                                        id="gre-dest-nombre"
                                        type="text"
                                        maxLength={100}
                                        disabled={isSubmitting}
                                        {...register('destinatarioNombre')}
                                        aria-invalid={Boolean(errors.destinatarioNombre)}
                                        placeholder="EMPRESA DESTINATARIA S.A.C."
                                        className={cn(
                                            'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 focus:outline-none focus:ring-1',
                                            errors.destinatarioNombre
                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                        )}
                                    />
                                    {errors.destinatarioNombre && (
                                        <p role="alert" className="text-xs text-rose-700">
                                            {errors.destinatarioNombre.message}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </fieldset>

                        {/* Section 2: Datos del traslado */}
                        <fieldset className="space-y-3 pt-4 border-t border-zinc-200">
                            <legend className="text-xs font-semibold text-zinc-900">
                                Datos del traslado (Catálogo 20 y 18 SUNAT)
                            </legend>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                <div className="sm:col-span-6 space-y-1">
                                    <label
                                        htmlFor="gre-motivo"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Motivo de traslado
                                    </label>
                                    <select
                                        id="gre-motivo"
                                        disabled={isSubmitting}
                                        {...register('codTraslado')}
                                        className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                                    >
                                        {MOTIVOS_TRASLADO_GUIA.map((code) => (
                                            <option key={code} value={code}>
                                                {code} · {getMotivoTrasladoLabel(code)}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="sm:col-span-3 space-y-1">
                                    <label
                                        htmlFor="gre-modalidad"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Modalidad
                                    </label>
                                    <select
                                        id="gre-modalidad"
                                        disabled={isSubmitting}
                                        {...register('modTraslado')}
                                        className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                                    >
                                        <option value={MODALIDAD_PUBLICO}>Transporte público</option>
                                        <option value={MODALIDAD_PRIVADO}>Transporte privado</option>
                                    </select>
                                </div>

                                <div className="sm:col-span-3 space-y-1">
                                    <label
                                        htmlFor="gre-fec-traslado"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Inicio traslado
                                    </label>
                                    <input
                                        id="gre-fec-traslado"
                                        type="date"
                                        disabled={isSubmitting}
                                        {...register('fecTraslado')}
                                        aria-invalid={Boolean(errors.fecTraslado)}
                                        className={cn(
                                            'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
                                            errors.fecTraslado
                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                        )}
                                    />
                                    {errors.fecTraslado && (
                                        <p role="alert" className="text-xs text-rose-700">
                                            {errors.fecTraslado.message}
                                        </p>
                                    )}
                                </div>

                                {esMotivoOtros && (
                                    <div className="sm:col-span-12 space-y-1">
                                        <label
                                            htmlFor="gre-des-traslado"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Descripción del motivo (obligatorio para Otros)
                                        </label>
                                        <input
                                            id="gre-des-traslado"
                                            type="text"
                                            maxLength={100}
                                            disabled={isSubmitting}
                                            {...register('desTraslado')}
                                            aria-invalid={Boolean(errors.desTraslado)}
                                            placeholder="Describe el motivo del traslado"
                                            className={cn(
                                                'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 focus:outline-none focus:ring-1',
                                                errors.desTraslado
                                                    ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                    : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                            )}
                                        />
                                        {errors.desTraslado && (
                                            <p role="alert" className="text-xs text-rose-700">
                                                {errors.desTraslado.message}
                                            </p>
                                        )}
                                    </div>
                                )}

                                <div className="sm:col-span-3 space-y-1">
                                    <label
                                        htmlFor="gre-peso"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Peso bruto total
                                    </label>
                                    <input
                                        id="gre-peso"
                                        type="number"
                                        step="0.001"
                                        min="0.001"
                                        disabled={isSubmitting}
                                        {...register('pesoTotal', { valueAsNumber: true })}
                                        aria-invalid={Boolean(errors.pesoTotal)}
                                        className={cn(
                                            'h-9 w-full rounded-md border bg-white px-3 text-right text-sm text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
                                            errors.pesoTotal
                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                        )}
                                    />
                                    {errors.pesoTotal && (
                                        <p role="alert" className="text-xs text-rose-700">
                                            {errors.pesoTotal.message}
                                        </p>
                                    )}
                                </div>

                                <div className="sm:col-span-2 space-y-1">
                                    <label
                                        htmlFor="gre-und-peso"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Unidad peso
                                    </label>
                                    <select
                                        id="gre-und-peso"
                                        disabled={isSubmitting}
                                        {...register('undPesoTotal')}
                                        className="h-9 w-full rounded-md border border-zinc-300 bg-white px-2.5 text-sm text-zinc-950 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                                    >
                                        {UNIDADES_PESO_GUIA.map((u) => (
                                            <option key={u} value={u}>
                                                {u}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="sm:col-span-2 space-y-1">
                                    <label
                                        htmlFor="gre-bultos"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        N° bultos
                                    </label>
                                    <input
                                        id="gre-bultos"
                                        type="number"
                                        step="1"
                                        min="1"
                                        disabled={isSubmitting}
                                        {...register('numBultos', {
                                            setValueAs: (v) =>
                                                v === '' || v === null || v === undefined
                                                    ? null
                                                    : Number(v),
                                        })}
                                        aria-invalid={Boolean(errors.numBultos)}
                                        className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-right text-sm text-zinc-950 tabular-nums focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                                    />
                                    {errors.numBultos && (
                                        <p role="alert" className="text-xs text-rose-700">
                                            {errors.numBultos.message}
                                        </p>
                                    )}
                                </div>

                                <div className="sm:col-span-5 space-y-1">
                                    <label
                                        htmlFor="gre-obs"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Observación (opcional)
                                    </label>
                                    <input
                                        id="gre-obs"
                                        type="text"
                                        maxLength={250}
                                        disabled={isSubmitting}
                                        {...register('observacion')}
                                        placeholder="Nota adicional para el traslado"
                                        className="h-9 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-950 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                                    />
                                </div>
                            </div>
                        </fieldset>

                        {/* Section 3: Partida, Llegada y Transporte */}
                        <fieldset className="space-y-3 pt-4 border-t border-zinc-200">
                            <legend className="text-xs font-semibold text-zinc-900">
                                Ruta y datos de transporte
                            </legend>

                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                                <div className="sm:col-span-3 space-y-1">
                                    <label
                                        htmlFor="gre-partida-ubigeo"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Ubigeo partida
                                    </label>
                                    <input
                                        id="gre-partida-ubigeo"
                                        type="text"
                                        maxLength={6}
                                        disabled={isSubmitting}
                                        {...register('partidaUbigueo')}
                                        aria-invalid={Boolean(errors.partidaUbigueo)}
                                        placeholder="150101"
                                        className={cn(
                                            'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
                                            errors.partidaUbigueo
                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                        )}
                                    />
                                    {errors.partidaUbigueo && (
                                        <p role="alert" className="text-xs text-rose-700">
                                            {errors.partidaUbigueo.message}
                                        </p>
                                    )}
                                </div>

                                <div className="sm:col-span-9 space-y-1">
                                    <label
                                        htmlFor="gre-partida-dir"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Dirección de partida
                                    </label>
                                    <input
                                        id="gre-partida-dir"
                                        type="text"
                                        maxLength={250}
                                        disabled={isSubmitting}
                                        {...register('partidaDireccion')}
                                        aria-invalid={Boolean(errors.partidaDireccion)}
                                        placeholder="Dirección del establecimiento de origen"
                                        className={cn(
                                            'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 focus:outline-none focus:ring-1',
                                            errors.partidaDireccion
                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                        )}
                                    />
                                    {errors.partidaDireccion && (
                                        <p role="alert" className="text-xs text-rose-700">
                                            {errors.partidaDireccion.message}
                                        </p>
                                    )}
                                </div>

                                <div className="sm:col-span-3 space-y-1">
                                    <label
                                        htmlFor="gre-llegada-ubigeo"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Ubigeo llegada
                                    </label>
                                    <input
                                        id="gre-llegada-ubigeo"
                                        type="text"
                                        maxLength={6}
                                        disabled={isSubmitting}
                                        {...register('llegadaUbigueo')}
                                        aria-invalid={Boolean(errors.llegadaUbigueo)}
                                        placeholder="150101"
                                        className={cn(
                                            'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
                                            errors.llegadaUbigueo
                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                        )}
                                    />
                                    {errors.llegadaUbigueo && (
                                        <p role="alert" className="text-xs text-rose-700">
                                            {errors.llegadaUbigueo.message}
                                        </p>
                                    )}
                                </div>

                                <div className="sm:col-span-9 space-y-1">
                                    <label
                                        htmlFor="gre-llegada-dir"
                                        className="block text-xs font-medium text-zinc-700"
                                    >
                                        Dirección de llegada
                                    </label>
                                    <input
                                        id="gre-llegada-dir"
                                        type="text"
                                        maxLength={250}
                                        disabled={isSubmitting}
                                        {...register('llegadaDireccion')}
                                        aria-invalid={Boolean(errors.llegadaDireccion)}
                                        placeholder="Dirección exacta de destino"
                                        className={cn(
                                            'h-9 w-full rounded-md border bg-white px-3 text-sm text-zinc-950 focus:outline-none focus:ring-1',
                                            errors.llegadaDireccion
                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                        )}
                                    />
                                    {errors.llegadaDireccion && (
                                        <p role="alert" className="text-xs text-rose-700">
                                            {errors.llegadaDireccion.message}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer pt-1">
                                <input
                                    type="checkbox"
                                    disabled={isSubmitting}
                                    {...register('vehiculoM1L')}
                                    className="size-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                                />
                                <span>
                                    Traslado en vehículo categoría M1 o L (exonera registro obligatorio de transportista, placa y conductor)
                                </span>
                            </label>

                            {!watchedVehiculoM1L && esTransportePublico && (
                                <div className="rounded-md border border-zinc-200 bg-zinc-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-3">
                                    <div className="sm:col-span-3 space-y-1">
                                        <label
                                            htmlFor="gre-trans-ruc"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            RUC transportista
                                        </label>
                                        <input
                                            id="gre-trans-ruc"
                                            type="text"
                                            maxLength={11}
                                            disabled={isSubmitting}
                                            {...register('transportistaNumDoc')}
                                            aria-invalid={Boolean(errors.transportistaNumDoc)}
                                            placeholder="20123456789"
                                            className={cn(
                                                'h-8 w-full rounded border bg-white px-2.5 text-xs text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
                                                errors.transportistaNumDoc
                                                    ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                    : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                            )}
                                        />
                                        {errors.transportistaNumDoc && (
                                            <p role="alert" className="text-xs text-rose-700">
                                                {errors.transportistaNumDoc.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-6 space-y-1">
                                        <label
                                            htmlFor="gre-trans-rzn"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Razón social del transportista
                                        </label>
                                        <input
                                            id="gre-trans-rzn"
                                            type="text"
                                            maxLength={100}
                                            disabled={isSubmitting}
                                            {...register('transportistaRznSocial')}
                                            aria-invalid={Boolean(errors.transportistaRznSocial)}
                                            placeholder="TRANSPORTES RAPIDOS S.A.C."
                                            className={cn(
                                                'h-8 w-full rounded border bg-white px-2.5 text-xs text-zinc-950 focus:outline-none focus:ring-1',
                                                errors.transportistaRznSocial
                                                    ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                    : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                            )}
                                        />
                                        {errors.transportistaRznSocial && (
                                            <p role="alert" className="text-xs text-rose-700">
                                                {errors.transportistaRznSocial.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-3 space-y-1">
                                        <label
                                            htmlFor="gre-trans-mtc"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Registro MTC (opc.)
                                        </label>
                                        <input
                                            id="gre-trans-mtc"
                                            type="text"
                                            maxLength={20}
                                            disabled={isSubmitting}
                                            {...register('transportistaNroMtc')}
                                            placeholder="0001234"
                                            className="h-8 w-full rounded border border-zinc-300 bg-white px-2.5 text-xs text-zinc-950 tabular-nums focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                                        />
                                    </div>
                                </div>
                            )}

                            {!watchedVehiculoM1L && !esTransportePublico && (
                                <div className="rounded-md border border-zinc-200 bg-zinc-50/70 p-3.5 grid grid-cols-1 sm:grid-cols-12 gap-3">
                                    <div className="sm:col-span-3 space-y-1">
                                        <label
                                            htmlFor="gre-placa"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Placa vehículo
                                        </label>
                                        <input
                                            id="gre-placa"
                                            type="text"
                                            maxLength={10}
                                            disabled={isSubmitting}
                                            {...register('vehiculoPlaca', {
                                                onChange: (e) => {
                                                    e.target.value = e.target.value.toUpperCase();
                                                },
                                            })}
                                            aria-invalid={Boolean(errors.vehiculoPlaca)}
                                            placeholder="ABC123"
                                            className={cn(
                                                'h-8 w-full rounded border bg-white px-2.5 text-xs text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
                                                errors.vehiculoPlaca
                                                    ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                    : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                            )}
                                        />
                                        {errors.vehiculoPlaca && (
                                            <p role="alert" className="text-xs text-rose-700">
                                                {errors.vehiculoPlaca.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-3 space-y-1">
                                        <label
                                            htmlFor="gre-circulacion"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            N° circulación (opc.)
                                        </label>
                                        <input
                                            id="gre-circulacion"
                                            type="text"
                                            maxLength={20}
                                            disabled={isSubmitting}
                                            {...register('vehiculoNroCirculacion')}
                                            className="h-8 w-full rounded border border-zinc-300 bg-white px-2.5 text-xs text-zinc-950 tabular-nums focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900"
                                        />
                                    </div>

                                    <div className="sm:col-span-3 space-y-1">
                                        <label
                                            htmlFor="gre-cond-tipo"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Doc. conductor
                                        </label>
                                        <select
                                            id="gre-cond-tipo"
                                            disabled={isSubmitting}
                                            {...register('conductorTipoDoc')}
                                            className="h-8 w-full rounded border border-zinc-300 bg-white px-2 text-xs text-zinc-950 focus:border-zinc-900 focus:outline-none"
                                        >
                                            <option value="1">DNI</option>
                                            <option value="4">Carnet extr.</option>
                                            <option value="7">Pasaporte</option>
                                        </select>
                                    </div>

                                    <div className="sm:col-span-3 space-y-1">
                                        <label
                                            htmlFor="gre-cond-num"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            N° doc. conductor
                                        </label>
                                        <input
                                            id="gre-cond-num"
                                            type="text"
                                            maxLength={15}
                                            disabled={isSubmitting}
                                            {...register('conductorNroDoc')}
                                            aria-invalid={Boolean(errors.conductorNroDoc)}
                                            placeholder="45678912"
                                            className={cn(
                                                'h-8 w-full rounded border bg-white px-2.5 text-xs text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
                                                errors.conductorNroDoc
                                                    ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                    : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                            )}
                                        />
                                        {errors.conductorNroDoc && (
                                            <p role="alert" className="text-xs text-rose-700">
                                                {errors.conductorNroDoc.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-4 space-y-1">
                                        <label
                                            htmlFor="gre-cond-nom"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Nombres del conductor
                                        </label>
                                        <input
                                            id="gre-cond-nom"
                                            type="text"
                                            maxLength={100}
                                            disabled={isSubmitting}
                                            {...register('conductorNombres')}
                                            aria-invalid={Boolean(errors.conductorNombres)}
                                            className={cn(
                                                'h-8 w-full rounded border bg-white px-2.5 text-xs text-zinc-950 focus:outline-none focus:ring-1',
                                                errors.conductorNombres
                                                    ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                    : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                            )}
                                        />
                                        {errors.conductorNombres && (
                                            <p role="alert" className="text-xs text-rose-700">
                                                {errors.conductorNombres.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-4 space-y-1">
                                        <label
                                            htmlFor="gre-cond-ape"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Apellidos del conductor
                                        </label>
                                        <input
                                            id="gre-cond-ape"
                                            type="text"
                                            maxLength={100}
                                            disabled={isSubmitting}
                                            {...register('conductorApellidos')}
                                            aria-invalid={Boolean(errors.conductorApellidos)}
                                            className={cn(
                                                'h-8 w-full rounded border bg-white px-2.5 text-xs text-zinc-950 focus:outline-none focus:ring-1',
                                                errors.conductorApellidos
                                                    ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                    : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                            )}
                                        />
                                        {errors.conductorApellidos && (
                                            <p role="alert" className="text-xs text-rose-700">
                                                {errors.conductorApellidos.message}
                                            </p>
                                        )}
                                    </div>

                                    <div className="sm:col-span-4 space-y-1">
                                        <label
                                            htmlFor="gre-cond-lic"
                                            className="block text-xs font-medium text-zinc-700"
                                        >
                                            Licencia de conducir
                                        </label>
                                        <input
                                            id="gre-cond-lic"
                                            type="text"
                                            maxLength={20}
                                            disabled={isSubmitting}
                                            {...register('conductorLicencia', {
                                                onChange: (e) => {
                                                    e.target.value = e.target.value.toUpperCase();
                                                },
                                            })}
                                            aria-invalid={Boolean(errors.conductorLicencia)}
                                            placeholder="Q45678912"
                                            className={cn(
                                                'h-8 w-full rounded border bg-white px-2.5 text-xs text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
                                                errors.conductorLicencia
                                                    ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                    : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                            )}
                                        />
                                        {errors.conductorLicencia && (
                                            <p role="alert" className="text-xs text-rose-700">
                                                {errors.conductorLicencia.message}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </fieldset>

                        {/* Section 4: Bienes a trasladar */}
                        <fieldset className="space-y-2.5 pt-4 border-t border-zinc-200">
                            <div className="flex items-center justify-between gap-2">
                                <legend className="text-xs font-semibold text-zinc-900">
                                    Bienes a trasladar
                                </legend>
                                <button
                                    type="button"
                                    disabled={isSubmitting}
                                    onClick={() =>
                                        append({
                                            codigo: `BIEN-${fields.length + 1}`,
                                            descripcion: '',
                                            unidad: 'NIU',
                                            cantidad: 1,
                                        })
                                    }
                                    className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 cursor-pointer"
                                >
                                    <PlusIcon className="size-3.5" aria-hidden="true" />
                                    <span>Agregar bien</span>
                                </button>
                            </div>

                            <div className="space-y-2.5">
                                {fields.map((field, index) => {
                                    const itemErrors = errors.items?.[index];
                                    return (
                                        <div
                                            key={field.id}
                                            className="rounded-md border border-zinc-200 bg-zinc-50/70 p-3 space-y-2"
                                        >
                                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
                                                <div className="sm:col-span-2 space-y-1">
                                                    <label
                                                        htmlFor={`gre-item-cod-${index}`}
                                                        className="block text-xs font-medium text-zinc-600"
                                                    >
                                                        Código
                                                    </label>
                                                    <input
                                                        id={`gre-item-cod-${index}`}
                                                        type="text"
                                                        maxLength={30}
                                                        disabled={isSubmitting}
                                                        {...register(`items.${index}.codigo`)}
                                                        aria-invalid={Boolean(itemErrors?.codigo)}
                                                        className={cn(
                                                            'h-8 w-full rounded border bg-white px-2.5 text-xs text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
                                                            itemErrors?.codigo
                                                                ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-600'
                                                                : 'border-zinc-300 focus:border-zinc-900 focus:ring-zinc-900'
                                                        )}
                                                    />
                                                    {itemErrors?.codigo && (
                                                        <p role="alert" className="text-xs text-rose-700">
                                                            {itemErrors.codigo.message}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="sm:col-span-6 space-y-1">
                                                    <label
                                                        htmlFor={`gre-item-desc-${index}`}
                                                        className="block text-xs font-medium text-zinc-600"
                                                    >
                                                        Descripción del bien
                                                    </label>
                                                    <input
                                                        id={`gre-item-desc-${index}`}
                                                        type="text"
                                                        maxLength={250}
                                                        disabled={isSubmitting}
                                                        {...register(`items.${index}.descripcion`)}
                                                        aria-invalid={Boolean(itemErrors?.descripcion)}
                                                        placeholder="Ej. Caja de insumos de lavandería"
                                                        className={cn(
                                                            'h-8 w-full rounded border bg-white px-2.5 text-xs text-zinc-950 focus:outline-none focus:ring-1',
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
                                                        htmlFor={`gre-item-und-${index}`}
                                                        className="block text-xs font-medium text-zinc-600"
                                                    >
                                                        Unidad
                                                    </label>
                                                    <select
                                                        id={`gre-item-und-${index}`}
                                                        disabled={isSubmitting}
                                                        {...register(`items.${index}.unidad`)}
                                                        className="h-8 w-full rounded border border-zinc-300 bg-white px-2 text-xs text-zinc-950 focus:border-zinc-900 focus:outline-none"
                                                    >
                                                        {UNIDADES_BIEN.map((u) => (
                                                            <option key={u.value} value={u.value}>
                                                                {u.label}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="sm:col-span-2 space-y-1">
                                                    <label
                                                        htmlFor={`gre-item-cant-${index}`}
                                                        className="block text-xs font-medium text-zinc-600"
                                                    >
                                                        Cantidad
                                                    </label>
                                                    <input
                                                        id={`gre-item-cant-${index}`}
                                                        type="number"
                                                        step="any"
                                                        min="0.01"
                                                        disabled={isSubmitting}
                                                        {...register(`items.${index}.cantidad`, {
                                                            valueAsNumber: true,
                                                        })}
                                                        aria-invalid={Boolean(itemErrors?.cantidad)}
                                                        className={cn(
                                                            'h-8 w-full rounded border bg-white px-2.5 text-right text-xs text-zinc-950 tabular-nums focus:outline-none focus:ring-1',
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
                                            </div>

                                            {fields.length > 1 && (
                                                <div className="flex justify-end pt-1 border-t border-zinc-200/80">
                                                    <button
                                                        type="button"
                                                        disabled={isSubmitting}
                                                        onClick={() => remove(index)}
                                                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-700 hover:text-rose-900 cursor-pointer"
                                                    >
                                                        <TrashIcon className="size-3.5" aria-hidden="true" />
                                                        <span>Quitar bien</span>
                                                    </button>
                                                </div>
                                            )}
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
                            disabled={isSubmitting}
                            className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-900 px-4 text-xs font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span>
                                {isSubmitting
                                    ? 'Emitiendo ante SUNAT...'
                                    : 'Emitir guía de remisión'}
                            </span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ModalNuevaGuiaRemision;

'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { addToast, cn } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import {
    ArrowDownTrayIcon,
    ArrowLeftIcon,
    ArrowPathIcon,
    ArrowTopRightOnSquareIcon,
    CheckCircleIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ClockIcon,
    DocumentTextIcon,
    ExclamationTriangleIcon,
    EyeIcon,
    MagnifyingGlassIcon,
    PlusIcon,
    XCircleIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import type {
    GuiaRemisionConductor,
    GuiaRemisionDetalleItem,
    GuiaRemisionDireccion,
    GuiaRemisionDocAdicional,
    GuiaRemisionTransportista,
    GuiaRemisionVehiculo,
} from '@/types/guia-remision';
import {
    INDICADOR_VEHICULO_M1L,
    MODALIDAD_PUBLICO,
    type ModalidadTrasladoGuia,
    type UnidadPesoGuia,
} from '@/types/guia-remision-schema';
import { consultarTicketGuiaAction } from '@/server/actions/comprobantes/consultar-ticket-guia-action';
import ModalNuevaGuiaRemision, {
    type ComprobanteVinculableGuia,
    type DefaultPartidaEmpresa,
} from './ModalNuevaGuiaRemision';

export interface GuiaRemisionItem {
    id: number;
    serie: string;
    numero: string;
    fechaEmision: string;
    observacion: string | null;
    destinatarioTipoDoc: string;
    destinatarioNumDoc: string;
    destinatarioNombre: string;
    codTraslado: string;
    desTraslado: string | null;
    modTraslado: ModalidadTrasladoGuia;
    fecTraslado: string;
    pesoTotal: number;
    undPesoTotal: UnidadPesoGuia;
    numBultos: number | null;
    indicadores: string[];
    partida: GuiaRemisionDireccion;
    llegada: GuiaRemisionDireccion;
    transportista: GuiaRemisionTransportista | null;
    vehiculo: GuiaRemisionVehiculo | null;
    choferes: GuiaRemisionConductor[];
    addDocs: GuiaRemisionDocAdicional[];
    detalles: GuiaRemisionDetalleItem[];
    estado: boolean | null;
    ticket: string | null;
    hash: string | null;
    hasXml: boolean;
    sunatCode: string | null;
    estadoSunat: string | null;
    observacionesSunat: string[];
    comprobantePagoId: number | null;
    comprobanteVinculadoLabel: string | null;
    emisorNombre: string;
    createdAt: string;
}

type FiltroGuia =
    | 'todas'
    | 'aceptadas'
    | 'en_proceso'
    | 'observadas'
    | 'excepcion'
    | 'rechazadas'
    | 'anuladas';

const PAGE_SIZE = 15;

const CATALOGO_20_TRASLADO: Record<number, string> = {
    1: 'Venta',
    2: 'Compra',
    4: 'Traslado entre establecimientos',
    8: 'Importación',
    9: 'Exportación',
    13: 'Otros',
    14: 'Venta sujeta a confirmación',
    18: 'Traslado emisor itinerante',
    19: 'Traslado a zona primaria',
};

const getMotivoTrasladoLabel = (codTraslado: string): string => {
    const codeNum = Number.parseInt(codTraslado.trim(), 10);
    return CATALOGO_20_TRASLADO[codeNum] ?? `Motivo ${codTraslado}`;
};

const getNormalizedEstadoSunat = (estadoSunat?: string | null): string =>
    (estadoSunat ?? '').trim().toUpperCase();

const formatFechaHora = (iso: string): string => {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '-';
    return date.toLocaleString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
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

const formatPeso = (peso: number, unidad: string): string => {
    const formatted = new Intl.NumberFormat('es-PE', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 3,
    }).format(peso);
    return `${formatted} ${unidad}`;
};

const renderSunatBadge = (guia: GuiaRemisionItem) => {
    if (guia.estado === false) {
        return (
            <span className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-900">
                <XCircleIcon className="size-3.5 text-rose-700 shrink-0" aria-hidden="true" />
                Anulada
            </span>
        );
    }

    const estado = getNormalizedEstadoSunat(guia.estadoSunat);
    const obsCount = guia.observacionesSunat.length;

    if (estado === 'ACEPTADO') {
        return (
            <div className="inline-flex flex-col items-start gap-0.5">
                <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-900">
                    <CheckCircleIcon className="size-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                    Aceptada
                </span>
                {guia.sunatCode && (
                    <span className="text-xs text-zinc-500 tabular-nums">
                        Cód. {guia.sunatCode}
                    </span>
                )}
            </div>
        );
    }

    if (estado === 'EN_PROCESO') {
        return (
            <div className="inline-flex flex-col items-start gap-0.5">
                <span className="inline-flex items-center gap-1 rounded border border-sky-200 bg-sky-50 px-2 py-0.5 text-xs font-medium text-sky-900">
                    <ClockIcon className="size-3.5 text-sky-700 shrink-0" aria-hidden="true" />
                    En proceso
                </span>
                <span className="text-xs text-zinc-500 tabular-nums">
                    Cód. 98 · Consultar ticket
                </span>
            </div>
        );
    }

    if (estado === 'OBSERVADO') {
        return (
            <div className="inline-flex flex-col items-start gap-0.5">
                <span className="inline-flex items-center gap-1 rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">
                    <ExclamationTriangleIcon className="size-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                    Observada
                </span>
                <span className="text-xs text-zinc-500 tabular-nums">
                    {guia.sunatCode ? `Cód. ${guia.sunatCode}` : 'Con observaciones'}
                    {obsCount > 0 ? ` · ${obsCount} obs.` : ''}
                </span>
            </div>
        );
    }

    if (estado === 'EXCEPCION') {
        return (
            <div className="inline-flex flex-col items-start gap-0.5">
                <span className="inline-flex items-center gap-1 rounded border border-amber-300 bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-900">
                    <ExclamationTriangleIcon className="size-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                    Excepción
                </span>
                <span className="text-xs text-amber-800 tabular-nums">
                    {guia.sunatCode ? `Cód. ${guia.sunatCode} · ` : ''}Requiere revisión
                </span>
            </div>
        );
    }

    if (estado === 'RECHAZADO') {
        return (
            <div className="inline-flex flex-col items-start gap-0.5">
                <span className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-900">
                    <XCircleIcon className="size-3.5 text-rose-700 shrink-0" aria-hidden="true" />
                    Rechazada
                </span>
                {guia.sunatCode && (
                    <span className="text-xs text-rose-700 tabular-nums">
                        Cód. {guia.sunatCode}
                    </span>
                )}
            </div>
        );
    }

    return (
        <span className="inline-flex items-center rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600">
            Sin envío SUNAT
        </span>
    );
};

const getTransporteResumen = (guia: GuiaRemisionItem): { primary: string; secondary: string } => {
    if (guia.indicadores.includes(INDICADOR_VEHICULO_M1L)) {
        return {
            primary: 'Vehículo categoría M1 / L',
            secondary: guia.modTraslado === MODALIDAD_PUBLICO ? 'Modalidad pública' : 'Modalidad privada',
        };
    }

    if (guia.modTraslado === MODALIDAD_PUBLICO) {
        return {
            primary: guia.transportista?.rznSocial || 'Transportista público',
            secondary: guia.transportista?.numDoc
                ? `RUC ${guia.transportista.numDoc}${guia.transportista.nroMtc ? ` · MTC ${guia.transportista.nroMtc}` : ''}`
                : 'Transporte público',
        };
    }

    const driver = guia.choferes[0];
    const driverName = driver ? `${driver.nombres} ${driver.apellidos}`.trim() : 'Sin conductor';
    return {
        primary: guia.vehiculo?.placa ? `Placa ${guia.vehiculo.placa}` : 'Transporte privado',
        secondary: driver ? `${driverName} · Lic. ${driver.licencia}` : driverName,
    };
};

interface TablaGuiasRemisionProps {
    guias: GuiaRemisionItem[];
    comprobantesVinculables: ComprobanteVinculableGuia[];
    defaultSerie: string;
    defaultPartida: DefaultPartidaEmpresa;
}

const TablaGuiasRemision = ({
    guias,
    comprobantesVinculables,
    defaultSerie,
    defaultPartida,
}: TablaGuiasRemisionProps) => {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [filtro, setFiltro] = useState<FiltroGuia>('todas');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedGuia, setSelectedGuia] = useState<GuiaRemisionItem | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [checkingTicketId, setCheckingTicketId] = useState<number | null>(null);

    const { execute: executeConsultarTicket, status: ticketStatus } = useAction(
        consultarTicketGuiaAction,
        {
            onSuccess: ({ data }) => {
                setCheckingTicketId(null);
                if (!data) return;
                addToast({
                    title: data.ok
                        ? data.warning
                            ? 'Ticket aún en proceso'
                            : 'Estado SUNAT actualizado'
                        : 'No se pudo actualizar el estado',
                    description: data.msg,
                    color: data.ok ? (data.warning ? 'warning' : 'success') : 'danger',
                });
                router.refresh();
            },
            onError: () => {
                setCheckingTicketId(null);
                addToast({
                    title: 'Error de conexión',
                    description: 'No se pudo consultar el ticket en SUNAT.',
                    color: 'danger',
                });
            },
        }
    );

    const isCheckingAnyTicket = ticketStatus === 'executing';

    const handleConsultarTicket = (guiaId: number) => {
        if (isCheckingAnyTicket) return;
        setCheckingTicketId(guiaId);
        executeConsultarTicket({ guiaId });
    };

    useEffect(() => {
        if (!selectedGuia) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelectedGuia(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedGuia]);

    const stats = useMemo(() => {
        let publico = 0;
        let privado = 0;
        let aceptadas = 0;
        let enProceso = 0;
        let observadas = 0;
        let excepciones = 0;
        let rechazadas = 0;
        let anuladas = 0;
        let pesoKgmVigente = 0;
        let pesoTneVigente = 0;

        for (const guia of guias) {
            if (guia.modTraslado === MODALIDAD_PUBLICO) publico += 1;
            else privado += 1;

            if (guia.estado === false) {
                anuladas += 1;
                continue;
            }

            if (guia.undPesoTotal === 'TNE') {
                pesoTneVigente += Number(guia.pesoTotal || 0);
            } else {
                pesoKgmVigente += Number(guia.pesoTotal || 0);
            }

            const est = getNormalizedEstadoSunat(guia.estadoSunat);
            if (est === 'ACEPTADO') aceptadas += 1;
            else if (est === 'EN_PROCESO') enProceso += 1;
            else if (est === 'OBSERVADO') observadas += 1;
            else if (est === 'EXCEPCION') excepciones += 1;
            else if (est === 'RECHAZADO') rechazadas += 1;
        }

        return {
            total: guias.length,
            publico,
            privado,
            aceptadas,
            observadas,
            aceptadasConCdr: aceptadas + observadas,
            enProceso,
            excepciones,
            rechazadas,
            pendientesOIncidencias: enProceso + excepciones + rechazadas,
            anuladas,
            pesoKgmVigente,
            pesoTneVigente,
        };
    }, [guias]);

    const filteredGuias = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return guias.filter((guia) => {
            const est = getNormalizedEstadoSunat(guia.estadoSunat);
            const isAnulada = guia.estado === false;

            if (filtro === 'anuladas' && !isAnulada) return false;
            if (filtro === 'aceptadas' && (isAnulada || est !== 'ACEPTADO')) return false;
            if (filtro === 'en_proceso' && (isAnulada || est !== 'EN_PROCESO')) return false;
            if (filtro === 'observadas' && (isAnulada || est !== 'OBSERVADO')) return false;
            if (filtro === 'excepcion' && (isAnulada || est !== 'EXCEPCION')) return false;
            if (filtro === 'rechazadas' && (isAnulada || est !== 'RECHAZADO')) return false;

            if (!q) return true;

            const serieNumero = `${guia.serie}-${guia.numero}`.toLowerCase();
            const motivoLabel = getMotivoTrasladoLabel(guia.codTraslado).toLowerCase();
            const transporte = getTransporteResumen(guia);

            return (
                serieNumero.includes(q) ||
                guia.numero.toLowerCase().includes(q) ||
                guia.destinatarioNombre.toLowerCase().includes(q) ||
                guia.destinatarioNumDoc.toLowerCase().includes(q) ||
                guia.codTraslado.toLowerCase().includes(q) ||
                motivoLabel.includes(q) ||
                (guia.desTraslado ?? '').toLowerCase().includes(q) ||
                guia.partida.direccion.toLowerCase().includes(q) ||
                guia.llegada.direccion.toLowerCase().includes(q) ||
                transporte.primary.toLowerCase().includes(q) ||
                transporte.secondary.toLowerCase().includes(q) ||
                (guia.ticket ?? '').toLowerCase().includes(q) ||
                (guia.sunatCode ?? '').toLowerCase().includes(q) ||
                (guia.comprobanteVinculadoLabel ?? '').toLowerCase().includes(q) ||
                guia.emisorNombre.toLowerCase().includes(q)
            );
        });
    }, [guias, filtro, searchQuery]);

    const totalPages = Math.max(1, Math.ceil(filteredGuias.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);

    const paginatedGuias = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;
        return filteredGuias.slice(start, start + PAGE_SIZE);
    }, [filteredGuias, safePage]);

    const handleChangeFilter = (nextFilter: FiltroGuia) => {
        setFiltro(nextFilter);
        setCurrentPage(1);
    };

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const filterOptions: Array<{ key: FiltroGuia; label: string; count: number }> = [
        { key: 'todas', label: 'Todas', count: stats.total },
        { key: 'aceptadas', label: 'Aceptadas', count: stats.aceptadas },
        { key: 'en_proceso', label: 'En proceso', count: stats.enProceso },
        { key: 'observadas', label: 'Observadas', count: stats.observadas },
        { key: 'excepcion', label: 'Excepción', count: stats.excepciones },
        { key: 'rechazadas', label: 'Rechazadas', count: stats.rechazadas },
        { key: 'anuladas', label: 'Anuladas', count: stats.anuladas },
    ];

    return (
        <div data-ui="guias-remision-table" className="space-y-5">
            {/* Page Header */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-zinc-200">
                <div className="space-y-1">
                    <Link
                        href="/dashboard/facturacion"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors"
                    >
                        <ArrowLeftIcon className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>Facturación electrónica</span>
                    </Link>
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                        Guías de remisión
                    </h1>
                    <p className="text-sm text-zinc-600">
                        Registro de guías de remisión remitente (GRE 2022, tipo 09), rutas de traslado, transporte y estado ante SUNAT.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {stats.enProceso > 0 && (
                        <button
                            type="button"
                            onClick={() => handleChangeFilter('en_proceso')}
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-sky-200 bg-sky-50 px-3.5 text-sm font-medium text-sky-900 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer tabular-nums"
                        >
                            <ClockIcon className="size-4 text-sky-700 shrink-0" aria-hidden="true" />
                            <span>
                                {stats.enProceso}{' '}
                                {stats.enProceso === 1 ? 'ticket en proceso' : 'tickets en proceso'}
                            </span>
                        </button>
                    )}

                    <Link
                        href="/dashboard/facturacion"
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                    >
                        <span>Ver comprobantes</span>
                        <ArrowTopRightOnSquareIcon className="size-4 text-zinc-500 shrink-0" aria-hidden="true" />
                    </Link>

                    <button
                        type="button"
                        onClick={() => setIsCreateModalOpen(true)}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-3.5 text-sm font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                    >
                        <PlusIcon className="size-4 shrink-0" aria-hidden="true" />
                        <span>Nueva guía de remisión</span>
                    </button>
                </div>
            </header>

            {/* Summary Metrics Strip */}
            <section
                aria-label="Resumen de guías de remisión"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200"
            >
                <div className="bg-white px-4 py-3.5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">Total emitidas</span>
                    <p
                        className={cn(
                            'text-2xl font-semibold tracking-tight tabular-nums',
                            stats.total > 0 ? 'text-zinc-950' : 'text-zinc-500'
                        )}
                    >
                        {stats.total}
                    </p>
                    <span className="text-xs text-zinc-600 tabular-nums">
                        {stats.publico} público · {stats.privado} privado
                    </span>
                </div>

                <div className="bg-white px-4 py-3.5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">Aceptadas por SUNAT</span>
                    <p
                        className={cn(
                            'text-2xl font-semibold tracking-tight tabular-nums',
                            stats.aceptadasConCdr > 0 ? 'text-emerald-700' : 'text-zinc-500'
                        )}
                    >
                        {stats.aceptadasConCdr}
                    </p>
                    <span className="text-xs text-zinc-600 tabular-nums">
                        {stats.observadas > 0
                            ? `${stats.observadas} con observaciones CDR`
                            : 'Con constancia CDR válida'}
                    </span>
                </div>

                <div className="bg-white px-4 py-3.5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">En proceso / incidencias</span>
                    <p
                        className={cn(
                            'text-2xl font-semibold tracking-tight tabular-nums',
                            stats.rechazadas > 0
                                ? 'text-rose-700'
                                : stats.excepciones > 0
                                  ? 'text-amber-800'
                                  : stats.enProceso > 0
                                    ? 'text-sky-800'
                                    : 'text-zinc-500'
                        )}
                    >
                        {stats.pendientesOIncidencias}
                    </p>
                    <span className="text-xs text-zinc-600 tabular-nums">
                        {stats.pendientesOIncidencias > 0
                            ? `${stats.enProceso} en proceso · ${stats.excepciones + stats.rechazadas} incidencias`
                            : 'Sin tickets ni incidencias'}
                    </span>
                </div>

                <div className="bg-white px-4 py-3.5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">Peso trasladado vigente</span>
                    <p
                        className={cn(
                            'text-2xl font-semibold tracking-tight tabular-nums',
                            stats.pesoKgmVigente > 0 || stats.pesoTneVigente > 0
                                ? 'text-zinc-950'
                                : 'text-zinc-500'
                        )}
                    >
                        {formatPeso(stats.pesoKgmVigente, 'KGM')}
                    </p>
                    <span className="text-xs text-zinc-600 tabular-nums">
                        {stats.pesoTneVigente > 0
                            ? `+ ${formatPeso(stats.pesoTneVigente, 'TNE')} en toneladas`
                            : 'Peso bruto acumulado en kilogramos'}
                    </span>
                </div>
            </section>

            {/* Filter Toolbar + Table Ledger */}
            <section
                aria-label="Listado de guías de remisión"
                className="rounded-lg border border-zinc-200 bg-white overflow-hidden"
            >
                <div className="p-4 border-b border-zinc-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    {/* Status Filter Tabs */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        {filterOptions.map((opt) => {
                            const isActive = filtro === opt.key;
                            return (
                                <button
                                    key={opt.key}
                                    type="button"
                                    onClick={() => handleChangeFilter(opt.key)}
                                    className={cn(
                                        'inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors cursor-pointer tabular-nums',
                                        isActive
                                            ? 'border-zinc-900 bg-zinc-900 text-white'
                                            : 'border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 hover:border-zinc-300 hover:text-zinc-950'
                                    )}
                                >
                                    <span>{opt.label}</span>
                                    <span
                                        className={cn(
                                            'rounded px-1.5 py-px text-xs',
                                            isActive
                                                ? 'bg-white/15 text-white'
                                                : 'bg-zinc-100 text-zinc-600'
                                        )}
                                    >
                                        {opt.count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Search Input */}
                    <div className="relative w-full lg:w-80 shrink-0">
                        <MagnifyingGlassIcon
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Buscar serie, destinatario, placa, ruta o ticket..."
                            aria-label="Buscar guías de remisión"
                            className="h-9 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-colors"
                        />
                    </div>
                </div>

                {/* Empty States */}
                {guias.length === 0 ? (
                    <div className="py-16 px-6 text-center space-y-2.5">
                        <DocumentTextIcon className="size-6 text-zinc-400 mx-auto" aria-hidden="true" />
                        <p className="text-sm font-medium text-zinc-900">
                            Aún no se han emitido guías de remisión
                        </p>
                        <p className="text-xs text-zinc-600 max-w-md mx-auto leading-relaxed">
                            Emite tu primera guía de remisión remitente (GRE 2022) para registrar traslados de bienes, consultar el ticket ante SUNAT y descargar el XML firmado.
                        </p>
                        <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => setIsCreateModalOpen(true)}
                                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                                <PlusIcon className="size-3.5 shrink-0" aria-hidden="true" />
                                <span>Nueva guía de remisión</span>
                            </button>
                            <Link
                                href="/dashboard/facturacion"
                                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
                            >
                                <span>Ir a comprobantes emitidos</span>
                                <ArrowTopRightOnSquareIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>
                ) : filteredGuias.length === 0 ? (
                    <div className="py-14 px-6 text-center space-y-2">
                        <DocumentTextIcon className="size-6 text-zinc-400 mx-auto" aria-hidden="true" />
                        <p className="text-sm font-medium text-zinc-900">
                            No se encontraron guías de remisión
                        </p>
                        <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                            Ajusta el filtro seleccionado o limpia el término de búsqueda para ver otras guías registradas.
                        </p>
                        <div className="pt-2">
                            <button
                                type="button"
                                onClick={() => {
                                    setFiltro('todas');
                                    setSearchQuery('');
                                    setCurrentPage(1);
                                }}
                                className="inline-flex h-8 items-center rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-50 cursor-pointer"
                            >
                                Restablecer filtros
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-600">
                                        <th scope="col" className="py-3 pl-5 pr-3 font-medium">
                                            Guía de remisión
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Destinatario
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Traslado y ruta
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Transporte
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium text-right">
                                            Carga
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Estado SUNAT
                                        </th>
                                        <th scope="col" className="py-3 pl-3 pr-5 font-medium text-right">
                                            Acciones
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-zinc-100 text-sm">
                                    {paginatedGuias.map((guia) => {
                                        const serieNumero = `${guia.serie}-${guia.numero}`;
                                        const motivoLabel = getMotivoTrasladoLabel(guia.codTraslado);
                                        const transporte = getTransporteResumen(guia);
                                        const canCheckTicket =
                                            guia.estado !== false &&
                                            getNormalizedEstadoSunat(guia.estadoSunat) === 'EN_PROCESO' &&
                                            Boolean(guia.ticket);
                                        const isCheckingThis = checkingTicketId === guia.id;

                                        return (
                                            <tr
                                                key={guia.id}
                                                className="hover:bg-zinc-50/80 transition-colors"
                                            >
                                                <td className="py-3.5 pl-5 pr-3 align-middle whitespace-nowrap">
                                                    <div className="space-y-0.5">
                                                        <p className="font-semibold text-zinc-950 tabular-nums">
                                                            {serieNumero}
                                                        </p>
                                                        <p className="text-xs text-zinc-600 tabular-nums">
                                                            {formatFechaHora(guia.fechaEmision)}
                                                        </p>
                                                        <p className="text-xs text-zinc-500">
                                                            {guia.emisorNombre}
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle max-w-[220px]">
                                                    <p
                                                        className="font-medium text-zinc-900 truncate"
                                                        title={guia.destinatarioNombre}
                                                    >
                                                        {guia.destinatarioNombre}
                                                    </p>
                                                    <p className="text-xs text-zinc-600 tabular-nums">
                                                        {guia.destinatarioNumDoc}
                                                    </p>
                                                    {guia.comprobantePagoId && guia.comprobanteVinculadoLabel && (
                                                        <Link
                                                            href={`/dashboard/comprobante/${guia.comprobantePagoId}`}
                                                            className="inline-flex items-center gap-1 text-xs text-zinc-600 hover:text-zinc-950 underline decoration-zinc-300 underline-offset-2 tabular-nums"
                                                        >
                                                            <span>Ref. {guia.comprobanteVinculadoLabel}</span>
                                                        </Link>
                                                    )}
                                                </td>

                                                <td className="py-3.5 px-3 align-middle max-w-[240px]">
                                                    <p className="text-xs font-medium text-zinc-900 tabular-nums truncate">
                                                        {guia.codTraslado} · {motivoLabel}
                                                    </p>
                                                    <p className="text-xs text-zinc-600 tabular-nums">
                                                        Inicio: {formatFechaCorta(guia.fecTraslado)}
                                                    </p>
                                                    <p
                                                        className="text-xs text-zinc-500 truncate tabular-nums"
                                                        title={`${guia.partida.ubigueo} ${guia.partida.direccion} -> ${guia.llegada.ubigueo} ${guia.llegada.direccion}`}
                                                    >
                                                        {guia.partida.ubigueo} → {guia.llegada.ubigueo}
                                                    </p>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle max-w-[210px]">
                                                    <p
                                                        className="text-xs font-medium text-zinc-900 truncate tabular-nums"
                                                        title={transporte.primary}
                                                    >
                                                        {transporte.primary}
                                                    </p>
                                                    <p
                                                        className="text-xs text-zinc-600 truncate tabular-nums"
                                                        title={transporte.secondary}
                                                    >
                                                        {transporte.secondary}
                                                    </p>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle text-right whitespace-nowrap">
                                                    <p className="font-semibold text-zinc-950 tabular-nums">
                                                        {formatPeso(guia.pesoTotal, guia.undPesoTotal)}
                                                    </p>
                                                    <p className="text-xs text-zinc-500 tabular-nums">
                                                        {guia.detalles.length}{' '}
                                                        {guia.detalles.length === 1 ? 'ítem' : 'ítems'}
                                                        {guia.numBultos ? ` · ${guia.numBultos} bult.` : ''}
                                                    </p>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                                                    {renderSunatBadge(guia)}
                                                </td>

                                                <td className="py-3.5 pl-3 pr-5 align-middle text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center justify-end gap-2">
                                                        {canCheckTicket && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleConsultarTicket(guia.id)}
                                                                disabled={isCheckingAnyTicket}
                                                                className="inline-flex h-8 items-center gap-1 rounded-md bg-zinc-900 px-2.5 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
                                                            >
                                                                <ArrowPathIcon
                                                                    className={cn(
                                                                        'size-3.5 shrink-0',
                                                                        isCheckingThis && 'animate-spin'
                                                                    )}
                                                                    aria-hidden="true"
                                                                />
                                                                <span>
                                                                    {isCheckingThis ? 'Consultando...' : 'Consultar'}
                                                                </span>
                                                            </button>
                                                        )}

                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedGuia(guia)}
                                                            className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                                        >
                                                            <EyeIcon className="size-3.5 text-zinc-600 shrink-0" aria-hidden="true" />
                                                            <span>Detalle</span>
                                                        </button>

                                                        {guia.hasXml ? (
                                                            <a
                                                                href={`/api/guias/${guia.id}/xml`}
                                                                download
                                                                title={`Descargar XML de ${serieNumero}`}
                                                                aria-label={`Descargar XML de ${serieNumero}`}
                                                                className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                                                            >
                                                                <ArrowDownTrayIcon
                                                                    className="size-3.5 text-zinc-600 shrink-0"
                                                                    aria-hidden="true"
                                                                />
                                                                <span>XML</span>
                                                            </a>
                                                        ) : (
                                                            <button
                                                                type="button"
                                                                disabled
                                                                title="XML no disponible para esta guía"
                                                                aria-label={`XML no disponible para ${serieNumero}`}
                                                                className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-xs font-medium text-zinc-400 cursor-not-allowed"
                                                            >
                                                                <ArrowDownTrayIcon
                                                                    className="size-3.5 text-zinc-400 shrink-0"
                                                                    aria-hidden="true"
                                                                />
                                                                <span>XML</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Card List */}
                        <ul className="md:hidden divide-y divide-zinc-200">
                            {paginatedGuias.map((guia) => {
                                const serieNumero = `${guia.serie}-${guia.numero}`;
                                const motivoLabel = getMotivoTrasladoLabel(guia.codTraslado);
                                const transporte = getTransporteResumen(guia);
                                const canCheckTicket =
                                    guia.estado !== false &&
                                    getNormalizedEstadoSunat(guia.estadoSunat) === 'EN_PROCESO' &&
                                    Boolean(guia.ticket);
                                const isCheckingThis = checkingTicketId === guia.id;

                                return (
                                    <li key={guia.id} className="p-4 space-y-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-zinc-950 tabular-nums">
                                                    {serieNumero}
                                                </p>
                                                <p className="text-xs text-zinc-600 tabular-nums">
                                                    {formatFechaHora(guia.fechaEmision)} · {guia.emisorNombre}
                                                </p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <p className="text-sm font-semibold text-zinc-950 tabular-nums">
                                                    {formatPeso(guia.pesoTotal, guia.undPesoTotal)}
                                                </p>
                                                <p className="text-xs text-zinc-500 tabular-nums">
                                                    {guia.detalles.length}{' '}
                                                    {guia.detalles.length === 1 ? 'ítem' : 'ítems'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between gap-3 text-xs">
                                            <div className="min-w-0">
                                                <p className="font-medium text-zinc-900 truncate">
                                                    {guia.destinatarioNombre}
                                                </p>
                                                <p className="text-zinc-600 tabular-nums">
                                                    {guia.destinatarioNumDoc}
                                                </p>
                                            </div>
                                            <div className="shrink-0">{renderSunatBadge(guia)}</div>
                                        </div>

                                        <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 space-y-1 text-xs">
                                            <p className="font-medium text-zinc-900 tabular-nums">
                                                {guia.codTraslado} · {motivoLabel} · Inicio {formatFechaCorta(guia.fecTraslado)}
                                            </p>
                                            <p className="text-zinc-600 tabular-nums">
                                                {transporte.primary} · {transporte.secondary}
                                            </p>
                                            <p className="text-zinc-600 tabular-nums">
                                                Ruta: {guia.partida.ubigueo} → {guia.llegada.ubigueo}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                                            {canCheckTicket && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleConsultarTicket(guia.id)}
                                                    disabled={isCheckingAnyTicket}
                                                    className="inline-flex h-8 items-center gap-1 rounded-md bg-zinc-900 px-2.5 text-xs font-medium text-white hover:bg-zinc-800 cursor-pointer disabled:opacity-50"
                                                >
                                                    <ArrowPathIcon
                                                        className={cn(
                                                            'size-3.5 shrink-0',
                                                            isCheckingThis && 'animate-spin'
                                                        )}
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {isCheckingThis ? 'Consultando...' : 'Consultar ticket'}
                                                    </span>
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => setSelectedGuia(guia)}
                                                className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors cursor-pointer"
                                            >
                                                <EyeIcon className="size-3.5 text-zinc-600 shrink-0" aria-hidden="true" />
                                                <span>Ver detalle</span>
                                            </button>

                                            {guia.hasXml ? (
                                                <a
                                                    href={`/api/guias/${guia.id}/xml`}
                                                    download
                                                    className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
                                                >
                                                    <ArrowDownTrayIcon
                                                        className="size-3.5 text-zinc-600 shrink-0"
                                                        aria-hidden="true"
                                                    />
                                                    <span>Descargar XML</span>
                                                </a>
                                            ) : (
                                                <button
                                                    type="button"
                                                    disabled
                                                    className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 text-xs font-medium text-zinc-400 cursor-not-allowed"
                                                >
                                                    <ArrowDownTrayIcon
                                                        className="size-3.5 text-zinc-400 shrink-0"
                                                        aria-hidden="true"
                                                    />
                                                    <span>XML</span>
                                                </button>
                                            )}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>

                        {/* Pagination Footer */}
                        <div className="px-5 py-3 border-t border-zinc-200 bg-zinc-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-600">
                            <span className="tabular-nums">
                                Mostrando {(safePage - 1) * PAGE_SIZE + 1} a{' '}
                                {Math.min(safePage * PAGE_SIZE, filteredGuias.length)} de{' '}
                                {filteredGuias.length}{' '}
                                {filteredGuias.length === 1 ? 'guía de remisión' : 'guías de remisión'}
                            </span>

                            <div className="inline-flex items-center gap-1.5 self-end sm:self-auto">
                                <button
                                    type="button"
                                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                    disabled={safePage <= 1}
                                    className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    <ChevronLeftIcon className="size-3.5" aria-hidden="true" />
                                    <span>Anterior</span>
                                </button>
                                <span className="px-2 font-medium text-zinc-800 tabular-nums">
                                    Página {safePage} de {totalPages}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                                    }
                                    disabled={safePage >= totalPages}
                                    className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                >
                                    <span>Siguiente</span>
                                    <ChevronRightIcon className="size-3.5" aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                    </>
                )}
            </section>

            {/* Detail Dialog */}
            {selectedGuia && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="guia-remision-detail-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-4"
                    onClick={() => setSelectedGuia(null)}
                >
                    <div
                        data-ui="guia-remision-detail-dialog"
                        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-lg border border-zinc-300 bg-white overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-zinc-200">
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="guia-remision-detail-title"
                                        className="text-lg font-semibold tracking-tight text-zinc-950 tabular-nums"
                                    >
                                        Guía de remisión {selectedGuia.serie}-{selectedGuia.numero}
                                    </h2>
                                    {renderSunatBadge(selectedGuia)}
                                </div>
                                <p className="text-xs text-zinc-600 tabular-nums">
                                    Emitida el {formatFechaHora(selectedGuia.fechaEmision)} por {selectedGuia.emisorNombre}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedGuia(null)}
                                aria-label="Cerrar detalle"
                                className="inline-flex size-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 cursor-pointer shrink-0"
                            >
                                <XMarkIcon className="size-4" aria-hidden="true" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-zinc-200 rounded-md overflow-hidden border border-zinc-200 text-xs">
                                <div className="bg-white p-3 space-y-0.5">
                                    <dt className="text-zinc-500">Destinatario</dt>
                                    <dd className="font-medium text-zinc-950">
                                        {selectedGuia.destinatarioNombre}
                                    </dd>
                                    <dd className="text-zinc-600 tabular-nums">
                                        Doc. ({selectedGuia.destinatarioTipoDoc}): {selectedGuia.destinatarioNumDoc}
                                    </dd>
                                </div>

                                <div className="bg-white p-3 space-y-0.5">
                                    <dt className="text-zinc-500">Traslado (Catálogo 20)</dt>
                                    <dd className="font-medium text-zinc-950 tabular-nums">
                                        {selectedGuia.codTraslado} · {getMotivoTrasladoLabel(selectedGuia.codTraslado)}
                                    </dd>
                                    <dd className="text-zinc-600 tabular-nums">
                                        Inicio: {formatFechaCorta(selectedGuia.fecTraslado)} ·{' '}
                                        {formatPeso(selectedGuia.pesoTotal, selectedGuia.undPesoTotal)}
                                        {selectedGuia.numBultos ? ` · ${selectedGuia.numBultos} bultos` : ''}
                                    </dd>
                                </div>

                                <div className="bg-white p-3 space-y-0.5">
                                    <dt className="text-zinc-500">Punto de partida</dt>
                                    <dd className="font-medium text-zinc-950 tabular-nums">
                                        Ubigeo {selectedGuia.partida.ubigueo}
                                    </dd>
                                    <dd className="text-zinc-700">{selectedGuia.partida.direccion}</dd>
                                </div>

                                <div className="bg-white p-3 space-y-0.5">
                                    <dt className="text-zinc-500">Punto de llegada</dt>
                                    <dd className="font-medium text-zinc-950 tabular-nums">
                                        Ubigeo {selectedGuia.llegada.ubigueo}
                                    </dd>
                                    <dd className="text-zinc-700">{selectedGuia.llegada.direccion}</dd>
                                </div>

                                <div className="bg-white p-3 space-y-0.5 sm:col-span-2">
                                    <dt className="text-zinc-500">Transporte</dt>
                                    <dd className="font-medium text-zinc-950 tabular-nums">
                                        {getTransporteResumen(selectedGuia).primary}
                                    </dd>
                                    <dd className="text-zinc-600 tabular-nums">
                                        {getTransporteResumen(selectedGuia).secondary}
                                    </dd>
                                </div>

                                {selectedGuia.ticket && (
                                    <div className="bg-white p-3 space-y-0.5 sm:col-span-2">
                                        <dt className="text-zinc-500">Ticket SUNAT GRE</dt>
                                        <dd className="text-zinc-800 break-all tabular-nums">
                                            {selectedGuia.ticket}
                                        </dd>
                                    </div>
                                )}

                                {selectedGuia.hash && (
                                    <div className="bg-white p-3 space-y-0.5 sm:col-span-2">
                                        <dt className="text-zinc-500">Resumen digital (Hash)</dt>
                                        <dd className="text-zinc-800 break-all tabular-nums">
                                            {selectedGuia.hash}
                                        </dd>
                                    </div>
                                )}

                                {selectedGuia.observacion && (
                                    <div className="bg-white p-3 space-y-0.5 sm:col-span-2">
                                        <dt className="text-zinc-500">Observación</dt>
                                        <dd className="text-zinc-700">{selectedGuia.observacion}</dd>
                                    </div>
                                )}
                            </dl>

                            {/* Observaciones SUNAT */}
                            {selectedGuia.observacionesSunat.length > 0 && (
                                <div className="rounded-md border border-amber-200 bg-amber-50 p-3.5 space-y-1.5">
                                    <p className="text-xs font-medium text-amber-900">
                                        Observaciones reportadas por SUNAT
                                    </p>
                                    <ul className="list-disc pl-4 space-y-1 text-xs text-amber-900">
                                        {selectedGuia.observacionesSunat.map((obs, idx) => (
                                            <li key={idx}>{obs}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Bienes trasladados */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-medium text-zinc-700">
                                    Detalle de bienes trasladados
                                </h3>
                                {selectedGuia.detalles.length === 0 ? (
                                    <p className="text-xs text-zinc-600 rounded-md border border-zinc-200 bg-zinc-50 p-3">
                                        No hay bienes registrados en esta guía.
                                    </p>
                                ) : (
                                    <div className="rounded-md border border-zinc-200 overflow-x-auto">
                                        <table className="w-full text-left border-collapse text-xs">
                                            <thead>
                                                <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
                                                    <th scope="col" className="py-2.5 pl-3 pr-2 font-medium">
                                                        Código
                                                    </th>
                                                    <th scope="col" className="py-2.5 px-2 font-medium">
                                                        Descripción
                                                    </th>
                                                    <th scope="col" className="py-2.5 px-2 font-medium">
                                                        Unidad
                                                    </th>
                                                    <th scope="col" className="py-2.5 pl-2 pr-3 font-medium text-right">
                                                        Cantidad
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-zinc-100">
                                                {selectedGuia.detalles.map((item, idx) => (
                                                    <tr key={`${item.codigo}-${idx}`}>
                                                        <td className="py-2.5 pl-3 pr-2 font-medium text-zinc-800 tabular-nums whitespace-nowrap">
                                                            {item.codigo}
                                                        </td>
                                                        <td className="py-2.5 px-2 text-zinc-900">
                                                            {item.descripcion}
                                                        </td>
                                                        <td className="py-2.5 px-2 text-zinc-600 whitespace-nowrap">
                                                            {item.unidad}
                                                        </td>
                                                        <td className="py-2.5 pl-2 pr-3 text-right font-medium text-zinc-950 tabular-nums whitespace-nowrap">
                                                            {item.cantidad}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-3.5 border-t border-zinc-200 bg-zinc-50">
                            {selectedGuia.hasXml && (
                                <a
                                    href={`/api/guias/${selectedGuia.id}/xml`}
                                    download
                                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
                                >
                                    <ArrowDownTrayIcon className="size-3.5 text-zinc-600" aria-hidden="true" />
                                    <span>Descargar XML</span>
                                </a>
                            )}
                            {selectedGuia.comprobantePagoId && (
                                <Link
                                    href={`/dashboard/comprobante/${selectedGuia.comprobantePagoId}`}
                                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
                                >
                                    <span>Ver comprobante vinculado</span>
                                    <ArrowTopRightOnSquareIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                </Link>
                            )}
                            <button
                                type="button"
                                onClick={() => setSelectedGuia(null)}
                                className="inline-flex h-8 items-center rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Create Shipping Guide Modal */}
            <ModalNuevaGuiaRemision
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                defaultSerie={defaultSerie}
                defaultPartida={defaultPartida}
                comprobantes={comprobantesVinculables}
            />
        </div>
    );
};

export default TablaGuiasRemision;


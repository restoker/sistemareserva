'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { cn } from '@heroui/react';
import {
    ArrowDownTrayIcon,
    ArrowLeftIcon,
    ArrowTopRightOnSquareIcon,
    CheckCircleIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    DocumentTextIcon,
    ExclamationTriangleIcon,
    EyeIcon,
    MagnifyingGlassIcon,
    PlusIcon,
    XCircleIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import formatPrice from '@/lib/format-price';
import type { NotaElectronicaDetalleItem } from '@/server/schema';
import ModalNuevaNotaCredito, {
    type ComprobanteAfectableItem,
    type DefaultSeriesNotaCredito,
} from './ModalNuevaNotaCredito';

export interface NotaCreditoItem {
    id: number;
    serie: string;
    numero: string;
    tipDocAfectado: string;
    numDocAfectado: string;
    codMotivo: string;
    desMotivo: string;
    moneda: string;
    subtotal: number;
    igv: number;
    monto: number;
    detalles: NotaElectronicaDetalleItem[];
    clienteNombre: string;
    clienteNumeroDocumento: string;
    estado: boolean | null;
    hash: string | null;
    hasXml: boolean;
    sunatCode: string | null;
    estadoSunat: string | null;
    observacionesSunat: string[];
    comprobanteAfectadoId: number;
    comprobanteAfectadoTipo: string | null;
    emisorNombre: string;
    createdAt: string;
}

type FiltroNota =
    | 'todas'
    | 'aceptadas'
    | 'observadas'
    | 'excepcion'
    | 'rechazadas'
    | 'anuladas';

const PAGE_SIZE = 15;

const CATALOGO_09_MOTIVOS: Record<number, string> = {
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

const getMotivoLabel = (codMotivo: string): string => {
    const codeNum = Number.parseInt(codMotivo.trim(), 10);
    return CATALOGO_09_MOTIVOS[codeNum] ?? `Motivo ${codMotivo}`;
};

const getTipoDocAfectadoLabel = (
    tipDocAfectado: string,
    fallbackTipo?: string | null
): string => {
    const codeNum = Number.parseInt(tipDocAfectado.trim(), 10);
    if (codeNum === 1) return 'Factura electrónica';
    if (codeNum === 3) return 'Boleta de venta';
    return fallbackTipo?.trim() || 'Comprobante';
};

const getNormalizedEstadoSunat = (estadoSunat?: string | null): string =>
    (estadoSunat ?? '').trim().toUpperCase();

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

const formatFechaEmision = (iso: string): string => {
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

const renderSunatBadge = (nota: NotaCreditoItem) => {
    if (nota.estado === false) {
        return (
            <span className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-900">
                <XCircleIcon className="size-3.5 text-rose-700 shrink-0" aria-hidden="true" />
                Anulada
            </span>
        );
    }

    const estado = getNormalizedEstadoSunat(nota.estadoSunat);
    const obsCount = nota.observacionesSunat.length;

    if (estado === 'ACEPTADO') {
        return (
            <div className="inline-flex flex-col items-start gap-0.5">
                <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-900">
                    <CheckCircleIcon className="size-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                    Aceptada
                </span>
                {nota.sunatCode && (
                    <span className="text-xs text-zinc-500 tabular-nums">
                        Cód. {nota.sunatCode}
                    </span>
                )}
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
                    {nota.sunatCode ? `Cód. ${nota.sunatCode}` : 'Con observaciones'}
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
                    {nota.sunatCode ? `Cód. ${nota.sunatCode} · ` : ''}Requiere revisión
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
                {nota.sunatCode && (
                    <span className="text-xs text-rose-700 tabular-nums">
                        Cód. {nota.sunatCode}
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

interface TablaNotasCreditoProps {
    notas: NotaCreditoItem[];
    comprobantesDisponibles: ComprobanteAfectableItem[];
    defaultSeries: DefaultSeriesNotaCredito;
    igvPorcentaje: number;
}

const TablaNotasCredito = ({
    notas,
    comprobantesDisponibles,
    defaultSeries,
    igvPorcentaje,
}: TablaNotasCreditoProps) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [filtro, setFiltro] = useState<FiltroNota>('todas');
    const [currentPage, setCurrentPage] = useState(1);
    const [selectedNota, setSelectedNota] = useState<NotaCreditoItem | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        if (!selectedNota) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setSelectedNota(null);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [selectedNota]);

    const stats = useMemo(() => {
        let sobreFacturas = 0;
        let sobreBoletas = 0;
        let aceptadas = 0;
        let observadas = 0;
        let excepciones = 0;
        let rechazadas = 0;
        let anuladas = 0;
        let montoPenVigente = 0;
        let igvPenVigente = 0;
        let montoUsdVigente = 0;

        for (const nota of notas) {
            const tipoAfectadoNum = Number.parseInt(nota.tipDocAfectado.trim(), 10);
            if (tipoAfectadoNum === 1) sobreFacturas += 1;
            else if (tipoAfectadoNum === 3) sobreBoletas += 1;

            if (nota.estado === false) {
                anuladas += 1;
                continue;
            }

            const moneda = (nota.moneda ?? 'PEN').trim().toUpperCase();
            if (moneda === 'USD') {
                montoUsdVigente += Number(nota.monto || 0);
            } else {
                montoPenVigente += Number(nota.monto || 0);
                igvPenVigente += Number(nota.igv || 0);
            }

            const est = getNormalizedEstadoSunat(nota.estadoSunat);
            if (est === 'ACEPTADO') aceptadas += 1;
            else if (est === 'OBSERVADO') observadas += 1;
            else if (est === 'EXCEPCION') excepciones += 1;
            else if (est === 'RECHAZADO') rechazadas += 1;
        }

        return {
            total: notas.length,
            sobreFacturas,
            sobreBoletas,
            aceptadas,
            observadas,
            aceptadasConCdr: aceptadas + observadas,
            excepciones,
            rechazadas,
            incidencias: excepciones + rechazadas,
            anuladas,
            montoPenVigente,
            igvPenVigente,
            montoUsdVigente,
        };
    }, [notas]);

    const filteredNotas = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return notas.filter((nota) => {
            const est = getNormalizedEstadoSunat(nota.estadoSunat);
            const isAnulada = nota.estado === false;

            if (filtro === 'anuladas' && !isAnulada) return false;
            if (filtro === 'aceptadas' && (isAnulada || est !== 'ACEPTADO')) return false;
            if (filtro === 'observadas' && (isAnulada || est !== 'OBSERVADO')) return false;
            if (filtro === 'excepcion' && (isAnulada || est !== 'EXCEPCION')) return false;
            if (filtro === 'rechazadas' && (isAnulada || est !== 'RECHAZADO')) return false;

            if (!q) return true;

            const serieNumero = `${nota.serie}-${nota.numero}`.toLowerCase();
            const motivoLabel = getMotivoLabel(nota.codMotivo).toLowerCase();

            return (
                serieNumero.includes(q) ||
                nota.numero.toLowerCase().includes(q) ||
                nota.numDocAfectado.toLowerCase().includes(q) ||
                nota.clienteNombre.toLowerCase().includes(q) ||
                nota.clienteNumeroDocumento.toLowerCase().includes(q) ||
                nota.codMotivo.toLowerCase().includes(q) ||
                motivoLabel.includes(q) ||
                nota.desMotivo.toLowerCase().includes(q) ||
                (nota.sunatCode ?? '').toLowerCase().includes(q) ||
                (nota.estadoSunat ?? '').toLowerCase().includes(q) ||
                nota.emisorNombre.toLowerCase().includes(q)
            );
        });
    }, [notas, filtro, searchQuery]);

    const totalPages = Math.max(1, Math.ceil(filteredNotas.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);

    const paginatedNotas = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;
        return filteredNotas.slice(start, start + PAGE_SIZE);
    }, [filteredNotas, safePage]);

    const handleChangeFilter = (nextFilter: FiltroNota) => {
        setFiltro(nextFilter);
        setCurrentPage(1);
    };

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const filterOptions: Array<{ key: FiltroNota; label: string; count: number }> = [
        { key: 'todas', label: 'Todas', count: stats.total },
        { key: 'aceptadas', label: 'Aceptadas', count: stats.aceptadas },
        { key: 'observadas', label: 'Observadas', count: stats.observadas },
        { key: 'excepcion', label: 'Excepción', count: stats.excepciones },
        { key: 'rechazadas', label: 'Rechazadas', count: stats.rechazadas },
        { key: 'anuladas', label: 'Anuladas', count: stats.anuladas },
    ];

    return (
        <div data-ui="notas-credito-table" className="space-y-5">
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
                        Notas de crédito
                    </h1>
                    <p className="text-sm text-zinc-600">
                        Registro de notas de crédito electrónicas emitidas (tipo 07), comprobantes afectados y estado ante SUNAT.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {stats.excepciones > 0 && (
                        <button
                            type="button"
                            onClick={() => handleChangeFilter('excepcion')}
                            className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3.5 text-sm font-medium text-amber-900 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer tabular-nums"
                        >
                            <ExclamationTriangleIcon className="size-4 text-amber-700 shrink-0" aria-hidden="true" />
                            <span>
                                {stats.excepciones}{' '}
                                {stats.excepciones === 1
                                    ? 'nota en excepción'
                                    : 'notas en excepción'}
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
                        <span>Nueva nota de crédito</span>
                    </button>
                </div>
            </header>

            {/* Summary Metrics Strip */}
            <section
                aria-label="Resumen de notas de crédito"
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
                        {stats.sobreFacturas} sobre facturas · {stats.sobreBoletas} sobre boletas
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
                    <span className="text-xs font-medium text-zinc-600">Con incidencia SUNAT</span>
                    <p
                        className={cn(
                            'text-2xl font-semibold tracking-tight tabular-nums',
                            stats.rechazadas > 0
                                ? 'text-rose-700'
                                : stats.excepciones > 0
                                  ? 'text-amber-800'
                                  : 'text-zinc-500'
                        )}
                    >
                        {stats.incidencias}
                    </p>
                    <span className="text-xs text-zinc-600 tabular-nums">
                        {stats.incidencias > 0
                            ? `${stats.excepciones} en excepción · ${stats.rechazadas} rechazadas`
                            : 'Sin rechazos ni excepciones'}
                    </span>
                </div>

                <div className="bg-white px-4 py-3.5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">Monto acreditado vigente</span>
                    <p
                        className={cn(
                            'text-2xl font-semibold tracking-tight tabular-nums',
                            stats.montoPenVigente > 0 ? 'text-zinc-950' : 'text-zinc-500'
                        )}
                    >
                        {formatPrice(stats.montoPenVigente)}
                    </p>
                    <span className="text-xs text-zinc-600 tabular-nums">
                        {stats.montoUsdVigente > 0
                            ? `+ ${formatCurrency(stats.montoUsdVigente, 'USD')} en dólares`
                            : `IGV incluido: ${formatPrice(stats.igvPenVigente)}`}
                    </span>
                </div>
            </section>

            {/* Filter Toolbar + Table Ledger */}
            <section
                aria-label="Listado de notas de crédito"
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
                            placeholder="Buscar serie, comprobante, cliente, RUC o motivo..."
                            aria-label="Buscar notas de crédito"
                            className="h-9 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-colors"
                        />
                    </div>
                </div>

                {/* Empty States */}
                {notas.length === 0 ? (
                    <div className="py-16 px-6 text-center space-y-2.5">
                        <DocumentTextIcon className="size-6 text-zinc-400 mx-auto" aria-hidden="true" />
                        <p className="text-sm font-medium text-zinc-900">
                            Aún no se han emitido notas de crédito
                        </p>
                        <p className="text-xs text-zinc-600 max-w-md mx-auto leading-relaxed">
                            Cuando emitas una nota de crédito electrónica sobre una factura o boleta, aparecerá registrada aquí junto a su comprobante afectado, motivo SUNAT y archivo XML.
                        </p>
                        <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
                            <button
                                type="button"
                                onClick={() => setIsCreateModalOpen(true)}
                                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                                <PlusIcon className="size-3.5 shrink-0" aria-hidden="true" />
                                <span>Nueva nota de crédito</span>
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
                ) : filteredNotas.length === 0 ? (
                    <div className="py-14 px-6 text-center space-y-2">
                        <DocumentTextIcon className="size-6 text-zinc-400 mx-auto" aria-hidden="true" />
                        <p className="text-sm font-medium text-zinc-900">
                            No se encontraron notas de crédito
                        </p>
                        <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                            Ajusta el estado seleccionado o limpia la búsqueda para ver otras notas registradas.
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
                                            Nota de crédito
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Doc. afectado
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Cliente / Documento
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Motivo (Cat. 09)
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium text-right">
                                            Importe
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
                                    {paginatedNotas.map((nota) => {
                                        const serieNumero = `${nota.serie}-${nota.numero}`;
                                        const tipoAfectado = getTipoDocAfectadoLabel(
                                            nota.tipDocAfectado,
                                            nota.comprobanteAfectadoTipo
                                        );
                                        const motivoLabel = getMotivoLabel(nota.codMotivo);

                                        return (
                                            <tr
                                                key={nota.id}
                                                className="hover:bg-zinc-50/80 transition-colors"
                                            >
                                                <td className="py-3.5 pl-5 pr-3 align-middle whitespace-nowrap">
                                                    <div className="space-y-0.5">
                                                        <p className="font-semibold text-zinc-950 tabular-nums">
                                                            {serieNumero}
                                                        </p>
                                                        <p className="text-xs text-zinc-600 tabular-nums">
                                                            {formatFechaEmision(nota.createdAt)}
                                                        </p>
                                                        <p className="text-xs text-zinc-500">
                                                            {nota.emisorNombre}
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                                                    <div className="space-y-0.5">
                                                        <Link
                                                            href={`/dashboard/comprobante/${nota.comprobanteAfectadoId}`}
                                                            className="inline-flex items-center gap-1 font-medium text-zinc-900 hover:text-zinc-950 underline decoration-zinc-300 underline-offset-2 hover:decoration-zinc-900 tabular-nums transition-colors"
                                                        >
                                                            <span>{nota.numDocAfectado}</span>
                                                            <ArrowTopRightOnSquareIcon
                                                                className="size-3.5 text-zinc-400 shrink-0"
                                                                aria-hidden="true"
                                                            />
                                                        </Link>
                                                        <p className="text-xs text-zinc-600">
                                                            {tipoAfectado}
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle max-w-[230px]">
                                                    <p
                                                        className="font-medium text-zinc-900 truncate"
                                                        title={nota.clienteNombre}
                                                    >
                                                        {nota.clienteNombre}
                                                    </p>
                                                    <p className="text-xs text-zinc-600 tabular-nums">
                                                        {nota.clienteNumeroDocumento}
                                                    </p>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle max-w-[250px]">
                                                    <p className="text-xs font-medium text-zinc-900 tabular-nums truncate" title={`${nota.codMotivo} · ${motivoLabel}`}>
                                                        {nota.codMotivo} · {motivoLabel}
                                                    </p>
                                                    <p
                                                        className="text-xs text-zinc-600 truncate"
                                                        title={nota.desMotivo}
                                                    >
                                                        {nota.desMotivo}
                                                    </p>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle text-right whitespace-nowrap">
                                                    <p className="font-semibold text-zinc-950 tabular-nums">
                                                        {formatCurrency(nota.monto, nota.moneda)}
                                                    </p>
                                                    <p className="text-xs text-zinc-500 tabular-nums">
                                                        IGV {formatCurrency(nota.igv, nota.moneda)}
                                                    </p>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                                                    {renderSunatBadge(nota)}
                                                </td>

                                                <td className="py-3.5 pl-3 pr-5 align-middle text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => setSelectedNota(nota)}
                                                            className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                                        >
                                                            <EyeIcon className="size-3.5 text-zinc-600 shrink-0" aria-hidden="true" />
                                                            <span>Detalle</span>
                                                        </button>

                                                        {nota.hasXml ? (
                                                            <a
                                                                href={`/api/notas/${nota.id}/xml`}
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
                                                                title="XML no disponible para esta nota"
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
                            {paginatedNotas.map((nota) => {
                                const serieNumero = `${nota.serie}-${nota.numero}`;
                                const motivoLabel = getMotivoLabel(nota.codMotivo);
                                const tipoAfectado = getTipoDocAfectadoLabel(
                                    nota.tipDocAfectado,
                                    nota.comprobanteAfectadoTipo
                                );

                                return (
                                    <li key={nota.id} className="p-4 space-y-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-zinc-950 tabular-nums">
                                                    {serieNumero}
                                                </p>
                                                <p className="text-xs text-zinc-600 tabular-nums">
                                                    {formatFechaEmision(nota.createdAt)} · {nota.emisorNombre}
                                                </p>
                                            </div>
                                            <div className="text-right shrink-0">
                                                <p className="text-sm font-semibold text-zinc-950 tabular-nums">
                                                    {formatCurrency(nota.monto, nota.moneda)}
                                                </p>
                                                <p className="text-xs text-zinc-500 tabular-nums">
                                                    IGV {formatCurrency(nota.igv, nota.moneda)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between gap-3 text-xs">
                                            <div className="min-w-0">
                                                <p className="font-medium text-zinc-900 truncate">
                                                    {nota.clienteNombre}
                                                </p>
                                                <p className="text-zinc-600 tabular-nums">
                                                    {nota.clienteNumeroDocumento}
                                                </p>
                                            </div>
                                            <div className="shrink-0">{renderSunatBadge(nota)}</div>
                                        </div>

                                        <div className="rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 space-y-1 text-xs">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-zinc-600">Doc. afectado</span>
                                                <Link
                                                    href={`/dashboard/comprobante/${nota.comprobanteAfectadoId}`}
                                                    className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-2 tabular-nums"
                                                >
                                                    {nota.numDocAfectado} ({tipoAfectado})
                                                </Link>
                                            </div>
                                            <p className="font-medium text-zinc-900 tabular-nums">
                                                {nota.codMotivo} · {motivoLabel}
                                            </p>
                                            <p className="text-zinc-600">{nota.desMotivo}</p>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                                            <button
                                                type="button"
                                                onClick={() => setSelectedNota(nota)}
                                                className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors cursor-pointer"
                                            >
                                                <EyeIcon className="size-3.5 text-zinc-600 shrink-0" aria-hidden="true" />
                                                <span>Ver detalle</span>
                                            </button>

                                            {nota.hasXml ? (
                                                <a
                                                    href={`/api/notas/${nota.id}/xml`}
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
                                {Math.min(safePage * PAGE_SIZE, filteredNotas.length)} de{' '}
                                {filteredNotas.length}{' '}
                                {filteredNotas.length === 1 ? 'nota de crédito' : 'notas de crédito'}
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
            {selectedNota && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="nota-credito-detail-title"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-4"
                    onClick={() => setSelectedNota(null)}
                >
                    <div
                        data-ui="nota-credito-detail-dialog"
                        className="w-full max-w-2xl max-h-[88vh] flex flex-col rounded-lg border border-zinc-300 bg-white overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-zinc-200">
                            <div className="space-y-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2
                                        id="nota-credito-detail-title"
                                        className="text-lg font-semibold tracking-tight text-zinc-950 tabular-nums"
                                    >
                                        Nota de crédito {selectedNota.serie}-{selectedNota.numero}
                                    </h2>
                                    {renderSunatBadge(selectedNota)}
                                </div>
                                <p className="text-xs text-zinc-600 tabular-nums">
                                    Emitida el {formatFechaEmision(selectedNota.createdAt)} por {selectedNota.emisorNombre}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedNota(null)}
                                aria-label="Cerrar detalle"
                                className="inline-flex size-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 cursor-pointer shrink-0"
                            >
                                <XMarkIcon className="size-4" aria-hidden="true" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
                            {/* Structured Metadata */}
                            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-px bg-zinc-200 rounded-md overflow-hidden border border-zinc-200 text-xs">
                                <div className="bg-white p-3 space-y-0.5">
                                    <dt className="text-zinc-500">Comprobante afectado</dt>
                                    <dd className="font-medium text-zinc-950 tabular-nums">
                                        <Link
                                            href={`/dashboard/comprobante/${selectedNota.comprobanteAfectadoId}`}
                                            className="inline-flex items-center gap-1 underline decoration-zinc-300 underline-offset-2 hover:decoration-zinc-900"
                                        >
                                            <span>{selectedNota.numDocAfectado}</span>
                                            <ArrowTopRightOnSquareIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                        </Link>{' '}
                                        <span className="text-zinc-600 font-normal">
                                            ({getTipoDocAfectadoLabel(selectedNota.tipDocAfectado, selectedNota.comprobanteAfectadoTipo)})
                                        </span>
                                    </dd>
                                </div>

                                <div className="bg-white p-3 space-y-0.5">
                                    <dt className="text-zinc-500">Cliente / Documento</dt>
                                    <dd className="font-medium text-zinc-950">
                                        {selectedNota.clienteNombre}
                                    </dd>
                                    <dd className="text-zinc-600 tabular-nums">
                                        {selectedNota.clienteNumeroDocumento}
                                    </dd>
                                </div>

                                <div className="bg-white p-3 space-y-0.5 sm:col-span-2">
                                    <dt className="text-zinc-500">Motivo SUNAT (Catálogo 09)</dt>
                                    <dd className="font-medium text-zinc-950 tabular-nums">
                                        {selectedNota.codMotivo} · {getMotivoLabel(selectedNota.codMotivo)}
                                    </dd>
                                    <dd className="text-zinc-700 pt-0.5">
                                        {selectedNota.desMotivo}
                                    </dd>
                                </div>

                                {selectedNota.hash && (
                                    <div className="bg-white p-3 space-y-0.5 sm:col-span-2">
                                        <dt className="text-zinc-500">Resumen digital (Hash)</dt>
                                        <dd className="text-zinc-800 break-all tabular-nums">
                                            {selectedNota.hash}
                                        </dd>
                                    </div>
                                )}
                            </dl>

                            {/* Observaciones SUNAT */}
                            {selectedNota.observacionesSunat.length > 0 && (
                                <div className="rounded-md border border-amber-200 bg-amber-50 p-3.5 space-y-1.5">
                                    <p className="text-xs font-medium text-amber-900">
                                        Observaciones reportadas por SUNAT
                                    </p>
                                    <ul className="list-disc pl-4 space-y-1 text-xs text-amber-900">
                                        {selectedNota.observacionesSunat.map((obs, idx) => (
                                            <li key={idx}>{obs}</li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Line Items */}
                            <div className="space-y-2">
                                <h3 className="text-xs font-medium text-zinc-700">
                                    Detalle de ítems acreditados
                                </h3>
                                {selectedNota.detalles.length === 0 ? (
                                    <p className="text-xs text-zinc-600 rounded-md border border-zinc-200 bg-zinc-50 p-3">
                                        No hay ítems detallados almacenados para esta nota.
                                    </p>
                                ) : (
                                    <div className="rounded-md border border-zinc-200 overflow-x-auto">
                                        <table className="w-full text-left border-collapse text-xs">
                                            <thead>
                                                <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
                                                    <th scope="col" className="py-2.5 pl-3 pr-2 font-medium">
                                                        Descripción
                                                    </th>
                                                    <th scope="col" className="py-2.5 px-2 font-medium text-right">
                                                        Cant.
                                                    </th>
                                                    <th scope="col" className="py-2.5 px-2 font-medium text-right">
                                                        P. unit.
                                                    </th>
                                                    <th scope="col" className="py-2.5 pl-2 pr-3 font-medium text-right">
                                                        Subtotal
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-zinc-100">
                                                {selectedNota.detalles.map((item, idx) => (
                                                    <tr key={`${item.codProducto}-${idx}`}>
                                                        <td className="py-2.5 pl-3 pr-2 text-zinc-900">
                                                            <p className="font-medium">{item.descripcion}</p>
                                                            <p className="text-zinc-500 tabular-nums">
                                                                {item.codProducto} · {item.unidad} · IGV {item.porcentajeIgv}%
                                                            </p>
                                                        </td>
                                                        <td className="py-2.5 px-2 text-right text-zinc-700 tabular-nums whitespace-nowrap">
                                                            {item.cantidad}
                                                        </td>
                                                        <td className="py-2.5 px-2 text-right text-zinc-700 tabular-nums whitespace-nowrap">
                                                            {formatCurrency(item.mtoPrecioUnitario, selectedNota.moneda)}
                                                        </td>
                                                        <td className="py-2.5 pl-2 pr-3 text-right font-medium text-zinc-950 tabular-nums whitespace-nowrap">
                                                            {formatCurrency(item.mtoValorVenta + item.igv, selectedNota.moneda)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>

                            {/* Totals Summary */}
                            <div className="flex justify-end">
                                <dl className="w-full sm:w-64 space-y-1.5 text-xs border-t border-zinc-200 pt-3">
                                    <div className="flex items-center justify-between text-zinc-600">
                                        <dt>Subtotal</dt>
                                        <dd className="tabular-nums">
                                            {formatCurrency(selectedNota.subtotal, selectedNota.moneda)}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between text-zinc-600">
                                        <dt>IGV</dt>
                                        <dd className="tabular-nums">
                                            {formatCurrency(selectedNota.igv, selectedNota.moneda)}
                                        </dd>
                                    </div>
                                    <div className="flex items-center justify-between pt-1.5 border-t border-zinc-200 text-sm font-semibold text-zinc-950">
                                        <dt>Total acreditado</dt>
                                        <dd className="tabular-nums">
                                            {formatCurrency(selectedNota.monto, selectedNota.moneda)}
                                        </dd>
                                    </div>
                                </dl>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex flex-wrap items-center justify-end gap-2 px-5 py-3.5 border-t border-zinc-200 bg-zinc-50">
                            {selectedNota.hasXml && (
                                <a
                                    href={`/api/notas/${selectedNota.id}/xml`}
                                    download
                                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
                                >
                                    <ArrowDownTrayIcon className="size-3.5 text-zinc-600" aria-hidden="true" />
                                    <span>Descargar XML</span>
                                </a>
                            )}
                            <Link
                                href={`/dashboard/comprobante/${selectedNota.comprobanteAfectadoId}`}
                                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
                            >
                                <span>Ver comprobante afectado</span>
                                <ArrowTopRightOnSquareIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                            </Link>
                            <button
                                type="button"
                                onClick={() => setSelectedNota(null)}
                                className="inline-flex h-8 items-center rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                            >
                                Cerrar
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Create Credit Note Modal */}
            <ModalNuevaNotaCredito
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                comprobantes={comprobantesDisponibles}
                defaultSeries={defaultSeries}
                igvPorcentaje={igvPorcentaje}
            />
        </div>
    );
};

export default TablaNotasCredito;

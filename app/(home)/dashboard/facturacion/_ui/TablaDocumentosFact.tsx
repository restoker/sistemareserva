'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { addToast, cn } from '@heroui/react';
import { useAction } from 'next-safe-action/hooks';
import {
    ArrowDownTrayIcon,
    ArrowPathIcon,
    ArrowTopRightOnSquareIcon,
    CheckCircleIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    DocumentTextIcon,
    ExclamationTriangleIcon,
    MagnifyingGlassIcon,
    XCircleIcon,
} from '@heroicons/react/24/outline';
import formatPrice from '@/lib/format-price';
import { reenviarComprobanteSunatAction } from '@/server/actions/comprobantes/reenviar-comprobante-sunat-action';

export interface DocumentoFactItem {
    id: number;
    numero: string;
    monto: number;
    estado: boolean | null;
    nombre: string | null;
    numeroDocumento: string | null;
    hash: string | null;
    hasXml: boolean;
    sunatCode: string | null;
    estadoSunat: string | null;
    tipoOperacion: string | null;
    moneda: string | null;
    createdAt: string;
    updateAt: string | null;
    emisorNombre: string;
    tipoComprobantePago: {
        id: number;
        nombre: string;
        serie: string;
        nombreSunat: string | null;
    };
}

type FiltroEstado =
    | 'todos'
    | 'electronicos'
    | 'excepcion'
    | 'aceptados'
    | 'rechazados'
    | 'otros';

const PAGE_SIZE = 15;

const esBoletaOFactura = (doc: DocumentoFactItem): boolean => {
    const serie = (doc.tipoComprobantePago?.serie ?? '').trim().toUpperCase();
    const nombre = (doc.tipoComprobantePago?.nombre ?? '').trim().toLowerCase();
    return (
        serie.startsWith('F') ||
        serie.startsWith('B') ||
        nombre.includes('factura') ||
        nombre.includes('boleta')
    );
};

const getNormalizedEstadoSunat = (estadoSunat?: string | null): string =>
    (estadoSunat ?? '').trim().toUpperCase();

const puedeReenviarSunat = (doc: DocumentoFactItem): boolean =>
    doc.estado !== false &&
    esBoletaOFactura(doc) &&
    getNormalizedEstadoSunat(doc.estadoSunat) === 'EXCEPCION';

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

const renderSunatBadge = (doc: DocumentoFactItem) => {
    if (doc.estado === false) {
        return (
            <span className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-900">
                <XCircleIcon className="size-3.5 text-rose-700 shrink-0" aria-hidden="true" />
                Anulado
            </span>
        );
    }

    if (!esBoletaOFactura(doc)) {
        return (
            <span className="inline-flex items-center rounded border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600">
                Interno
            </span>
        );
    }

    const estado = getNormalizedEstadoSunat(doc.estadoSunat);

    if (estado === 'ACEPTADO') {
        return (
            <div className="inline-flex flex-col items-start gap-0.5">
                <span className="inline-flex items-center gap-1 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-900">
                    <CheckCircleIcon className="size-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                    Aceptado
                </span>
                {doc.sunatCode && (
                    <span className="text-[11px] text-zinc-500 tabular-nums">
                        Cód. {doc.sunatCode}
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
                    Observado
                </span>
                {doc.sunatCode && (
                    <span className="text-[11px] text-zinc-500 tabular-nums">
                        Cód. {doc.sunatCode}
                    </span>
                )}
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
                <span className="text-[11px] text-amber-800 tabular-nums">
                    {doc.sunatCode ? `Cód. ${doc.sunatCode} · ` : ''}Pendiente de reenvío
                </span>
            </div>
        );
    }

    if (estado === 'RECHAZADO') {
        return (
            <div className="inline-flex flex-col items-start gap-0.5">
                <span className="inline-flex items-center gap-1 rounded border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-900">
                    <XCircleIcon className="size-3.5 text-rose-700 shrink-0" aria-hidden="true" />
                    Rechazado
                </span>
                {doc.sunatCode && (
                    <span className="text-[11px] text-rose-700 tabular-nums">
                        Cód. {doc.sunatCode}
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

interface TablaDocumentosFactProps {
    documentos: DocumentoFactItem[];
}

const TablaDocumentosFact = ({ documentos }: TablaDocumentosFactProps) => {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [filtro, setFiltro] = useState<FiltroEstado>('todos');
    const [currentPage, setCurrentPage] = useState(1);
    const [resendingId, setResendingId] = useState<number | null>(null);

    const { execute: executeReenvio, status: reenvioStatus } = useAction(
        reenviarComprobanteSunatAction,
        {
            onSuccess: ({ data }) => {
                setResendingId(null);
                if (!data) return;
                if (data.ok) {
                    addToast({
                        title: 'Comprobante enviado a SUNAT',
                        description: data.msg,
                        color: 'success',
                    });
                    router.refresh();
                } else {
                    addToast({
                        title: 'No se pudo completar el envío',
                        description: data.msg,
                        color: 'warning',
                    });
                    router.refresh();
                }
            },
            onError: () => {
                setResendingId(null);
                addToast({
                    title: 'Error de conexión',
                    description: 'No se pudo reenviar el comprobante a SUNAT.',
                    color: 'danger',
                });
            },
        }
    );

    const isSendingAny = reenvioStatus === 'executing';

    const handleReenviar = (docId: number) => {
        if (isSendingAny) return;
        setResendingId(docId);
        executeReenvio({ comprobanteId: docId });
    };

    const stats = useMemo(() => {
        let electronicos = 0;
        let aceptados = 0;
        let excepciones = 0;
        let rechazados = 0;
        let montoVigente = 0;

        for (const doc of documentos) {
            if (doc.estado !== false) {
                montoVigente += Number(doc.monto || 0);
            }
            if (esBoletaOFactura(doc)) {
                electronicos += 1;
                if (doc.estado !== false) {
                    const est = getNormalizedEstadoSunat(doc.estadoSunat);
                    if (est === 'ACEPTADO' || est === 'OBSERVADO') aceptados += 1;
                    else if (est === 'EXCEPCION') excepciones += 1;
                    else if (est === 'RECHAZADO') rechazados += 1;
                }
            }
        }

        return {
            total: documentos.length,
            electronicos,
            aceptados,
            excepciones,
            rechazados,
            montoVigente,
        };
    }, [documentos]);

    const filteredDocs = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return documentos.filter((doc) => {
            const isElec = esBoletaOFactura(doc);
            const est = getNormalizedEstadoSunat(doc.estadoSunat);

            if (filtro === 'electronicos' && !isElec) return false;
            if (filtro === 'excepcion' && !puedeReenviarSunat(doc)) return false;
            if (
                filtro === 'aceptados' &&
                (!isElec || doc.estado === false || (est !== 'ACEPTADO' && est !== 'OBSERVADO'))
            ) {
                return false;
            }
            if (
                filtro === 'rechazados' &&
                (!isElec || doc.estado === false || est !== 'RECHAZADO')
            ) {
                return false;
            }
            if (filtro === 'otros' && isElec) return false;

            if (!q) return true;

            const serieNumero = `${doc.tipoComprobantePago.serie}-${doc.numero}`.toLowerCase();
            return (
                serieNumero.includes(q) ||
                doc.numero.toLowerCase().includes(q) ||
                doc.tipoComprobantePago.nombre.toLowerCase().includes(q) ||
                (doc.nombre ?? '').toLowerCase().includes(q) ||
                (doc.numeroDocumento ?? '').toLowerCase().includes(q) ||
                (doc.sunatCode ?? '').toLowerCase().includes(q) ||
                (doc.estadoSunat ?? '').toLowerCase().includes(q)
            );
        });
    }, [documentos, filtro, searchQuery]);

    const totalPages = Math.max(1, Math.ceil(filteredDocs.length / PAGE_SIZE));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedDocs = useMemo(() => {
        const start = (safePage - 1) * PAGE_SIZE;
        return filteredDocs.slice(start, start + PAGE_SIZE);
    }, [filteredDocs, safePage]);

    const handleChangeFilter = (nextFilter: FiltroEstado) => {
        setFiltro(nextFilter);
        setCurrentPage(1);
    };

    const handleSearchChange = (value: string) => {
        setSearchQuery(value);
        setCurrentPage(1);
    };

    const filterOptions: Array<{ key: FiltroEstado; label: string; count?: number }> = [
        { key: 'todos', label: 'Todos', count: stats.total },
        { key: 'electronicos', label: 'Boletas y Facturas', count: stats.electronicos },
        { key: 'excepcion', label: 'Excepción', count: stats.excepciones },
        { key: 'aceptados', label: 'Aceptados', count: stats.aceptados },
        { key: 'rechazados', label: 'Rechazados', count: stats.rechazados },
        { key: 'otros', label: 'Tickets / Otros', count: stats.total - stats.electronicos },
    ];

    return (
        <div data-ui="facturacion-sunat-table" className="space-y-5">
            {/* Page Header */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-zinc-200">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                        Facturación electrónica
                    </h1>
                    <p className="text-sm text-zinc-600">
                        Control de comprobantes emitidos, estado de envío a SUNAT y reenvío de documentos en excepción.
                    </p>
                </div>

                {stats.excepciones > 0 && (
                    <button
                        type="button"
                        onClick={() => handleChangeFilter('excepcion')}
                        className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3.5 text-sm font-medium text-amber-900 hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer shrink-0 tabular-nums"
                    >
                        <ExclamationTriangleIcon className="size-4 text-amber-700 shrink-0" aria-hidden="true" />
                        <span>
                            {stats.excepciones}{' '}
                            {stats.excepciones === 1
                                ? 'pendiente de reenvío'
                                : 'pendientes de reenvío'}
                        </span>
                    </button>
                )}
            </header>

            {/* Summary Metrics Strip */}
            <section
                aria-label="Resumen de facturación electrónica"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200"
            >
                <div className="bg-white px-4 py-3.5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">Total comprobantes</span>
                    <p className="text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                        {stats.total}
                    </p>
                    <span className="text-xs text-zinc-600 tabular-nums">
                        {stats.electronicos} boletas y facturas
                    </span>
                </div>

                <div className="bg-white px-4 py-3.5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">Aceptados por SUNAT</span>
                    <p
                        className={cn(
                            'text-2xl font-semibold tracking-tight tabular-nums',
                            stats.aceptados > 0 ? 'text-emerald-700' : 'text-zinc-500'
                        )}
                    >
                        {stats.aceptados}
                    </p>
                    <span className="text-xs text-zinc-600">Con CDR válido</span>
                </div>

                <div className="bg-white px-4 py-3.5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">En excepción SUNAT</span>
                    <p
                        className={cn(
                            'text-2xl font-semibold tracking-tight tabular-nums',
                            stats.excepciones > 0 ? 'text-amber-800' : 'text-zinc-500'
                        )}
                    >
                        {stats.excepciones}
                    </p>
                    <span className="text-xs text-zinc-600">
                        {stats.excepciones > 0 ? 'Listos para reenviar' : 'Sin envíos pendientes'}
                    </span>
                </div>

                <div className="bg-white px-4 py-3.5 flex flex-col justify-between gap-1">
                    <span className="text-xs font-medium text-zinc-600">Importe total vigente</span>
                    <p className="text-2xl font-semibold tracking-tight text-zinc-950 tabular-nums">
                        {formatPrice(stats.montoVigente)}
                    </p>
                    <span className="text-xs text-zinc-600 tabular-nums">
                        {stats.rechazados > 0
                            ? `${stats.rechazados} rechazados`
                            : 'Sin rechazos activos'}
                    </span>
                </div>
            </section>

            {/* Search & Filter Toolbar */}
            <section
                aria-label="Filtros y búsqueda de comprobantes"
                className="rounded-lg border border-zinc-200 bg-white overflow-hidden"
            >
                <div className="p-4 border-b border-zinc-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    {/* Filter Tabs */}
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
                                            'rounded px-1.5 py-px text-[11px]',
                                            isActive
                                                ? 'bg-white/15 text-white'
                                                : 'bg-zinc-100 text-zinc-600'
                                        )}
                                    >
                                        {opt.count ?? 0}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Search Input */}
                    <div className="relative w-full lg:w-72 shrink-0">
                        <MagnifyingGlassIcon
                            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                            aria-hidden="true"
                        />
                        <input
                            type="search"
                            value={searchQuery}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Buscar serie, cliente, RUC o código..."
                            aria-label="Buscar comprobantes"
                            className="h-9 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-3 text-sm text-zinc-950 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-colors"
                        />
                    </div>
                </div>

                {/* Empty State */}
                {filteredDocs.length === 0 ? (
                    <div className="py-14 px-6 text-center space-y-2">
                        <DocumentTextIcon className="size-6 text-zinc-400 mx-auto" aria-hidden="true" />
                        <p className="text-sm font-medium text-zinc-900">
                            No se encontraron comprobantes
                        </p>
                        <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                            Ajusta el filtro seleccionado o limpia el término de búsqueda para ver otros documentos.
                        </p>
                        {(filtro !== 'todos' || searchQuery.trim() !== '') && (
                            <div className="pt-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFiltro('todos');
                                        setSearchQuery('');
                                        setCurrentPage(1);
                                    }}
                                    className="inline-flex h-8 items-center rounded-md border border-zinc-300 bg-white px-3 text-xs font-medium text-zinc-800 hover:bg-zinc-50 cursor-pointer"
                                >
                                    Restablecer filtros
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden md:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium text-zinc-600">
                                        <th scope="col" className="py-3 pl-5 pr-3 font-medium">
                                            Comprobante
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Fecha emisión
                                        </th>
                                        <th scope="col" className="py-3 px-3 font-medium">
                                            Cliente / Documento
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
                                    {paginatedDocs.map((doc) => {
                                        const serieNumero = `${doc.tipoComprobantePago.serie}-${doc.numero}`;
                                        const showReenviar = puedeReenviarSunat(doc);
                                        const isThisResending = resendingId === doc.id;

                                        return (
                                            <tr
                                                key={doc.id}
                                                className="hover:bg-zinc-50/80 transition-colors"
                                            >
                                                <td className="py-3.5 pl-5 pr-3 align-middle">
                                                    <div className="space-y-0.5">
                                                        <p className="font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                                            {serieNumero}
                                                        </p>
                                                        <p className="text-xs text-zinc-600">
                                                            {doc.tipoComprobantePago.nombre}
                                                            {doc.tipoOperacion === '0202'
                                                                ? ' (Exportación 0202)'
                                                                : ''}
                                                        </p>
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle text-xs text-zinc-700 tabular-nums whitespace-nowrap">
                                                    <div>{formatFechaEmision(doc.createdAt)}</div>
                                                    <div className="text-[11px] text-zinc-500">
                                                        {doc.emisorNombre}
                                                    </div>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle max-w-[260px]">
                                                    <p className="font-medium text-zinc-900 truncate">
                                                        {doc.nombre?.trim() || 'Cliente general'}
                                                    </p>
                                                    <p className="text-xs text-zinc-600 tabular-nums">
                                                        {doc.numeroDocumento?.trim() || 'Sin documento'}
                                                    </p>
                                                </td>

                                                <td className="py-3.5 px-3 align-middle text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                                    {formatPrice(doc.monto)}
                                                </td>

                                                <td className="py-3.5 px-3 align-middle whitespace-nowrap">
                                                    {renderSunatBadge(doc)}
                                                </td>

                                                <td className="py-3.5 pl-3 pr-5 align-middle text-right whitespace-nowrap">
                                                    <div className="inline-flex items-center justify-end gap-2">
                                                        {showReenviar && (
                                                            <button
                                                                type="button"
                                                                onClick={() => handleReenviar(doc.id)}
                                                                disabled={isSendingAny}
                                                                className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                            >
                                                                <ArrowPathIcon
                                                                    className={cn(
                                                                        'size-3.5 shrink-0',
                                                                        isThisResending && 'animate-spin'
                                                                    )}
                                                                    aria-hidden="true"
                                                                />
                                                                <span>
                                                                    {isThisResending
                                                                        ? 'Reenviando...'
                                                                        : 'Reenviar a SUNAT'}
                                                                </span>
                                                            </button>
                                                        )}

                                                        {doc.hasXml ? (
                                                            <a
                                                                href={`/api/comprobantes/${doc.id}/xml`}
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
                                                                title="XML no disponible para este comprobante"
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

                                                        <Link
                                                            href={`/dashboard/comprobante/${doc.id}`}
                                                            className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors"
                                                        >
                                                            <span>Ver</span>
                                                            <ArrowTopRightOnSquareIcon
                                                                className="size-3.5 text-zinc-500 shrink-0"
                                                                aria-hidden="true"
                                                            />
                                                        </Link>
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
                            {paginatedDocs.map((doc) => {
                                const serieNumero = `${doc.tipoComprobantePago.serie}-${doc.numero}`;
                                const showReenviar = puedeReenviarSunat(doc);
                                const isThisResending = resendingId === doc.id;

                                return (
                                    <li key={doc.id} className="p-4 space-y-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-zinc-950 tabular-nums">
                                                    {serieNumero}
                                                </p>
                                                <p className="text-xs text-zinc-600">
                                                    {doc.tipoComprobantePago.nombre} ·{' '}
                                                    {formatFechaEmision(doc.createdAt)}
                                                </p>
                                            </div>
                                            <p className="text-sm font-semibold text-zinc-950 tabular-nums shrink-0">
                                                {formatPrice(doc.monto)}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="text-xs font-medium text-zinc-900 truncate">
                                                    {doc.nombre?.trim() || 'Cliente general'}
                                                </p>
                                                <p className="text-xs text-zinc-600 tabular-nums">
                                                    {doc.numeroDocumento?.trim() || 'Sin documento'}
                                                </p>
                                            </div>
                                            <div className="shrink-0">{renderSunatBadge(doc)}</div>
                                        </div>

                                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                                            {showReenviar && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleReenviar(doc.id)}
                                                    disabled={isSendingAny}
                                                    className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-xs font-medium text-white hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <ArrowPathIcon
                                                        className={cn(
                                                            'size-3.5 shrink-0',
                                                            isThisResending && 'animate-spin'
                                                        )}
                                                        aria-hidden="true"
                                                    />
                                                    <span>
                                                        {isThisResending
                                                            ? 'Reenviando...'
                                                            : 'Reenviar a SUNAT'}
                                                    </span>
                                                </button>
                                            )}

                                            {doc.hasXml ? (
                                                <a
                                                    href={`/api/comprobantes/${doc.id}/xml`}
                                                    download
                                                    title={`Descargar XML de ${serieNumero}`}
                                                    aria-label={`Descargar XML de ${serieNumero}`}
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
                                                    title="XML no disponible para este comprobante"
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

                                            <Link
                                                href={`/dashboard/comprobante/${doc.id}`}
                                                className="inline-flex h-8 items-center gap-1 rounded-md border border-zinc-300 bg-white px-2.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 transition-colors"
                                            >
                                                <span>Ver comprobante</span>
                                                <ArrowTopRightOnSquareIcon
                                                    className="size-3.5 text-zinc-500 shrink-0"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>

                        {/* Pagination Footer */}
                        <div className="px-5 py-3 border-t border-zinc-200 bg-zinc-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-600">
                            <span className="tabular-nums">
                                Mostrando {(safePage - 1) * PAGE_SIZE + 1} a{' '}
                                {Math.min(safePage * PAGE_SIZE, filteredDocs.length)} de{' '}
                                {filteredDocs.length} comprobantes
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
        </div>
    );
};

export default TablaDocumentosFact;
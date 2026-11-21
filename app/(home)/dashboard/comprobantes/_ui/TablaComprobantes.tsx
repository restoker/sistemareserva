'use client';

import React, { useMemo, useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { cn } from '@heroui/react';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import {
    ArrowDownTrayIcon,
    ArrowPathIcon,
    ArrowTopRightOnSquareIcon,
    BanknotesIcon,
    CalendarDaysIcon,
    CheckCircleIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ClipboardDocumentCheckIcon,
    DocumentDuplicateIcon,
    EyeIcon,
    FunnelIcon,
    MagnifyingGlassIcon,
    PhoneIcon,
    ReceiptPercentIcon,
    UserIcon,
    XCircleIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import formatPrice from '@/lib/format-price';

export interface ComprobanteItem {
    id: number;
    numero: string;
    monto: number;
    estado: boolean | null;
    direccion: string | null;
    telefono: string | null;
    numeroDocumento: string | null;
    nombre: string | null;
    createdAt: Date | string;
    updateAt: Date | string | null;
    createdByUserId: string | null;
    tipoDocumentoId: string | null;
    tipoComprobantePagoId: number;
    tipoComprobantePago: {
        id: number;
        nombre: string;
        serie: string;
        numero?: string;
        correlative?: number;
        estado?: boolean | null;
        nombreSunat?: string | null;
    };
    emisorNombre: string;
}

interface Props {
    comprobantes: ComprobanteItem[];
}

type TipoFilterKey = 'all' | 'ticket' | 'boleta' | 'factura';
type EstadoFilterKey = 'all' | 'valid' | 'canceled';
type PeriodoFilterKey = 'all' | 'today' | '7d' | 'month';
type OrdenamientoKey = 'fecha-desc' | 'fecha-asc' | 'monto-desc' | 'monto-asc';

export default function TablaComprobantes({ comprobantes }: Props) {
    // Filters and search state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTipo, setSelectedTipo] = useState<TipoFilterKey>('all');
    const [selectedEstado, setSelectedEstado] = useState<EstadoFilterKey>('all');
    const [selectedPeriodo, setSelectedPeriodo] = useState<PeriodoFilterKey>('all');
    const [selectedOrden, setSelectedOrden] = useState<OrdenamientoKey>('fecha-desc');
    const [selectedEmisor, setSelectedEmisor] = useState<string>('all');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);

    // Modal inspection state
    const [isOpen, setIsOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<ComprobanteItem | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    // Format helpers
    const formatDate = useCallback((date: Date | string | null | undefined) => {
        if (!date) return '-';
        try {
            const d = new Date(date);
            return format(d, "dd MMM yyyy, HH:mm", { locale: es });
        } catch {
            return String(date);
        }
    }, []);

    // Unique cashiers list for filter
    const emisoresList = useMemo(() => {
        const set = new Set<string>();
        comprobantes.forEach((c) => {
            if (c.emisorNombre) set.add(c.emisorNombre);
        });
        return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
    }, [comprobantes]);

    // Period filter to compute metrics accurately
    const periodFilteredItems = useMemo(() => {
        if (selectedPeriodo === 'all') return comprobantes;
        const now = new Date();
        const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const sevenDaysAgo = startOfToday - 6 * 24 * 60 * 60 * 1000;
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

        return comprobantes.filter((item) => {
            const t = new Date(item.createdAt).getTime();
            if (isNaN(t)) return false;
            if (selectedPeriodo === 'today') return t >= startOfToday;
            if (selectedPeriodo === '7d') return t >= sevenDaysAgo;
            if (selectedPeriodo === 'month') return t >= startOfMonth;
            return true;
        });
    }, [comprobantes, selectedPeriodo]);

    // Key Operational Metrics calculation
    const stats = useMemo(() => {
        const totalCount = periodFilteredItems.length;
        const validCount = periodFilteredItems.filter((c) => c.estado !== false).length;
        const canceledCount = totalCount - validCount;

        let totalMontoValido = 0;
        let totalMontoAnulado = 0;
        let ticketsCount = 0;
        let ticketsMonto = 0;
        let lastTicketCorrelativo = '-';
        let boletasCount = 0;
        let boletasMonto = 0;
        let lastBoletaCorrelativo = '-';
        let facturasCount = 0;
        let facturasMonto = 0;
        let lastFacturaCorrelativo = '-';

        const seriesSet = new Set<string>();

        periodFilteredItems.forEach((c) => {
            const monto = Number(c.monto) || 0;
            const isValido = c.estado !== false;
            const tipoNombre = c.tipoComprobantePago?.nombre?.toLowerCase() || '';
            const serie = c.tipoComprobantePago?.serie || 'T001';
            const correlativo = `${serie}-${c.numero || '000000'}`;
            seriesSet.add(serie);

            if (isValido) {
                totalMontoValido += monto;
            } else {
                totalMontoAnulado += monto;
            }

            if (tipoNombre.includes('ticket')) {
                ticketsCount++;
                if (isValido) ticketsMonto += monto;
                if (lastTicketCorrelativo === '-') lastTicketCorrelativo = correlativo;
            } else if (tipoNombre.includes('boleta')) {
                boletasCount++;
                if (isValido) boletasMonto += monto;
                if (lastBoletaCorrelativo === '-') lastBoletaCorrelativo = correlativo;
            } else if (tipoNombre.includes('factura')) {
                facturasCount++;
                if (isValido) facturasMonto += monto;
                if (lastFacturaCorrelativo === '-') lastFacturaCorrelativo = correlativo;
            }
        });

        const validityRate = totalCount > 0 ? Math.round((validCount / totalCount) * 100) : 100;
        const base = totalMontoValido > 0 ? totalMontoValido : 1;
        const ticketsShare = totalMontoValido > 0 ? Math.round((ticketsMonto / base) * 100) : 0;
        const boletasShare = totalMontoValido > 0 ? Math.round((boletasMonto / base) * 100) : 0;
        const facturasShare = totalMontoValido > 0 ? Math.max(0, 100 - ticketsShare - boletasShare) : 0;

        return {
            totalCount,
            validCount,
            canceledCount,
            totalMontoValido,
            totalMontoAnulado,
            ticketsCount,
            ticketsMonto,
            ticketsShare,
            lastTicketCorrelativo,
            boletasCount,
            boletasMonto,
            boletasShare,
            lastBoletaCorrelativo,
            facturasCount,
            facturasMonto,
            facturasShare,
            lastFacturaCorrelativo,
            validityRate,
            seriesList: Array.from(seriesSet).sort(),
        };
    }, [periodFilteredItems]);

    // Filtering and sorting logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...periodFilteredItems];

        // Type filter
        if (selectedTipo !== 'all') {
            result = result.filter((item) => {
                const tipo = item.tipoComprobantePago?.nombre?.toLowerCase() || '';
                return tipo.includes(selectedTipo);
            });
        }

        // Status filter
        if (selectedEstado === 'valid') {
            result = result.filter((item) => item.estado !== false);
        } else if (selectedEstado === 'canceled') {
            result = result.filter((item) => item.estado === false);
        }

        // Cashier filter
        if (selectedEmisor !== 'all') {
            result = result.filter((item) => item.emisorNombre === selectedEmisor);
        }

        // Search filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((item) => {
                const fullCorrelative = `${item.tipoComprobantePago?.serie || ''}-${item.numero || ''}`.toLowerCase();
                const numero = (item.numero || '').toLowerCase();
                const cliente = (item.nombre || '').toLowerCase();
                const documento = (item.numeroDocumento || '').toLowerCase();
                const emisor = (item.emisorNombre || '').toLowerCase();

                return (
                    fullCorrelative.includes(q) ||
                    numero.includes(q) ||
                    cliente.includes(q) ||
                    documento.includes(q) ||
                    emisor.includes(q)
                );
            });
        }

        // Sorting
        result.sort((a, b) => {
            const montoA = Number(a.monto) || 0;
            const montoB = Number(b.monto) || 0;
            const fechaA = new Date(a.createdAt).getTime();
            const fechaB = new Date(b.createdAt).getTime();

            if (selectedOrden === 'monto-desc') return montoB - montoA;
            if (selectedOrden === 'monto-asc') return montoA - montoB;
            if (selectedOrden === 'fecha-desc') return fechaB - fechaA;
            if (selectedOrden === 'fecha-asc') return fechaA - fechaB;
            return 0;
        });

        return result;
    }, [periodFilteredItems, selectedTipo, selectedEstado, selectedEmisor, searchQuery, selectedOrden]);

    // Pagination calculations
    const totalPages = Math.ceil(filteredAndSortedItems.length / rowsPerPage) || 1;

    useEffect(() => {
        if (page > totalPages) {
            setPage(1);
        }
    }, [page, totalPages]);

    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filteredAndSortedItems.slice(start, start + rowsPerPage);
    }, [filteredAndSortedItems, page, rowsPerPage]);

    // Modal inspection handler
    const handleInspect = useCallback((item: ComprobanteItem) => {
        setSelectedItem(item);
        setIsOpen(true);
    }, []);

    // Copy to clipboard helper
    const handleCopy = useCallback((text: string, fieldKey: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(fieldKey);
        setTimeout(() => setCopiedField(null), 2000);
    }, []);

    // Export current filtered view to CSV
    const handleExportCsv = useCallback(() => {
        if (filteredAndSortedItems.length === 0) return;

        const headers = [
            'ID',
            'Serie-Correlativo',
            'Tipo',
            'Cliente',
            'Documento',
            'Cajero Emisor',
            'Fecha Emision',
            'Estado',
            'Importe (PEN)',
        ];

        const rows = filteredAndSortedItems.map((item) => {
            const serie = item.tipoComprobantePago?.serie || 'T001';
            const correlativo = `${serie}-${item.numero || '000000'}`;
            const tipo = item.tipoComprobantePago?.nombre || 'Comprobante';
            const cliente = (item.nombre || 'Cliente General').replace(/"/g, '""');
            const doc = item.numeroDocumento || '-';
            const emisor = (item.emisorNombre || 'Sistema').replace(/"/g, '""');
            const fecha = formatDate(item.createdAt);
            const estado = item.estado !== false ? 'Valido' : 'Anulado';
            const monto = (Number(item.monto) || 0).toFixed(2);

            return [
                item.id,
                `"${correlativo}"`,
                `"${tipo}"`,
                `"${cliente}"`,
                `"${doc}"`,
                `"${emisor}"`,
                `"${fecha}"`,
                estado,
                monto,
            ].join(',');
        });

        const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const dateStamp = new Date().toISOString().slice(0, 10);
        link.href = url;
        link.setAttribute('download', `comprobantes-sol-del-oriente-${dateStamp}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, [filteredAndSortedItems, formatDate]);

    // Active filters flag
    const hasActiveFilters =
        searchQuery !== '' ||
        selectedTipo !== 'all' ||
        selectedEstado !== 'all' ||
        selectedPeriodo !== 'all' ||
        selectedEmisor !== 'all' ||
        selectedOrden !== 'fecha-desc';

    const resetAllFilters = useCallback(() => {
        setSearchQuery('');
        setSelectedTipo('all');
        setSelectedEstado('all');
        setSelectedPeriodo('all');
        setSelectedEmisor('all');
        setSelectedOrden('fecha-desc');
        setPage(1);
    }, []);

    // Voucher visual badge resolver (light semantic pairs >= 4.5:1)
    const getVoucherBadge = (nombreTipo: string) => {
        const lower = (nombreTipo || '').toLowerCase();
        if (lower.includes('ticket')) {
            return {
                label: 'Ticket',
                badgeClass: 'bg-emerald-50 text-emerald-950 border-emerald-200',
                dotClass: 'bg-emerald-600',
            };
        }
        if (lower.includes('boleta')) {
            return {
                label: 'Boleta',
                badgeClass: 'bg-sky-50 text-sky-950 border-sky-200',
                dotClass: 'bg-sky-600',
            };
        }
        if (lower.includes('factura')) {
            return {
                label: 'Factura',
                badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
                dotClass: 'bg-amber-600',
            };
        }
        return {
            label: nombreTipo || 'Comprobante',
            badgeClass: 'bg-zinc-100 text-zinc-800 border-zinc-200',
            dotClass: 'bg-zinc-500',
        };
    };

    const filterMenuButtonClass = (isActive?: boolean) =>
        cn(
            'h-9 border bg-white hover:bg-zinc-50 font-medium text-xs rounded-md px-3 transition-colors inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 cursor-pointer',
            isActive
                ? 'border-zinc-900 text-zinc-950'
                : 'border-zinc-300 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950'
        );

    return (
        <div className="light-form w-full space-y-6 pb-8">
            {/* 1. Header: Page Title and Actions */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                        Comprobantes de Pago
                    </h1>
                    <p className="mt-1 text-sm text-zinc-600 max-w-2xl">
                        Control y trazabilidad de tickets, boletas y facturas emitidas en recepción, tienda y servicios adicionales.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={resetAllFilters}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors shrink-0 cursor-pointer"
                        >
                            <ArrowPathIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                            <span>Restablecer</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={handleExportCsv}
                        disabled={filteredAndSortedItems.length === 0}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-900 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <ArrowDownTrayIcon className="size-3.5 text-zinc-600" aria-hidden="true" />
                        <span>Exportar CSV</span>
                    </button>

                    <Link
                        href="/dashboard/caja"
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-900 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors shrink-0"
                    >
                        <BanknotesIcon className="size-3.5 text-zinc-600" aria-hidden="true" />
                        <span>Ver caja</span>
                    </Link>
                </div>
            </header>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines, Interactive Filter Tabs) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200">
                {/* Metric 1: Recaudación Neta Válida (Lead Figure) */}
                <button
                    type="button"
                    aria-pressed={selectedTipo === 'all'}
                    onClick={() => {
                        setSelectedTipo('all');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left flex flex-col justify-between border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        selectedTipo === 'all'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <div className="flex items-center justify-between gap-2 w-full">
                        <span
                            className={cn(
                                'text-xs font-medium',
                                selectedTipo === 'all' ? 'text-zinc-950' : 'text-zinc-600'
                            )}
                        >
                            Recaudación neta válida
                        </span>
                        <span className="text-xs font-medium text-emerald-950 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded tabular-nums shrink-0">
                            {stats.validityRate}%
                        </span>
                    </div>
                    <div className="mt-2">
                        <span className="text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                            {formatPrice(stats.totalMontoValido)}
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        <span className="font-medium text-zinc-950">{stats.validCount}</span> válidos
                        <span className="mx-1.5 text-zinc-300" aria-hidden="true">·</span>
                        <span>{stats.canceledCount} anulados</span>
                    </p>
                </button>

                {/* Metric 2: Tickets */}
                <button
                    type="button"
                    aria-pressed={selectedTipo === 'ticket'}
                    onClick={() => {
                        setSelectedTipo(selectedTipo === 'ticket' ? 'all' : 'ticket');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left flex flex-col justify-between border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        selectedTipo === 'ticket'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium block',
                            selectedTipo === 'ticket' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Tickets de recepción
                    </span>
                    <div className="mt-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                            {formatPrice(stats.ticketsMonto)}
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums truncate w-full">
                        <span className="font-medium text-zinc-950">{stats.ticketsCount}</span> ({stats.ticketsShare}%)
                        <span className="mx-1.5 text-zinc-300" aria-hidden="true">·</span>
                        <span>Últ. {stats.lastTicketCorrelativo}</span>
                    </p>
                </button>

                {/* Metric 3: Boletas */}
                <button
                    type="button"
                    aria-pressed={selectedTipo === 'boleta'}
                    onClick={() => {
                        setSelectedTipo(selectedTipo === 'boleta' ? 'all' : 'boleta');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left flex flex-col justify-between border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        selectedTipo === 'boleta'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium block',
                            selectedTipo === 'boleta' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Boletas de venta
                    </span>
                    <div className="mt-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                            {formatPrice(stats.boletasMonto)}
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums truncate w-full">
                        <span className="font-medium text-zinc-950">{stats.boletasCount}</span> ({stats.boletasShare}%)
                        <span className="mx-1.5 text-zinc-300" aria-hidden="true">·</span>
                        <span>Últ. {stats.lastBoletaCorrelativo}</span>
                    </p>
                </button>

                {/* Metric 4: Facturas */}
                <button
                    type="button"
                    aria-pressed={selectedTipo === 'factura'}
                    onClick={() => {
                        setSelectedTipo(selectedTipo === 'factura' ? 'all' : 'factura');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left flex flex-col justify-between border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        selectedTipo === 'factura'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium block',
                            selectedTipo === 'factura' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Facturas comerciales
                    </span>
                    <div className="mt-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                            {formatPrice(stats.facturasMonto)}
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums truncate w-full">
                        <span className="font-medium text-zinc-950">{stats.facturasCount}</span> ({stats.facturasShare}%)
                        <span className="mx-1.5 text-zinc-300" aria-hidden="true">·</span>
                        <span>Últ. {stats.lastFacturaCorrelativo}</span>
                    </p>
                </button>
            </div>

            {/* 3. Search & Compound Filters Toolbar */}
            <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
                {/* Search Bar */}
                <div className="relative flex-1 min-w-60 max-w-md">
                    <MagnifyingGlassIcon
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                        aria-hidden="true"
                    />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        aria-label="Buscar comprobantes por serie, número, cliente, DNI o RUC"
                        placeholder="Buscar serie, número, cliente, DNI o RUC..."
                        className="w-full h-9 pl-9 pr-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 rounded-md text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setPage(1);
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                            aria-label="Limpiar búsqueda"
                        >
                            <XMarkIcon className="size-4" aria-hidden="true" />
                        </button>
                    )}
                </div>

                {/* Filter Menus Cluster */}
                <div className="flex flex-wrap items-center gap-2">
                    {/* Document Type Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className={filterMenuButtonClass(selectedTipo !== 'all')}
                            aria-label="Filtrar por tipo de comprobante"
                        >
                            <FunnelIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                            <span>
                                {selectedTipo === 'all'
                                    ? 'Todos los tipos'
                                    : selectedTipo === 'ticket'
                                        ? 'Tickets'
                                        : selectedTipo === 'boleta'
                                            ? 'Boletas'
                                            : 'Facturas'}
                            </span>
                            <ChevronDownIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[210px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                        >
                            {[
                                { id: 'all', label: `Todos los tipos (${stats.totalCount})` },
                                { id: 'ticket', label: `Tickets (${stats.ticketsCount})` },
                                { id: 'boleta', label: `Boletas (${stats.boletasCount})` },
                                { id: 'factura', label: `Facturas (${stats.facturasCount})` },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedTipo(opt.id as TipoFilterKey);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer tabular-nums',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                selectedTipo === opt.id && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedTipo === opt.id && (
                                                <CheckCircleIcon className="size-4 text-zinc-950 shrink-0" aria-hidden="true" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Status Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className={filterMenuButtonClass(selectedEstado !== 'all')}
                            aria-label="Filtrar por estado"
                        >
                            <span>
                                {selectedEstado === 'all'
                                    ? 'Todos los estados'
                                    : selectedEstado === 'valid'
                                        ? 'Solo válidos'
                                        : 'Solo anulados'}
                            </span>
                            <ChevronDownIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[200px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                        >
                            {[
                                { id: 'all', label: `Todos los estados (${stats.totalCount})` },
                                { id: 'valid', label: `Solo válidos (${stats.validCount})` },
                                { id: 'canceled', label: `Solo anulados (${stats.canceledCount})` },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedEstado(opt.id as EstadoFilterKey);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer tabular-nums',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                selectedEstado === opt.id && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedEstado === opt.id && (
                                                <CheckCircleIcon className="size-4 text-zinc-950 shrink-0" aria-hidden="true" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Period Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className={filterMenuButtonClass(selectedPeriodo !== 'all')}
                            aria-label="Filtrar por periodo"
                        >
                            <CalendarDaysIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                            <span>
                                {selectedPeriodo === 'all'
                                    ? 'Todo el tiempo'
                                    : selectedPeriodo === 'today'
                                        ? 'Hoy'
                                        : selectedPeriodo === '7d'
                                            ? 'Últimos 7 días'
                                            : 'Este mes'}
                            </span>
                            <ChevronDownIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[180px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                        >
                            {[
                                { id: 'all', label: 'Todo el tiempo' },
                                { id: 'today', label: 'Hoy' },
                                { id: '7d', label: 'Últimos 7 días' },
                                { id: 'month', label: 'Este mes' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedPeriodo(opt.id as PeriodoFilterKey);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                selectedPeriodo === opt.id && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedPeriodo === opt.id && (
                                                <CheckCircleIcon className="size-4 text-zinc-950 shrink-0" aria-hidden="true" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Sorting Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className={filterMenuButtonClass(selectedOrden !== 'fecha-desc')}
                            aria-label="Criterio de ordenación"
                        >
                            <span>
                                {selectedOrden === 'fecha-desc'
                                    ? 'Más reciente'
                                    : selectedOrden === 'fecha-asc'
                                        ? 'Más antiguo'
                                        : selectedOrden === 'monto-desc'
                                            ? 'Mayor importe'
                                            : 'Menor importe'}
                            </span>
                            <ChevronDownIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[180px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                        >
                            {[
                                { id: 'fecha-desc', label: 'Más reciente' },
                                { id: 'fecha-asc', label: 'Más antiguo' },
                                { id: 'monto-desc', label: 'Mayor importe' },
                                { id: 'monto-asc', label: 'Menor importe' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedOrden(opt.id as OrdenamientoKey);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                selectedOrden === opt.id && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedOrden === opt.id && (
                                                <CheckCircleIcon className="size-4 text-zinc-950 shrink-0" aria-hidden="true" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Cashier Menu (if > 1) */}
                    {emisoresList.length > 1 && (
                        <Menu as="div" className="relative inline-block text-left">
                            <MenuButton
                                className={cn(filterMenuButtonClass(selectedEmisor !== 'all'), 'max-w-[180px]')}
                                aria-label="Filtrar por cajero"
                            >
                                <UserIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                                <span className="truncate">
                                    {selectedEmisor === 'all' ? 'Todos los cajeros' : selectedEmisor}
                                </span>
                                <ChevronDownIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                            </MenuButton>

                            <MenuItems
                                transition
                                anchor={{ to: 'bottom start', gap: 4 }}
                                className="z-50 min-w-[200px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                            >
                                <MenuItem>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedEmisor('all');
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                selectedEmisor === 'all' && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>Todos los cajeros</span>
                                            {selectedEmisor === 'all' && (
                                                <CheckCircleIcon className="size-4 text-zinc-950 shrink-0" aria-hidden="true" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                                {emisoresList.map((emisor) => (
                                    <MenuItem key={emisor}>
                                        {({ focus }) => (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setSelectedEmisor(emisor);
                                                    setPage(1);
                                                }}
                                                className={cn(
                                                    'w-full text-left flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer',
                                                    focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                    selectedEmisor === emisor && 'font-semibold text-zinc-950'
                                                )}
                                            >
                                                <span className="truncate">{emisor}</span>
                                                {selectedEmisor === emisor && (
                                                    <CheckCircleIcon className="size-4 text-zinc-950 shrink-0" aria-hidden="true" />
                                                )}
                                            </button>
                                        )}
                                    </MenuItem>
                                ))}
                            </MenuItems>
                        </Menu>
                    )}

                    {/* Count Readout */}
                    <span className="px-1.5 text-xs text-zinc-600 tabular-nums">
                        {filteredAndSortedItems.length} {filteredAndSortedItems.length === 1 ? 'registro' : 'registros'}
                    </span>
                </div>
            </div>

            {/* 4. Main Operational Data Table */}
            <div className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-zinc-200 text-zinc-600 text-xs font-medium">
                                <th className="py-3 px-4 font-medium">Comprobante</th>
                                <th className="py-3 px-4 font-medium">Tipo</th>
                                <th className="py-3 px-4 font-medium">Cliente / Documento</th>
                                <th className="py-3 px-4 font-medium">Emisor / Cajero</th>
                                <th className="py-3 px-4 font-medium">Fecha de emisión</th>
                                <th className="py-3 px-4 font-medium text-right">Importe</th>
                                <th className="py-3 px-4 font-medium">Estado</th>
                                <th className="py-3 px-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-zinc-100 text-sm">
                            {paginatedItems.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-14 px-4 text-center space-y-2">
                                        <ReceiptPercentIcon className="size-7 mx-auto text-zinc-400" aria-hidden="true" />
                                        <p className="text-sm font-semibold text-zinc-950">
                                            No se encontraron comprobantes
                                        </p>
                                        <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                                            No hay registros que coincidan con la búsqueda o los filtros seleccionados.
                                        </p>
                                        {hasActiveFilters && (
                                            <button
                                                type="button"
                                                onClick={resetAllFilters}
                                                className="mt-2 inline-flex h-8 items-center gap-1.5 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-900 text-xs font-medium transition-colors cursor-pointer"
                                            >
                                                <ArrowPathIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                <span>Restablecer filtros</span>
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ) : (
                                paginatedItems.map((item) => {
                                    const serie = item.tipoComprobantePago?.serie || 'T001';
                                    const numero = item.numero || '000000000';
                                    const fullCorrelative = `${serie}-${numero}`;
                                    const isValido = item.estado !== false;
                                    const badgeConfig = getVoucherBadge(item.tipoComprobantePago?.nombre);
                                    const isCopied = copiedField === 'row-' + item.id;

                                    return (
                                        <tr key={item.id} className="hover:bg-zinc-50/80 transition-colors">
                                            {/* 1. Comprobante */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-sm font-semibold text-zinc-950 tabular-nums shrink-0">
                                                        {fullCorrelative}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(fullCorrelative, 'row-' + item.id)}
                                                        title="Copiar correlativo"
                                                        aria-label={`Copiar correlativo ${fullCorrelative}`}
                                                        className="p-1 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                                    >
                                                        {isCopied ? (
                                                            <ClipboardDocumentCheckIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="size-3.5" aria-hidden="true" />
                                                        )}
                                                    </button>
                                                </div>
                                                <span className="text-xs text-zinc-600 tabular-nums block mt-0.5">
                                                    ID #{item.id}
                                                </span>
                                            </td>

                                            {/* 2. Tipo */}
                                            <td className="py-3.5 px-4 align-top">
                                                <span
                                                    className={cn(
                                                        'inline-flex flex-none whitespace-nowrap items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium border',
                                                        badgeConfig.badgeClass
                                                    )}
                                                >
                                                    <span className={cn('size-1.5 rounded-full', badgeConfig.dotClass)} aria-hidden="true" />
                                                    <span>{badgeConfig.label}</span>
                                                </span>
                                            </td>

                                            {/* 3. Cliente / Documento */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="space-y-0.5 min-w-[180px] max-w-60">
                                                    <div className="text-sm font-medium text-zinc-950 truncate">
                                                        {item.nombre || 'Cliente General'}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-xs text-zinc-600 tabular-nums">
                                                        <span>
                                                            {item.numeroDocumento ? `DOC ${item.numeroDocumento}` : 'Sin documento'}
                                                        </span>
                                                        {item.telefono && (
                                                            <span className="text-zinc-600">
                                                                · {item.telefono}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 4. Emisor / Cajero */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="flex items-center gap-1.5 text-xs text-zinc-700">
                                                    <UserIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                                                    <span className="truncate max-w-[150px]">{item.emisorNombre}</span>
                                                </div>
                                            </td>

                                            {/* 5. Fecha de Emisión */}
                                            <td className="py-3.5 px-4 align-top">
                                                <span className="text-xs text-zinc-700 tabular-nums whitespace-nowrap">
                                                    {formatDate(item.createdAt)}
                                                </span>
                                            </td>

                                            {/* 6. Importe */}
                                            <td className="py-3.5 px-4 align-top text-right">
                                                <span
                                                    className={cn(
                                                        'text-sm font-semibold tabular-nums tracking-tight block whitespace-nowrap',
                                                        isValido ? 'text-zinc-950' : 'text-zinc-500 line-through'
                                                    )}
                                                >
                                                    {formatPrice(Number(item.monto) || 0)}
                                                </span>
                                            </td>

                                            {/* 7. Estado */}
                                            <td className="py-3.5 px-4 align-top">
                                                <span
                                                    className={cn(
                                                        'inline-flex flex-none whitespace-nowrap items-center gap-1 px-2 py-0.5 rounded text-xs font-medium border',
                                                        isValido
                                                            ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                                            : 'bg-rose-50 text-rose-950 border-rose-200'
                                                    )}
                                                >
                                                    {isValido ? (
                                                        <>
                                                            <CheckCircleIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                                                            <span>Válido</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <XCircleIcon className="size-3.5 text-rose-700" aria-hidden="true" />
                                                            <span>Anulado</span>
                                                        </>
                                                    )}
                                                </span>
                                            </td>

                                            {/* 8. Acciones */}
                                            <td className="py-3.5 px-4 align-top text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {item.telefono ? (
                                                        <a
                                                            href={`tel:${item.telefono}`}
                                                            title={`Llamar a ${item.telefono}`}
                                                            aria-label={`Llamar a ${item.telefono}`}
                                                            className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 hover:border-zinc-400 transition-colors inline-flex items-center justify-center"
                                                        >
                                                            <PhoneIcon className="size-3.5" aria-hidden="true" />
                                                        </a>
                                                    ) : null}

                                                    <button
                                                        type="button"
                                                        onClick={() => handleInspect(item)}
                                                        title="Ver detalle del comprobante"
                                                        className="h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-900 font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                                    >
                                                        <EyeIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                        <span>Detalle</span>
                                                    </button>

                                                    <a
                                                        href={`/dashboard/comprobante/${item.id}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title="Abrir vista de impresión"
                                                        aria-label={`Abrir comprobante ${fullCorrelative} para imprimir`}
                                                        className="size-8 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-600 hover:text-zinc-950 transition-colors inline-flex items-center justify-center"
                                                    >
                                                        <ArrowTopRightOnSquareIcon className="size-3.5" aria-hidden="true" />
                                                    </a>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Table Footer with Pagination */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-zinc-50/70 border-t border-zinc-200 text-xs text-zinc-600">
                    <div className="flex items-center gap-2">
                        <label htmlFor="comprobantes-rows" className="text-zinc-600">
                            Mostrar
                        </label>
                        <select
                            id="comprobantes-rows"
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                            className="h-8 bg-white border border-zinc-300 rounded-md px-2 text-zinc-900 text-xs focus:outline-none focus:border-zinc-900 cursor-pointer tabular-nums"
                        >
                            <option value={10}>10</option>
                            <option value={15}>15</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                        <span className="tabular-nums ml-2 text-zinc-600">
                            {filteredAndSortedItems.length > 0
                                ? `${(page - 1) * rowsPerPage + 1}-${Math.min(page * rowsPerPage, filteredAndSortedItems.length)} de ${filteredAndSortedItems.length}`
                                : '0 de 0'}
                        </span>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={page === 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center cursor-pointer"
                                aria-label="Página anterior"
                            >
                                <ChevronLeftIcon className="size-4" aria-hidden="true" />
                            </button>

                            <div className="flex items-center gap-1 px-2 text-xs tabular-nums text-zinc-800 font-medium">
                                <span>{page}</span>
                                <span className="text-zinc-400">/</span>
                                <span>{totalPages}</span>
                            </div>

                            <button
                                type="button"
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center cursor-pointer"
                                aria-label="Página siguiente"
                            >
                                <ChevronRightIcon className="size-4" aria-hidden="true" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* 5. Voucher Full Statement / Inspección Dialog */}
            <Dialog
                open={isOpen}
                onClose={() => setIsOpen(false)}
                className="relative z-50"
            >
                <div className="fixed inset-0 bg-zinc-950/40 transition-opacity" />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel
                        className="w-full max-w-2xl transform overflow-hidden rounded-lg bg-white border border-zinc-200 p-5 sm:p-6 text-left align-middle shadow-xl" // taste-skill-ignore
                    >
                        {selectedItem && (() => {
                            const serie = selectedItem.tipoComprobantePago?.serie || 'T001';
                            const numero = selectedItem.numero || '000000000';
                            const fullCorrelative = `${serie}-${numero}`;
                            const isValido = selectedItem.estado !== false;
                            const badgeConfig = getVoucherBadge(selectedItem.tipoComprobantePago?.nombre);

                            return (
                                <div className="space-y-5">
                                    {/* Dialog Header */}
                                    <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200">
                                        <div>
                                            <div className="flex items-center gap-2 text-xs mb-1.5">
                                                <span
                                                    className={cn(
                                                        'px-2 py-0.5 rounded text-xs font-medium border',
                                                        isValido
                                                            ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                                            : 'bg-rose-50 text-rose-950 border-rose-200'
                                                    )}
                                                >
                                                    {isValido ? 'Válido' : 'Anulado'}
                                                </span>
                                                <span className="text-zinc-600 text-xs tabular-nums">
                                                    ID #{selectedItem.id}
                                                </span>
                                            </div>
                                            <DialogTitle as="h2" className="text-xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                                                Comprobante {fullCorrelative}
                                            </DialogTitle>
                                            <p className="text-xs text-zinc-600 mt-1">
                                                {badgeConfig.label} · Hotel Sol del Oriente · Detalle de emisión
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setIsOpen(false)}
                                            className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                            aria-label="Cerrar modal"
                                        >
                                            <XMarkIcon className="size-5" aria-hidden="true" />
                                        </button>
                                    </div>

                                    {/* Financial Breakdown (3 Hairline Columns) */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 border border-zinc-200 rounded-md bg-zinc-50 text-xs">
                                        <div className="p-3.5 flex flex-col justify-between min-w-0">
                                            <span className="text-xs font-medium text-zinc-600">Importe total</span>
                                            <span
                                                className={cn(
                                                    'text-lg font-semibold mt-1 tabular-nums',
                                                    isValido ? 'text-zinc-950' : 'text-zinc-500 line-through'
                                                )}
                                            >
                                                {formatPrice(Number(selectedItem.monto) || 0)}
                                            </span>
                                            <span className="text-xs text-zinc-600 mt-1">
                                                Moneda: PEN (Soles)
                                            </span>
                                        </div>

                                        <div className="p-3.5 flex flex-col justify-between min-w-0">
                                            <span className="text-xs font-medium text-zinc-600">Tipo de comprobante</span>
                                            <span className="text-lg font-semibold text-zinc-950 mt-1">
                                                {badgeConfig.label}
                                            </span>
                                            <span className="text-xs text-zinc-600 mt-1 tabular-nums">
                                                Serie: {serie}
                                            </span>
                                        </div>

                                        <div className="p-3.5 flex flex-col justify-between min-w-0">
                                            <span className="text-xs font-medium text-zinc-600">Estado de validez</span>
                                            <span
                                                className={cn(
                                                    'text-lg font-semibold mt-1',
                                                    isValido ? 'text-emerald-800' : 'text-rose-800'
                                                )}
                                            >
                                                {isValido ? 'Activo' : 'Anulado'}
                                            </span>
                                            <span className="text-xs text-zinc-600 mt-1">
                                                {isValido ? 'Computa en ingresos' : 'Excluido de caja'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Client & Emission Parameters Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                        {/* Client Data */}
                                        <div className="p-4 rounded-md border border-zinc-200 bg-white space-y-2.5">
                                            <span className="text-xs font-semibold text-zinc-950 block border-b border-zinc-200 pb-2">
                                                Datos del cliente
                                            </span>
                                            <div>
                                                <span className="text-zinc-600 block">Razón social / Nombre</span>
                                                <span className="text-sm text-zinc-950 font-medium block mt-0.5">
                                                    {selectedItem.nombre || 'Cliente General'}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                                <div>
                                                    <span className="text-zinc-600 block">Documento (DNI / RUC)</span>
                                                    <span className="text-sm text-zinc-900 tabular-nums block mt-0.5">
                                                        {selectedItem.numeroDocumento || 'Sin documento'}
                                                    </span>
                                                </div>
                                                {selectedItem.numeroDocumento && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(selectedItem.numeroDocumento!, 'modal-doc')}
                                                        className="p-1.5 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                                        title="Copiar documento"
                                                        aria-label="Copiar documento"
                                                    >
                                                        {copiedField === 'modal-doc' ? (
                                                            <CheckCircleIcon className="size-4 text-emerald-700" aria-hidden="true" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="size-4" aria-hidden="true" />
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                            {selectedItem.telefono && (
                                                <div>
                                                    <span className="text-zinc-600 block">Teléfono</span>
                                                    <span className="text-sm text-zinc-900 tabular-nums block mt-0.5">{selectedItem.telefono}</span>
                                                </div>
                                            )}
                                            {selectedItem.direccion && (
                                                <div>
                                                    <span className="text-zinc-600 block">Dirección fiscal</span>
                                                    <span className="text-sm text-zinc-900 block mt-0.5">{selectedItem.direccion}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Emission Parameters */}
                                        <div className="p-4 rounded-md border border-zinc-200 bg-white space-y-2.5">
                                            <span className="text-xs font-semibold text-zinc-950 block border-b border-zinc-200 pb-2">
                                                Parámetros de emisión
                                            </span>
                                            <div>
                                                <span className="text-zinc-600 block">Fecha y hora de emisión</span>
                                                <span className="text-sm text-zinc-900 tabular-nums block mt-0.5">
                                                    {formatDate(selectedItem.createdAt)}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-zinc-600 block">Cajero / Emisor</span>
                                                <span className="text-sm text-zinc-900 block mt-0.5">{selectedItem.emisorNombre}</span>
                                            </div>
                                            <div>
                                                <span className="text-zinc-600 block">Correlativo fiscal</span>
                                                <div className="flex items-center justify-between gap-2 mt-0.5">
                                                    <span className="text-sm font-medium text-zinc-950 tabular-nums">{fullCorrelative}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(fullCorrelative, 'modal-correlative')}
                                                        className="p-1.5 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                                        title="Copiar correlativo"
                                                        aria-label="Copiar correlativo"
                                                    >
                                                        {copiedField === 'modal-correlative' ? (
                                                            <CheckCircleIcon className="size-4 text-emerald-700" aria-hidden="true" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="size-4" aria-hidden="true" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            {selectedItem.tipoComprobantePago?.nombreSunat && (
                                                <div className="pt-2 border-t border-zinc-200">
                                                    <span className="text-zinc-600 block">Catálogo SUNAT</span>
                                                    <span className="text-xs text-zinc-800 block mt-0.5">
                                                        {selectedItem.tipoComprobantePago.nombreSunat}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Dialog Footer Actions */}
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-zinc-200">
                                        <a
                                            href={`/dashboard/comprobante/${selectedItem.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full sm:w-auto h-9 px-3.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5"
                                        >
                                            <ArrowTopRightOnSquareIcon className="size-4 text-white" aria-hidden="true" />
                                            <span>Abrir comprobante para imprimir</span>
                                        </a>

                                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                            {selectedItem.telefono && (
                                                <a
                                                    href={`tel:${selectedItem.telefono}`}
                                                    className="h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                                                >
                                                    <PhoneIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                    <span>Llamar</span>
                                                </a>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => setIsOpen(false)}
                                                className="h-9 px-3.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                                            >
                                                Cerrar
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })()}
                    </DialogPanel>
                </div>
            </Dialog>
        </div>
    );
}

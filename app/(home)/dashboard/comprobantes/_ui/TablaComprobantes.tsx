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
    BuildingOfficeIcon,
    CalendarDaysIcon,
    CheckCircleIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ClipboardDocumentCheckIcon,
    DocumentDuplicateIcon,
    DocumentTextIcon,
    EyeIcon,
    FunnelIcon,
    MagnifyingGlassIcon,
    PhoneIcon,
    ReceiptPercentIcon,
    TicketIcon,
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

    // Voucher visual badge resolver
    const getVoucherBadge = (nombreTipo: string) => {
        const lower = (nombreTipo || '').toLowerCase();
        if (lower.includes('ticket')) {
            return {
                label: 'Ticket',
                badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80',
                dotClass: 'bg-emerald-400',
                icon: TicketIcon,
            };
        }
        if (lower.includes('boleta')) {
            return {
                label: 'Boleta',
                badgeClass: 'bg-sky-950/70 text-sky-300 border-sky-800/80',
                dotClass: 'bg-sky-400',
                icon: DocumentTextIcon,
            };
        }
        if (lower.includes('factura')) {
            return {
                label: 'Factura',
                badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-800/80',
                dotClass: 'bg-amber-400',
                icon: BuildingOfficeIcon,
            };
        }
        return {
            label: nombreTipo || 'Comprobante',
            badgeClass: 'bg-stone-950/80 text-stone-300 border-stone-800',
            dotClass: 'bg-stone-400',
            icon: DocumentTextIcon,
        };
    };

    return (
        <div data-ui="comprobantes-ledger" className="w-full space-y-6 pb-12 font-sans">
            {/* 1. Header: Page Title and Scope */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Registro General de Comprobantes de Pago
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        Control y trazabilidad de tickets, boletas y facturas emitidas por recepción, tienda y servicios adicionales con balance fiscal consolidado.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={resetAllFilters}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors shrink-0 cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                            <span>Restablecer filtros</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={handleExportCsv}
                        disabled={filteredAndSortedItems.length === 0}
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-white text-xs font-medium transition-colors shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <ArrowDownTrayIcon className="w-3.5 h-3.5 text-stone-400" />
                        <span>Exportar CSV</span>
                    </button>

                    <Link
                        href="/dashboard/caja"
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-white text-xs font-medium transition-colors shrink-0"
                    >
                        <BanknotesIcon className="w-3.5 h-3.5 text-stone-400" />
                        <span>Ver Caja</span>
                    </Link>
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Recaudación Neta Válida */}
                <div
                    onClick={() => {
                        setSelectedTipo('all');
                        setPage(1);
                    }}
                    className={cn(
                        'bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between transition-colors cursor-pointer',
                        selectedTipo === 'all' && 'bg-stone-900 ring-1 ring-emerald-500/30'
                    )}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-stone-400">Recaudación neta válida</span>
                        <span className="text-[10px] font-medium text-emerald-400 bg-emerald-950/70 border border-emerald-800/80 px-1.5 py-0.5 rounded">
                            {stats.validityRate}% activos
                        </span>
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.totalMontoValido)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.validCount}</span> válidos • <span className="text-stone-400">{stats.canceledCount} anulados</span>
                        </p>
                    </div>
                </div>

                {/* Metric 2: Tickets */}
                <div
                    onClick={() => {
                        setSelectedTipo(selectedTipo === 'ticket' ? 'all' : 'ticket');
                        setPage(1);
                    }}
                    className={cn(
                        'bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between transition-colors cursor-pointer',
                        selectedTipo === 'ticket' && 'bg-stone-900 ring-1 ring-emerald-500/30'
                    )}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-stone-400">Tickets de recepción</span>
                        <TicketIcon className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-emerald-400 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.ticketsMonto)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.ticketsCount}</span> tickets ({stats.ticketsShare}%) • Últ. {stats.lastTicketCorrelativo}
                        </p>
                    </div>
                </div>

                {/* Metric 3: Boletas */}
                <div
                    onClick={() => {
                        setSelectedTipo(selectedTipo === 'boleta' ? 'all' : 'boleta');
                        setPage(1);
                    }}
                    className={cn(
                        'bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between transition-colors cursor-pointer',
                        selectedTipo === 'boleta' && 'bg-stone-900 ring-1 ring-sky-500/30'
                    )}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-stone-400">Boletas de venta</span>
                        <DocumentTextIcon className="w-4 h-4 text-sky-400" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-sky-400 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.boletasMonto)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.boletasCount}</span> boletas ({stats.boletasShare}%) • Últ. {stats.lastBoletaCorrelativo}
                        </p>
                    </div>
                </div>

                {/* Metric 4: Facturas */}
                <div
                    onClick={() => {
                        setSelectedTipo(selectedTipo === 'factura' ? 'all' : 'factura');
                        setPage(1);
                    }}
                    className={cn(
                        'bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between transition-colors cursor-pointer',
                        selectedTipo === 'factura' && 'bg-stone-900 ring-1 ring-amber-500/30'
                    )}
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-stone-400">Facturas comerciales</span>
                        <BuildingOfficeIcon className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-amber-400 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.facturasMonto)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.facturasCount}</span> facturas ({stats.facturasShare}%) • Últ. {stats.lastFacturaCorrelativo}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Search & Compound Filters Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Search Bar */}
                <div className="relative flex-1 min-w-60 max-w-md">
                    <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Buscar por serie, número, cliente, DNI o RUC..."
                        className="w-full h-9 pl-9 pr-8 bg-stone-900 border border-stone-800 hover:border-stone-700 focus:border-stone-600 rounded-lg text-xs text-stone-100 placeholder:text-stone-500 focus:outline-hidden transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setPage(1);
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                            aria-label="Limpiar búsqueda"
                        >
                            <XMarkIcon className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                {/* Filter Menus Cluster */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Document Type Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por tipo de comprobante"
                        >
                            <FunnelIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>
                                {selectedTipo === 'all'
                                    ? 'Todos los tipos'
                                    : selectedTipo === 'ticket'
                                        ? 'Tickets'
                                        : selectedTipo === 'boleta'
                                            ? 'Boletas'
                                            : 'Facturas'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[200px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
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
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedTipo === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedTipo === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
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
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por estado"
                        >
                            <span>
                                {selectedEstado === 'all'
                                    ? 'Todos los estados'
                                    : selectedEstado === 'valid'
                                        ? 'Solo válidos'
                                        : 'Solo anulados'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[190px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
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
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedEstado === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedEstado === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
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
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por periodo"
                        >
                            <CalendarDaysIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>
                                {selectedPeriodo === 'all'
                                    ? 'Todo el tiempo'
                                    : selectedPeriodo === 'today'
                                        ? 'Hoy'
                                        : selectedPeriodo === '7d'
                                            ? 'Últimos 7 días'
                                            : 'Este mes'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[170px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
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
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedPeriodo === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedPeriodo === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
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
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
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
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[180px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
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
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedOrden === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedOrden === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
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
                                className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer max-w-[170px]"
                                aria-label="Filtrar por cajero"
                            >
                                <UserIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                <span className="truncate">
                                    {selectedEmisor === 'all' ? 'Todos los cajeros' : selectedEmisor}
                                </span>
                                <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            </MenuButton>

                            <MenuItems
                                transition
                                anchor={{ to: 'bottom start', gap: 4 }}
                                className="z-50 min-w-[190px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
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
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedEmisor === 'all' && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>Todos los cajeros</span>
                                            {selectedEmisor === 'all' && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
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
                                                    'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                    focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                    selectedEmisor === emisor && 'font-semibold text-white'
                                                )}
                                            >
                                                <span className="truncate">{emisor}</span>
                                                {selectedEmisor === emisor && (
                                                    <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                                )}
                                            </button>
                                        )}
                                    </MenuItem>
                                ))}
                            </MenuItems>
                        </Menu>
                    )}

                    {/* Count tag */}
                    <div className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900/60 text-stone-400 text-xs font-medium inline-flex items-center tabular-nums">
                        {filteredAndSortedItems.length} registros
                    </div>
                </div>
            </div>

            {/* 4. Main Operational Data Table */}
            <div className="rounded-xl border border-stone-800 bg-stone-900/60 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b border-stone-800 bg-stone-950/90 text-stone-400 text-[11px] font-semibold">
                                <th className="py-3 px-4">Comprobante</th>
                                <th className="py-3 px-4">Tipo</th>
                                <th className="py-3 px-4">Cliente / Documento</th>
                                <th className="py-3 px-4">Emisor / Cajero</th>
                                <th className="py-3 px-4">Fecha de emisión</th>
                                <th className="py-3 px-4 text-right">Importe</th>
                                <th className="py-3 px-4">Estado</th>
                                <th className="py-3 px-4 text-right">Acciones</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-stone-800/60">
                            {paginatedItems.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-16 text-center text-stone-400 space-y-2">
                                        <ReceiptPercentIcon className="w-9 h-9 mx-auto text-stone-600 stroke-1" />
                                        <p className="text-sm font-semibold text-stone-200">
                                            No se encontraron comprobantes
                                        </p>
                                        <p className="text-xs text-stone-500 max-w-sm mx-auto">
                                            No hay registros que coincidan con los criterios de búsqueda o filtros seleccionados.
                                        </p>
                                        {hasActiveFilters && (
                                            <button
                                                type="button"
                                                onClick={resetAllFilters}
                                                className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                                            >
                                                <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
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
                                        <tr key={item.id} className="hover:bg-stone-800/30 transition-colors">
                                            {/* 1. Comprobante */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-mono text-sm font-bold text-stone-100 bg-stone-950 px-2 py-0.5 rounded border border-stone-800 shrink-0">
                                                        {fullCorrelative}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(fullCorrelative, 'row-' + item.id)}
                                                        title="Copiar correlativo"
                                                        className="p-1 rounded text-stone-500 hover:text-stone-200 transition-colors cursor-pointer"
                                                    >
                                                        {isCopied ? (
                                                            <ClipboardDocumentCheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                                <span className="text-[11px] text-stone-500 font-mono block mt-0.5">
                                                    ID #{item.id}
                                                </span>
                                            </td>

                                            {/* 2. Tipo */}
                                            <td className="py-3.5 px-4 align-top">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold border',
                                                        badgeConfig.badgeClass
                                                    )}
                                                >
                                                    <span className={cn('size-1.5 rounded-full', badgeConfig.dotClass)} />
                                                    <span>{badgeConfig.label}</span>
                                                </span>
                                            </td>

                                            {/* 3. Cliente / Documento */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="space-y-0.5 min-w-[180px] max-w-60">
                                                    <div className="font-medium text-stone-100 truncate">
                                                        {item.nombre || 'Cliente General'}
                                                    </div>
                                                    <div className="flex items-center gap-2 text-[11px] text-stone-400">
                                                        <span className="font-mono">
                                                            {item.numeroDocumento ? `DOC: ${item.numeroDocumento}` : 'S/N'}
                                                        </span>
                                                        {item.telefono && (
                                                            <span className="text-stone-500 font-mono">
                                                                • {item.telefono}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 4. Emisor / Cajero */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="flex items-center gap-1.5 text-xs text-stone-300">
                                                    <UserIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                                    <span className="truncate max-w-[140px]">{item.emisorNombre}</span>
                                                </div>
                                            </td>

                                            {/* 5. Fecha de Emisión */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="space-y-0.5 text-stone-300">
                                                    <div className="flex items-center gap-1.5 text-xs tabular-nums font-mono">
                                                        <CalendarDaysIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                                        <span>{formatDate(item.createdAt)}</span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 6. Importe */}
                                            <td className="py-3.5 px-4 align-top text-right">
                                                <span
                                                    className={cn(
                                                        'text-base font-bold tabular-nums font-mono tracking-tight block',
                                                        isValido ? 'text-white' : 'text-stone-500 line-through'
                                                    )}
                                                >
                                                    {formatPrice(Number(item.monto) || 0)}
                                                </span>
                                            </td>

                                            {/* 7. Estado */}
                                            <td className="py-3.5 px-4 align-top">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold border',
                                                        isValido
                                                            ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80'
                                                            : 'bg-rose-950/70 text-rose-300 border-rose-800/80'
                                                    )}
                                                >
                                                    {isValido ? (
                                                        <>
                                                            <CheckCircleIcon className="w-3 h-3 text-emerald-400" />
                                                            <span>Válido</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <XCircleIcon className="w-3 h-3 text-rose-400" />
                                                            <span>Anulado</span>
                                                        </>
                                                    )}
                                                </span>
                                            </td>

                                            {/* 8. Acciones */}
                                            <td className="py-3.5 px-4 align-top text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {/* Call phone directly if available */}
                                                    {item.telefono ? (
                                                        <a
                                                            href={`tel:${item.telefono}`}
                                                            title={`Llamar a ${item.telefono}`}
                                                            className="p-1.5 rounded-lg border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-100 hover:border-stone-700 transition-colors"
                                                        >
                                                            <PhoneIcon className="w-4 h-4" />
                                                        </a>
                                                    ) : null}

                                                    {/* Inspect Full Statement Modal */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleInspect(item)}
                                                        title="Ver liquidación y detalles del comprobante"
                                                        className="px-2 py-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                                    >
                                                        <EyeIcon className="w-3.5 h-3.5 text-stone-400" />
                                                        <span>Detalle</span>
                                                    </button>

                                                    {/* Open Voucher In New Tab */}
                                                    <a
                                                        href={`/dashboard/comprobante/${item.id}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title="Abrir vista de impresión de comprobante"
                                                        className="p-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white transition-colors inline-flex items-center"
                                                    >
                                                        <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5 text-stone-400" />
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
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-stone-950/80 border-t border-stone-800 text-xs text-stone-400">
                    <div className="flex items-center gap-2">
                        <span>Mostrar:</span>
                        <select
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                            className="bg-stone-900 border border-stone-800 rounded px-2 py-1 text-stone-200 text-xs focus:outline-hidden cursor-pointer"
                        >
                            <option value={10}>10</option>
                            <option value={15}>15</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                        <span className="tabular-nums ml-2">
                            {filteredAndSortedItems.length > 0
                                ? `${(page - 1) * rowsPerPage + 1} - ${Math.min(page * rowsPerPage, filteredAndSortedItems.length)} de ${filteredAndSortedItems.length}`
                                : '0 de 0'}
                        </span>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={page === 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="p-1 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                aria-label="Página anterior"
                            >
                                <ChevronLeftIcon className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-1 px-1 text-xs tabular-nums font-mono text-stone-300">
                                <span>{page}</span>
                                <span className="text-stone-600">/</span>
                                <span>{totalPages}</span>
                            </div>

                            <button
                                type="button"
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="p-1 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                aria-label="Página siguiente"
                            >
                                <ChevronRightIcon className="w-4 h-4" />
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
                <div className="fixed inset-0 bg-black/80 transition-opacity" />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel className="w-full max-w-2xl transform overflow-hidden rounded-xl bg-stone-950 border border-stone-800 p-5 sm:p-6 text-left align-middle shadow-2xl">
                        {selectedItem && (() => {
                            const serie = selectedItem.tipoComprobantePago?.serie || 'T001';
                            const numero = selectedItem.numero || '000000000';
                            const fullCorrelative = `${serie}-${numero}`;
                            const isValido = selectedItem.estado !== false;
                            const badgeConfig = getVoucherBadge(selectedItem.tipoComprobantePago?.nombre);

                            return (
                                <div className="space-y-5">
                                    {/* Dialog Header */}
                                    <div className="flex items-start justify-between pb-4 border-b border-stone-800">
                                        <div>
                                            <div className="flex items-center gap-2 text-xs mb-1.5">
                                                <span
                                                    className={cn(
                                                        'px-2 py-0.5 rounded text-[10px] font-semibold border',
                                                        isValido
                                                            ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80'
                                                            : 'bg-rose-950/70 text-rose-300 border-rose-800/80'
                                                    )}
                                                >
                                                    {isValido ? 'Válido' : 'Anulado'}
                                                </span>
                                                <span className="font-mono text-stone-500 text-[11px]">
                                                    ID Registro: #{selectedItem.id}
                                                </span>
                                            </div>
                                            <DialogTitle as="h2" className="text-xl font-bold text-stone-100 tracking-tight">
                                                Expediente de Comprobante • {fullCorrelative}
                                            </DialogTitle>
                                            <p className="text-xs text-stone-400 mt-1">
                                                {badgeConfig.label} • Hotel Sol del Oriente • Trazabilidad y detalle de emisión
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setIsOpen(false)}
                                            className="p-1 rounded-md text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
                                            aria-label="Cerrar modal"
                                        >
                                            <XMarkIcon className="w-5 h-5" />
                                        </button>
                                    </div>

                                    {/* Financial Breakdown (3 Hairline Columns) */}
                                    <div className="grid grid-cols-3 gap-px bg-white/10 rounded-lg overflow-hidden border border-white/10 text-xs">
                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold text-stone-400">Importe total</span>
                                            <span
                                                className={cn(
                                                    'text-base sm:text-lg font-bold mt-1 tabular-nums font-mono',
                                                    isValido ? 'text-white' : 'text-stone-500 line-through'
                                                )}
                                            >
                                                {formatPrice(Number(selectedItem.monto) || 0)}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1">
                                                Moneda: PEN (Soles)
                                            </span>
                                        </div>

                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold text-stone-400">Tipo de comprobante</span>
                                            <span className="text-base sm:text-lg font-bold text-stone-100 mt-1">
                                                {badgeConfig.label}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1 font-mono">
                                                Serie: {serie}
                                            </span>
                                        </div>

                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold text-stone-400">Estado de validez</span>
                                            <span
                                                className={cn(
                                                    'text-base sm:text-lg font-bold mt-1',
                                                    isValido ? 'text-emerald-400' : 'text-rose-400'
                                                )}
                                            >
                                                {isValido ? 'Activo' : 'Anulado'}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1">
                                                {isValido ? 'Computa en ingresos' : 'Excluido de caja'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Client & Emission Parameters Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                        {/* Client Data */}
                                        <div className="p-3.5 rounded-lg border border-stone-800 bg-stone-900/60 space-y-2">
                                            <span className="text-xs font-semibold text-stone-300 block border-b border-stone-800 pb-1.5">
                                                Datos del Cliente
                                            </span>
                                            <div>
                                                <span className="text-stone-500 block text-[10px]">Razón social / Nombre</span>
                                                <span className="text-stone-200 font-medium">
                                                    {selectedItem.nombre || 'Cliente General'}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <span className="text-stone-500 block text-[10px]">Documento (DNI / RUC)</span>
                                                    <span className="text-stone-300 font-mono">
                                                        {selectedItem.numeroDocumento || 'S/N'}
                                                    </span>
                                                </div>
                                                {selectedItem.numeroDocumento && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(selectedItem.numeroDocumento!, 'modal-doc')}
                                                        className="p-1 rounded text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                                                        title="Copiar documento"
                                                    >
                                                        {copiedField === 'modal-doc' ? (
                                                            <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                            {selectedItem.telefono && (
                                                <div>
                                                    <span className="text-stone-500 block text-[10px]">Teléfono</span>
                                                    <span className="text-stone-300 font-mono">{selectedItem.telefono}</span>
                                                </div>
                                            )}
                                            {selectedItem.direccion && (
                                                <div>
                                                    <span className="text-stone-500 block text-[10px]">Dirección fiscal</span>
                                                    <span className="text-stone-300 truncate block">{selectedItem.direccion}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Emission Parameters */}
                                        <div className="p-3.5 rounded-lg border border-stone-800 bg-stone-900/60 space-y-2">
                                            <span className="text-xs font-semibold text-stone-300 block border-b border-stone-800 pb-1.5">
                                                Parámetros de Emisión
                                            </span>
                                            <div>
                                                <span className="text-stone-500 block text-[10px]">Fecha y hora de emisión</span>
                                                <span className="text-stone-300 font-mono tabular-nums">{formatDate(selectedItem.createdAt)}</span>
                                            </div>
                                            <div>
                                                <span className="text-stone-500 block text-[10px]">Cajero / Emisor</span>
                                                <span className="text-stone-300">{selectedItem.emisorNombre}</span>
                                            </div>
                                            <div>
                                                <span className="text-stone-500 block text-[10px]">Correlativo fiscal</span>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-stone-300 font-mono">{fullCorrelative}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(fullCorrelative, 'modal-correlative')}
                                                        className="p-1 rounded text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                                                        title="Copiar correlativo"
                                                    >
                                                        {copiedField === 'modal-correlative' ? (
                                                            <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                            </div>
                                            {selectedItem.tipoComprobantePago?.nombreSunat && (
                                                <div className="pt-1 border-t border-stone-800">
                                                    <span className="text-stone-500 block text-[10px]">Catálogo SUNAT</span>
                                                    <span className="text-stone-400 text-[11px] block">{selectedItem.tipoComprobantePago.nombreSunat}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Dialog Footer Actions */}
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-stone-800">
                                        <a
                                            href={`/dashboard/comprobante/${selectedItem.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="w-full sm:w-auto h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-white text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5"
                                        >
                                            <ArrowTopRightOnSquareIcon className="w-4 h-4 text-stone-400" />
                                            <span>Abrir comprobante para imprimir</span>
                                        </a>

                                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                            {selectedItem.telefono && (
                                                <a
                                                    href={`tel:${selectedItem.telefono}`}
                                                    className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                                                >
                                                    <PhoneIcon className="w-3.5 h-3.5 text-stone-400" />
                                                    <span>Llamar</span>
                                                </a>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => setIsOpen(false)}
                                                className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-200 text-xs font-medium transition-colors cursor-pointer"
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

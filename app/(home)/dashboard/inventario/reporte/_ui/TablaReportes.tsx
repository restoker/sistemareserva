'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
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
    ArrowPathIcon,
    BuildingStorefrontIcon,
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
    UserIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import { Reporte } from './FilterForDate';
import formatPrice from '@/lib/format-price';

interface TablaReportesProps {
    comprasByDate: Reporte[];
    isLoading?: boolean;
    onResetPeriod?: () => void;
}

type CondicionFilter = 'all' | 'contado' | 'credito';
type OrdenamientoKey = 'fecha-desc' | 'fecha-asc' | 'monto-desc' | 'monto-asc' | 'proveedor-asc';

export default function TablaReportes({
    comprasByDate,
    isLoading = false,
    onResetPeriod,
}: TablaReportesProps) {
    // Search and filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCondicion, setSelectedCondicion] = useState<CondicionFilter>('all');
    const [selectedOrden, setSelectedOrden] = useState<OrdenamientoKey>('fecha-desc');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);

    // Modal inspection state
    const [isOpen, setIsOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<Reporte | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    // Format helpers
    const formatDate = useCallback((date: Date | string | null | undefined) => {
        if (!date) return '-';
        try {
            const d = new Date(date);
            return format(d, 'dd MMM yyyy, HH:mm', { locale: es });
        } catch {
            return String(date);
        }
    }, []);

    const formatDateOnly = useCallback((date: Date | string | null | undefined) => {
        if (!date) return '-';
        try {
            const d = new Date(date);
            return format(d, 'dd MMM yyyy', { locale: es });
        } catch {
            return String(date);
        }
    }, []);

    // Filter and sort items
    const filteredAndSortedItems = useMemo(() => {
        let result = [...comprasByDate];

        // Search query filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((item) => {
                const prov = (item.proveedor?.nombre || '').toLowerCase();
                const compNum = (item.numeroComprobante || '').toLowerCase();
                const tipoComp = (item.tipoComprobantePago?.nombre || '').toLowerCase();
                const usuario = (item.usuario?.name || '').toLowerCase();
                const caja = (item.cajaId || '').toLowerCase();

                return (
                    prov.includes(q) ||
                    compNum.includes(q) ||
                    tipoComp.includes(q) ||
                    usuario.includes(q) ||
                    caja.includes(q)
                );
            });
        }

        // Condición filter
        if (selectedCondicion !== 'all') {
            if (selectedCondicion === 'credito') {
                result = result.filter((item) => item.isACredito);
            } else if (selectedCondicion === 'contado') {
                result = result.filter((item) => !item.isACredito);
            }
        }

        // Sorting logic
        result.sort((a, b) => {
            const montoA = Number(a.monto || 0);
            const montoB = Number(b.monto || 0);
            const fechaA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
            const fechaB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
            const provA = (a.proveedor?.nombre || '').toLowerCase();
            const provB = (b.proveedor?.nombre || '').toLowerCase();

            if (selectedOrden === 'monto-desc') return montoB - montoA;
            if (selectedOrden === 'monto-asc') return montoA - montoB;
            if (selectedOrden === 'fecha-desc') return fechaB - fechaA;
            if (selectedOrden === 'fecha-asc') return fechaA - fechaB;
            if (selectedOrden === 'proveedor-asc') return provA.localeCompare(provB);
            return 0;
        });

        return result;
    }, [comprasByDate, searchQuery, selectedCondicion, selectedOrden]);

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
    const handleInspect = useCallback((item: Reporte) => {
        setSelectedItem(item);
        setIsOpen(true);
    }, []);

    // Copy to clipboard helper
    const handleCopy = useCallback((text: string, fieldKey: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(fieldKey);
        setTimeout(() => setCopiedField(null), 2000);
    }, []);

    // Copy summary voucher text
    const handleCopySummary = useCallback((item: Reporte) => {
        const tipo = item.tipoComprobantePago?.nombre || 'Comprobante';
        const num = item.numeroComprobante || 'S/N';
        const prov = item.proveedor?.nombre || 'Proveedor';
        const total = formatPrice(Number(item.monto || 0));
        const cond = item.isACredito
            ? `Crédito (${item.numeroDiasCredito || 0} días)`
            : 'Contado';
        const fecha = item.createdAt
            ? format(new Date(item.createdAt), 'dd/MM/yyyy HH:mm', { locale: es })
            : '-';

        const txt = `Comprobante: ${tipo} ${num}\nProveedor: ${prov}\nCondición: ${cond}\nMonto Total: ${total}\nFecha: ${fecha}\nRegistrado por: ${item.usuario?.name || 'Sistema'}`;

        navigator.clipboard.writeText(txt);
        setCopiedField('summary-' + item.id);
        setTimeout(() => setCopiedField(null), 2000);
    }, []);

    const hasActiveFilters = searchQuery !== '' || selectedCondicion !== 'all' || selectedOrden !== 'fecha-desc';

    const handleResetFilters = () => {
        setSearchQuery('');
        setSelectedCondicion('all');
        setSelectedOrden('fecha-desc');
        setPage(1);
        if (onResetPeriod) {
            onResetPeriod();
        }
    };

    return (
        <div className="w-full space-y-4">
            {/* 1. Search & Compound Filters Toolbar (Matching porcobrar style) */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Search Bar */}
                <div className="relative flex-1 min-w-60 max-w-md">
                    <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Buscar por proveedor, N° comprobante o usuario..."
                        className="w-full h-9 pl-9 pr-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-950 placeholder:text-zinc-500 focus:outline-hidden transition-colors"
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
                            <XMarkIcon className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                {/* Filter Controls */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Condición Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por condición"
                        >
                            <FunnelIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>
                                {selectedCondicion === 'all'
                                    ? 'Todas las condiciones'
                                    : selectedCondicion === 'contado'
                                        ? 'Solo Contado'
                                        : 'Solo a Crédito'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[200px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden" // taste-skill-ignore
                        >
                            {[
                                { id: 'all', label: 'Todas las condiciones' },
                                { id: 'contado', label: 'Solo Contado' },
                                { id: 'credito', label: 'Solo a Crédito' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedCondicion(opt.id as CondicionFilter);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                selectedCondicion === opt.id && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedCondicion === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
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
                            className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Criterio de ordenación"
                        >
                            <span>
                                {selectedOrden === 'fecha-desc'
                                    ? 'Más reciente primero'
                                    : selectedOrden === 'fecha-asc'
                                        ? 'Más antiguo primero'
                                        : selectedOrden === 'monto-desc'
                                            ? 'Mayor monto primero'
                                            : selectedOrden === 'monto-asc'
                                                ? 'Menor monto primero'
                                                : 'Proveedor (A-Z)'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[210px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden" // taste-skill-ignore
                        >
                            {[
                                { id: 'fecha-desc', label: 'Más reciente primero' },
                                { id: 'fecha-asc', label: 'Más antiguo primero' },
                                { id: 'monto-desc', label: 'Mayor monto primero' },
                                { id: 'monto-asc', label: 'Menor monto primero' },
                                { id: 'proveedor-asc', label: 'Proveedor (A-Z)' },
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
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                selectedOrden === opt.id && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedOrden === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Reset button if active */}
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="h-9 px-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                            title="Restablecer filtros"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                            <span className="hidden sm:inline">Limpiar filtros</span>
                        </button>
                    )}

                    {/* Count tag */}
                    <div className="h-9 px-3 rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-600 text-xs font-medium inline-flex items-center tabular-nums">
                        {filteredAndSortedItems.length} {filteredAndSortedItems.length === 1 ? 'comprobante' : 'comprobantes'}
                    </div>
                </div>
            </div>

            {/* 2. Main Operational Data Table */}
            <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-600 text-[11px] font-semibold uppercase tracking-wider">
                                <th className="py-3 px-4">Comprobante</th>
                                <th className="py-3 px-4">N° Comprobante</th>
                                <th className="py-3 px-4">Fecha emisión</th>
                                <th className="py-3 px-4">Proveedor</th>
                                <th className="py-3 px-4">Condición</th>
                                <th className="py-3 px-4">Responsable</th>
                                <th className="py-3 px-4 text-right">Monto total</th>
                                <th className="py-3 px-4 text-right">Acciones</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-zinc-100">
                            {isLoading ? (
                                // Loading skeleton state
                                Array.from({ length: 5 }).map((_, idx) => (
                                    <tr key={`skeleton-${idx}`}>
                                        <td className="py-3.5 px-4"><div className="h-4 bg-zinc-200 rounded w-20" /></td>
                                        <td className="py-3.5 px-4"><div className="h-4 bg-zinc-200 rounded w-28" /></td>
                                        <td className="py-3.5 px-4"><div className="h-4 bg-zinc-200 rounded w-24" /></td>
                                        <td className="py-3.5 px-4"><div className="h-4 bg-zinc-200 rounded w-36" /></td>
                                        <td className="py-3.5 px-4"><div className="h-4 bg-zinc-200 rounded w-16" /></td>
                                        <td className="py-3.5 px-4"><div className="h-4 bg-zinc-200 rounded w-24" /></td>
                                        <td className="py-3.5 px-4 text-right"><div className="h-4 bg-zinc-200 rounded w-20 ml-auto" /></td>
                                        <td className="py-3.5 px-4 text-right"><div className="h-4 bg-zinc-200 rounded w-16 ml-auto" /></td>
                                    </tr>
                                ))
                            ) : paginatedItems.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-16 text-center text-zinc-600 space-y-2">
                                        <ClipboardDocumentCheckIcon className="w-9 h-9 mx-auto text-zinc-400 stroke-1" />
                                        <p className="text-sm font-semibold text-zinc-900">
                                            No se encontraron compras
                                        </p>
                                        <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                                            No existen comprobantes registrados en el rango de fechas seleccionado o no coinciden con los filtros aplicados.
                                        </p>
                                        {hasActiveFilters && (
                                            <button
                                                type="button"
                                                onClick={handleResetFilters}
                                                className="mt-3 inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                                            >
                                                <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>Restablecer filtros</span>
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ) : (
                                paginatedItems.map((item) => {
                                    const monto = Number(item.monto || 0);

                                    return (
                                        <tr key={item.id} className="hover:bg-zinc-50 transition-colors">
                                            {/* 1. Comprobante Tipo */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-medium text-zinc-800 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200 text-xs inline-block">
                                                        {item.tipoComprobantePago?.nombre || 'Comprobante'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 2. N° Comprobante & Caja */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="flex flex-col space-y-0.5">
                                                    <span className="font-mono text-xs font-semibold text-zinc-950 bg-zinc-50 px-2 py-0.5 rounded border border-zinc-200 inline-block w-fit"> {/* taste-skill-ignore */}
                                                        {item.numeroComprobante || 'S/N'}
                                                    </span>
                                                    {item.cajaId && (
                                                        <span className="text-[11px] text-zinc-600 font-mono"> {/* taste-skill-ignore */}
                                                            Caja #{item.cajaId.slice(0, 8)}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* 3. Fecha emisión */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="space-y-0.5 text-zinc-700">
                                                    <div className="flex items-center gap-1.5 text-xs tabular-nums font-mono"> {/* taste-skill-ignore */}
                                                        <CalendarDaysIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                                                        <span>{formatDate(item.createdAt)}</span>
                                                    </div>
                                                    {item.fechaComprobante && (
                                                        <span className="text-[11px] text-zinc-600 font-mono block"> {/* taste-skill-ignore */}
                                                            Doc: {formatDateOnly(item.fechaComprobante)}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* 4. Proveedor */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="space-y-0.5 min-w-[180px]">
                                                    <div className="flex items-center gap-1.5 font-medium text-zinc-950">
                                                        <BuildingStorefrontIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                                                        <span className="truncate">{item.proveedor?.nombre || 'Proveedor no especificado'}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-[11px] text-zinc-600">
                                                        {item.proveedor?.telefono ? (
                                                            <span className="font-mono text-zinc-600"> {/* taste-skill-ignore */}
                                                                Tel: {item.proveedor.telefono}
                                                            </span>
                                                        ) : (
                                                            <span className="text-zinc-500 italic">Sin teléfono</span>
                                                        )}
                                                        {item.proveedor?.direccion && (
                                                            <span className="text-zinc-600 truncate max-w-[140px]" title={item.proveedor.direccion}>
                                                                • {item.proveedor.direccion}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 5. Condición */}
                                            <td className="py-3.5 px-4 align-top">
                                                {item.isACredito ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border bg-amber-50 text-amber-800 border-amber-200">
                                                        Crédito {item.numeroDiasCredito ? `(${item.numeroDiasCredito}d)` : ''}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border bg-emerald-50 text-emerald-800 border-emerald-200">
                                                        Contado
                                                    </span>
                                                )}
                                            </td>

                                            {/* 6. Responsable */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="flex items-center gap-2 text-zinc-700">
                                                    <div className="w-5 h-5 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 font-bold text-[10px] shrink-0">
                                                        {item.usuario?.name ? item.usuario.name.charAt(0).toUpperCase() : 'U'}
                                                    </div>
                                                    <span className="font-medium text-zinc-800 text-xs truncate max-w-[110px]">
                                                        {item.usuario?.name || 'Sistema'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 7. Monto Total */}
                                            <td className="py-3.5 px-4 align-top text-right">
                                                <span className="text-sm font-bold text-zinc-950 tabular-nums font-mono tracking-tight"> {/* taste-skill-ignore */}
                                                    {formatPrice(monto)}
                                                </span>
                                            </td>

                                            {/* 8. Acciones */}
                                            <td className="py-3.5 px-4 align-top text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {/* Copy voucher number button */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(item.numeroComprobante || '', 'comp-' + item.id)}
                                                        title="Copiar N° Comprobante"
                                                        className={cn(
                                                            'p-1.5 rounded-lg border transition-colors cursor-pointer',
                                                            copiedField === 'comp-' + item.id
                                                                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                                                : 'bg-white border-zinc-300 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 hover:border-zinc-400'
                                                        )}
                                                    >
                                                        {copiedField === 'comp-' + item.id ? (
                                                            <CheckCircleIcon className="w-4 h-4 text-emerald-700" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-4 h-4" />
                                                        )}
                                                    </button>

                                                    {/* Inspect Full Voucher Detail */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleInspect(item)}
                                                        title="Ver expediente y detalle de comprobante"
                                                        className="px-2 py-1.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                                    >
                                                        <EyeIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                        <span>Detalle</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Table Footer with Pagination (Matching porcobrar style) */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-zinc-50 border-t border-zinc-200 text-xs text-zinc-600">
                    <div className="flex items-center gap-2">
                        <span>Mostrar:</span>
                        <select
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                            className="bg-white border border-zinc-300 rounded px-2 py-1 text-zinc-900 text-xs focus:outline-hidden focus:border-zinc-900 cursor-pointer"
                        >
                            <option value={10}>10</option>
                            <option value={20}>20</option>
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
                                className="p-1 rounded-md border border-zinc-300 bg-white text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                aria-label="Página anterior"
                            >
                                <ChevronLeftIcon className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-1 px-1 text-xs tabular-nums font-mono text-zinc-800"> {/* taste-skill-ignore */}
                                <span>{page}</span>
                                <span className="text-zinc-400">/</span>
                                <span>{totalPages}</span>
                            </div>

                            <button
                                type="button"
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="p-1 rounded-md border border-zinc-300 bg-white text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                aria-label="Página siguiente"
                            >
                                <ChevronRightIcon className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* 3. Inspection Dialog Modal (Matching porcobrar Dialog) */}
            <Dialog
                open={isOpen}
                onClose={() => setIsOpen(false)}
                className="relative z-50"
            >
                <div className="fixed inset-0 bg-zinc-950/40 transition-opacity" />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel className="w-full max-w-xl transform overflow-hidden rounded-xl bg-white border border-zinc-200 p-5 sm:p-6 text-left align-middle shadow-lg transition-[opacity,transform] font-sans"> {/* taste-skill-ignore */}
                        {selectedItem && (() => {
                            const monto = Number(selectedItem.monto || 0);

                            return (
                                <div className="space-y-5">
                                    {/* Dialog Header */}
                                    <div className="flex items-start justify-between pb-4 border-b border-zinc-200">
                                        <div>
                                            <div className="flex items-center gap-2 text-xs mb-1.5">
                                                <span className={cn(
                                                    'px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border',
                                                    selectedItem.isACredito
                                                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                                                        : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                )}>
                                                    {selectedItem.isACredito ? 'Compra a Crédito' : 'Compra al Contado'}
                                                </span>
                                                <span className="font-mono text-zinc-600 text-[11px]"> {/* taste-skill-ignore */}
                                                    ID: {selectedItem.id.slice(0, 8)}
                                                </span>
                                            </div>
                                            <DialogTitle as="h2" className="text-xl font-bold text-zinc-950 tracking-tight">
                                                {selectedItem.tipoComprobantePago?.nombre || 'Comprobante'} • {selectedItem.numeroComprobante || 'S/N'}
                                            </DialogTitle>
                                            <p className="text-xs text-zinc-600 mt-1">
                                                Expediente de compra y abastecimiento de inventario registrado en sistema
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setIsOpen(false)}
                                            className="p-1 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                            aria-label="Cerrar modal"
                                        >
                                            <XMarkIcon className="w-5 h-5" />
                                        </button>
                                    </div>

                                    {/* Financial Snapshot (3 Hairline Columns) */}
                                    <div className="grid grid-cols-3 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200 text-xs">
                                        <div className="bg-white p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600">Inversión Total</span>
                                            <span className="text-base sm:text-lg font-bold text-zinc-950 mt-1 tabular-nums font-mono"> {/* taste-skill-ignore */}
                                                {formatPrice(monto)}
                                            </span>
                                            <span className="text-[10px] text-zinc-600 mt-1">
                                                Monto comprobante
                                            </span>
                                        </div>

                                        <div className="bg-white p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600">Condición</span>
                                            <span className={cn(
                                                'text-sm sm:text-base font-bold mt-1',
                                                selectedItem.isACredito ? 'text-amber-700' : 'text-emerald-700'
                                            )}>
                                                {selectedItem.isACredito ? 'A Crédito' : 'Contado'}
                                            </span>
                                            <span className="text-[10px] text-zinc-600 mt-1">
                                                {selectedItem.numeroDiasCredito ? `${selectedItem.numeroDiasCredito} días de plazo` : 'Liquidado'}
                                            </span>
                                        </div>

                                        <div className="bg-white p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-600">Caja Asignada</span>
                                            <span className="text-xs sm:text-sm font-bold text-zinc-900 mt-1 font-mono"> {/* taste-skill-ignore */}
                                                {selectedItem.cajaId ? `Caja #${selectedItem.cajaId.slice(0, 8)}` : 'Sin caja'}
                                            </span>
                                            <span className="text-[10px] text-zinc-600 mt-1">
                                                {selectedItem.estado === 'pagado' ? 'Pagado' : 'Pendiente'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Supplier & Voucher Details Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                        {/* Supplier Dossier */}
                                        <div className="p-3.5 rounded-lg border border-zinc-200 bg-zinc-50/70 space-y-2">
                                            <span className="text-xs font-semibold text-zinc-900 border-b border-zinc-200 pb-1.5 flex items-center gap-1.5">
                                                <BuildingStorefrontIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>Datos del Proveedor</span>
                                            </span>
                                            <div>
                                                <span className="text-zinc-600 block text-[10px]">Razón social / Nombre</span>
                                                <span className="text-zinc-950 font-medium">{selectedItem.proveedor?.nombre || 'No especificado'}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <span className="text-zinc-600 block text-[10px]">Teléfono</span>
                                                    <span className="text-zinc-800 font-mono">{selectedItem.proveedor?.telefono || 'Sin teléfono'}</span> {/* taste-skill-ignore */}
                                                </div>
                                                {selectedItem.proveedor?.telefono && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(selectedItem.proveedor.telefono || '', 'modal-phone')}
                                                        className="p-1 rounded text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                                                        title="Copiar teléfono"
                                                    >
                                                        {copiedField === 'modal-phone' ? (
                                                            <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                            {selectedItem.proveedor?.direccion && (
                                                <div>
                                                    <span className="text-zinc-600 block text-[10px]">Dirección</span>
                                                    <span className="text-zinc-800 truncate block">{selectedItem.proveedor.direccion}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Voucher & Registration Context */}
                                        <div className="p-3.5 rounded-lg border border-zinc-200 bg-zinc-50/70 space-y-2">
                                            <span className="text-xs font-semibold text-zinc-900 border-b border-zinc-200 pb-1.5 flex items-center gap-1.5">
                                                <DocumentTextIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>Auditoría de Registro</span>
                                            </span>
                                            <div>
                                                <span className="text-zinc-600 block text-[10px]">Responsable (Usuario)</span>
                                                <div className="flex items-center gap-1.5 mt-0.5">
                                                    <UserIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                                                    <span className="text-zinc-950 font-medium">{selectedItem.usuario?.name || 'Sistema'}</span>
                                                </div>
                                            </div>
                                            <div>
                                                <span className="text-zinc-600 block text-[10px]">Fecha de Registro</span>
                                                <span className="text-zinc-800 font-mono tabular-nums">{formatDate(selectedItem.createdAt)}</span> {/* taste-skill-ignore */}
                                            </div>
                                            {selectedItem.fechaComprobante && (
                                                <div>
                                                    <span className="text-zinc-600 block text-[10px]">Fecha del Comprobante</span>
                                                    <span className="text-zinc-800 font-mono tabular-nums">{formatDateOnly(selectedItem.fechaComprobante)}</span> {/* taste-skill-ignore */}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Dialog Footer Actions */}
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-zinc-200">
                                        <button
                                            type="button"
                                            onClick={() => handleCopySummary(selectedItem)}
                                            className={cn(
                                                'w-full sm:w-auto h-9 px-3 rounded-lg border text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer',
                                                copiedField === 'summary-' + selectedItem.id
                                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                                    : 'bg-white border-zinc-300 text-zinc-700 hover:text-zinc-950 hover:bg-zinc-50 hover:border-zinc-400'
                                            )}
                                        >
                                            {copiedField === 'summary-' + selectedItem.id ? (
                                                <>
                                                    <CheckCircleIcon className="w-4 h-4 text-emerald-700" />
                                                    <span>Resumen copiado al portapapeles</span>
                                                </>
                                            ) : (
                                                <>
                                                    <DocumentDuplicateIcon className="w-4 h-4 text-zinc-500" />
                                                    <span>Copiar ficha de comprobante</span>
                                                </>
                                            )}
                                        </button>

                                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                            {selectedItem.proveedor?.telefono && (
                                                <a
                                                    href={`tel:${selectedItem.proveedor.telefono}`}
                                                    className="h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                                                >
                                                    <PhoneIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                    <span>Llamar</span>
                                                </a>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => setIsOpen(false)}
                                                className="h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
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

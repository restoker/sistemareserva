'use client';

import React, { useMemo, useState, useCallback } from 'react';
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
    MagnifyingGlassIcon,
    FunnelIcon,
    ChevronDownIcon,
    XMarkIcon,
    EyeIcon,
    ArrowDownTrayIcon,
    DocumentDuplicateIcon,
    CheckCircleIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ReceiptRefundIcon,
    ArrowPathIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

import formatPrice from '@/lib/format-price';
import { EgresosResponse } from './FilterForDate';

interface TablaEgresosProps {
    egresosData: EgresosResponse[];
}

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
}

const motivoLabels: Record<string, string> = {
    compras: 'Compras e Insumos',
    servicios: 'Servicios Básicos',
    remuneracion: 'Remuneraciones',
    administrativo: 'Administrativo',
    'caja-fuerte': 'Caja Fuerte',
};

type SortKey = 'fecha-desc' | 'fecha-asc' | 'monto-desc' | 'monto-asc';

export default function TablaEgresos({ egresosData }: TablaEgresosProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedMotivo, setSelectedMotivo] = useState<string>('all');
    const [selectedEstado, setSelectedEstado] = useState<string>('all');
    const [selectedSort, setSelectedSort] = useState<SortKey>('fecha-desc');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);

    // Modal inspection state
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [selectedEgreso, setSelectedEgreso] = useState<EgresosResponse | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    const handleCopy = useCallback((text: string, key: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(key);
        setTimeout(() => setCopiedField(null), 2000);
    }, []);

    // Filter and Sort Logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...egresosData];

        // Search query
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((item) => {
                const desc = (item.descripcion || '').toLowerCase();
                const motivo = (item.motivo || '').toLowerCase();
                const user = (item.createdByUser?.name || '').toLowerCase();
                const serie = (item.serie || '').toLowerCase();
                const num = (item.numero || '').toLowerCase();
                const doc = (item.tipoDocumento || '').toLowerCase();
                return (
                    desc.includes(q) ||
                    motivo.includes(q) ||
                    user.includes(q) ||
                    serie.includes(q) ||
                    num.includes(q) ||
                    doc.includes(q)
                );
            });
        }

        // Filter by Motivo
        if (selectedMotivo !== 'all') {
            result = result.filter((item) => item.motivo === selectedMotivo);
        }

        // Filter by Estado
        if (selectedEstado !== 'all') {
            result = result.filter((item) => item.estado === selectedEstado);
        }

        // Sorting
        result.sort((a, b) => {
            const timeA = new Date(a.createdAt || 0).getTime();
            const timeB = new Date(b.createdAt || 0).getTime();
            const montoA = Number(a.monto || 0);
            const montoB = Number(b.monto || 0);

            if (selectedSort === 'fecha-desc') return timeB - timeA;
            if (selectedSort === 'fecha-asc') return timeA - timeB;
            if (selectedSort === 'monto-desc') return montoB - montoA;
            if (selectedSort === 'monto-asc') return montoA - montoB;
            return 0;
        });

        return result;
    }, [egresosData, searchQuery, selectedMotivo, selectedEstado, selectedSort]);

    // Pagination
    const totalPages = Math.ceil(filteredAndSortedItems.length / rowsPerPage) || 1;
    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filteredAndSortedItems.slice(start, start + rowsPerPage);
    }, [filteredAndSortedItems, page, rowsPerPage]);

    const hasActiveFilters =
        searchQuery !== '' || selectedMotivo !== 'all' || selectedEstado !== 'all' || selectedSort !== 'fecha-desc';

    const resetFilters = () => {
        setSearchQuery('');
        setSelectedMotivo('all');
        setSelectedEstado('all');
        setSelectedSort('fecha-desc');
        setPage(1);
    };

    // CSV Export Handler
    const exportToCSV = () => {
        if (filteredAndSortedItems.length === 0) return;

        const headers = ['ID', 'Fecha', 'Hora', 'Motivo', 'Descripcion', 'Comprobante', 'Serie', 'Numero', 'Estado', 'Monto', 'Responsable'];
        const rows = filteredAndSortedItems.map((item) => {
            const d = item.createdAt ? new Date(item.createdAt) : new Date();
            const fechaStr = format(d, 'yyyy-MM-dd');
            const horaStr = format(d, 'HH:mm:ss');
            return [
                `"${item.id}"`,
                `"${fechaStr}"`,
                `"${horaStr}"`,
                `"${item.motivo || ''}"`,
                `"${(item.descripcion || '').replace(/"/g, '""')}"`,
                `"${item.tipoDocumento || 'Sin comprobante'}"`,
                `"${item.serie || ''}"`,
                `"${item.numero || ''}"`,
                `"${item.estado || 'activo'}"`,
                Number(item.monto || 0).toFixed(2),
                `"${item.createdByUser?.name || ''}"`,
            ].join(',');
        });

        const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `reporte_egresos_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="space-y-4">
            {/* Toolbar: Search, Filters, Sorters & Export */}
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
                        placeholder="Buscar por concepto, serie, número o responsable..."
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

                {/* Filters Row */}
                <div className="flex flex-wrap items-center gap-2">
                    {/* Motivo Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer">
                            <FunnelIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>
                                {selectedMotivo === 'all'
                                    ? 'Todos los motivos'
                                    : motivoLabels[selectedMotivo] || capitalize(selectedMotivo)}
                            </span>
                            <ChevronDownIcon className="w-3 h-3 text-zinc-500" />
                        </MenuButton>
                        <MenuItems className="z-50 min-w-[200px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out focus:outline-hidden absolute right-0 mt-1"> {/* taste-skill-ignore */}
                            {[
                                { id: 'all', label: 'Todos los motivos' },
                                { id: 'compras', label: 'Compras e Insumos' },
                                { id: 'servicios', label: 'Servicios Básicos' },
                                { id: 'remuneracion', label: 'Remuneraciones' },
                                { id: 'administrativo', label: 'Administrativo' },
                                { id: 'caja-fuerte', label: 'Caja Fuerte' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedMotivo(opt.id);
                                                setPage(1);
                                            }}
                                            className={`w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700'
                                                } ${selectedMotivo === opt.id ? 'font-semibold text-zinc-950' : ''}`}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedMotivo === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Estado Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer">
                            <span>
                                {selectedEstado === 'all'
                                    ? 'Todos los estados'
                                    : capitalize(selectedEstado)}
                            </span>
                            <ChevronDownIcon className="w-3 h-3 text-zinc-500" />
                        </MenuButton>
                        <MenuItems className="z-50 min-w-40 rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out focus:outline-hidden absolute right-0 mt-1"> {/* taste-skill-ignore */}
                            {[
                                { id: 'all', label: 'Todos los estados' },
                                { id: 'activo', label: 'Activo' },
                                { id: 'anulado', label: 'Anulado' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedEstado(opt.id);
                                                setPage(1);
                                            }}
                                            className={`w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700'
                                                } ${selectedEstado === opt.id ? 'font-semibold text-zinc-950' : ''}`}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedEstado === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Sort Order Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer">
                            <span>
                                {selectedSort === 'fecha-desc'
                                    ? 'Más recientes'
                                    : selectedSort === 'fecha-asc'
                                        ? 'Más antiguos'
                                        : selectedSort === 'monto-desc'
                                            ? 'Mayor monto'
                                            : 'Menor monto'}
                            </span>
                            <ChevronDownIcon className="w-3 h-3 text-zinc-500" />
                        </MenuButton>
                        <MenuItems className="z-50 min-w-40 rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out focus:outline-hidden absolute right-0 mt-1"> {/* taste-skill-ignore */}
                            {[
                                { id: 'fecha-desc', label: 'Más recientes' },
                                { id: 'fecha-asc', label: 'Más antiguos' },
                                { id: 'monto-desc', label: 'Mayor monto' },
                                { id: 'monto-asc', label: 'Menor monto' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedSort(opt.id as SortKey);
                                                setPage(1);
                                            }}
                                            className={`w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700'
                                                } ${selectedSort === opt.id ? 'font-semibold text-zinc-950' : ''}`}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedSort === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Reset Button */}
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="inline-flex items-center gap-1.5 h-9 px-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs transition-colors cursor-pointer"
                            title="Restablecer filtros"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                        </button>
                    )}

                    {/* Export to CSV Button */}
                    <button
                        type="button"
                        onClick={exportToCSV}
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors shrink-0 cursor-pointer"
                        title="Exportar a archivo CSV para contabilidad"
                    >
                        <ArrowDownTrayIcon className="w-3.5 h-3.5 text-zinc-500" />
                        <span className="hidden sm:inline">Exportar CSV</span>
                    </button>
                </div>
            </div>

            {/* Main Table Panel */}
            <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-600 text-[11px] font-semibold uppercase tracking-wider">
                                <th className="py-3 px-4">Fecha / Hora</th>
                                <th className="py-3 px-4">Motivo</th>
                                <th className="py-3 px-4">Concepto / Glosa</th>
                                <th className="py-3 px-4">Sustento Fiscal</th>
                                <th className="py-3 px-4">Responsable</th>
                                <th className="py-3 px-4 text-center">Estado</th>
                                <th className="py-3 px-4 text-right">Monto</th>
                                <th className="py-3 px-4 text-center">Detalle</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-zinc-100">
                            {paginatedItems.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-12 text-center text-zinc-600 space-y-2">
                                        <ReceiptRefundIcon className="w-8 h-8 mx-auto text-zinc-400 stroke-1" />
                                        <p className="text-sm font-semibold text-zinc-900">
                                            No se encontraron movimientos
                                        </p>
                                        <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                                            No hay registros que coincidan con los criterios de búsqueda o filtros seleccionados.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedItems.map((item) => {
                                    const fechaDate = item.createdAt ? new Date(item.createdAt) : null;
                                    const isAnulado = item.estado === 'anulado';
                                    const hasComprobante = Boolean(item.tipoDocumento && item.tipoDocumento !== '');

                                    return (
                                        <tr
                                            key={item.id}
                                            onClick={() => {
                                                setSelectedEgreso(item);
                                                setIsDetailOpen(true);
                                            }}
                                            className="hover:bg-zinc-50 transition-colors group cursor-pointer"
                                        >
                                            {/* Fecha / Hora */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <span className="text-zinc-950 font-medium">
                                                        {fechaDate ? format(fechaDate, 'dd MMM yyyy', { locale: es }) : '-'}
                                                    </span>
                                                    <span className="text-[11px] text-zinc-600 font-mono"> {/* taste-skill-ignore */}
                                                        {fechaDate ? format(fechaDate, 'HH:mm') : ''} hrs
                                                    </span>
                                                </div>
                                            </td>

                                            {/* Motivo */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-800 border border-zinc-200">
                                                    {motivoLabels[item.motivo] || capitalize(item.motivo)}
                                                </span>
                                            </td>

                                            {/* Descripción */}
                                            <td className="py-3 px-4 max-w-xs">
                                                <p
                                                    className="text-zinc-700 line-clamp-2 leading-relaxed"
                                                    title={item.descripcion}
                                                >
                                                    {item.descripcion || 'Sin justificación registrada'}
                                                </p>
                                            </td>

                                            {/* Comprobante */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                {hasComprobante ? (
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-zinc-900 uppercase text-[11px]">
                                                            {item.tipoDocumento}
                                                        </span>
                                                        <span className="text-[11px] text-zinc-600 font-mono"> {/* taste-skill-ignore */}
                                                            {item.serie && item.numero
                                                                ? `${item.serie}-${item.numero}`
                                                                : 'Sin correlativo'}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-[11px] text-zinc-500 italic">
                                                        Gasto interno
                                                    </span>
                                                )}
                                            </td>

                                            {/* Responsable */}
                                            <td className="py-3 px-4 whitespace-nowrap">
                                                <span className="text-zinc-700">
                                                    {item.createdByUser?.name || 'Personal en turno'}
                                                </span>
                                            </td>

                                            {/* Estado */}
                                            <td className="py-3 px-4 text-center whitespace-nowrap">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${isAnulado
                                                            ? 'bg-rose-50 text-rose-800 border border-rose-200'
                                                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                                        }`}
                                                >
                                                    <span
                                                        className={`size-1.5 rounded-full ${isAnulado ? 'bg-rose-600' : 'bg-emerald-600'
                                                            }`}
                                                    />
                                                    <span>{item.estado || 'activo'}</span>
                                                </span>
                                            </td>

                                            {/* Monto */}
                                            <td className="py-3 px-4 text-right whitespace-nowrap">
                                                <span
                                                    className={`font-mono font-bold tabular-nums text-xs ${isAnulado // taste-skill-ignore
                                                            ? 'text-zinc-500 line-through'
                                                            : 'text-zinc-950'
                                                        }`}
                                                >
                                                    {formatPrice(Number(item.monto || 0))}
                                                </span>
                                            </td>

                                            {/* Acciones */}
                                            <td className="py-3 px-4 text-center whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setSelectedEgreso(item);
                                                        setIsDetailOpen(true);
                                                    }}
                                                    className="p-1 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                                    title="Ver detalle del egreso"
                                                    aria-label="Ver detalle"
                                                >
                                                    <EyeIcon className="w-4 h-4" />
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Table Footer with Counts & Pagination */}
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
                            <option value={10}>10 filas</option>
                            <option value={25}>25 filas</option>
                            <option value={50}>50 filas</option>
                        </select>
                        <span className="tabular-nums ml-2">
                            {filteredAndSortedItems.length > 0
                                ? `${(page - 1) * rowsPerPage + 1} - ${Math.min(
                                    page * rowsPerPage,
                                    filteredAndSortedItems.length
                                )} de ${filteredAndSortedItems.length} operaciones`
                                : '0 operaciones'}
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

                            <div className="flex items-center gap-1 px-2 text-xs tabular-nums text-zinc-800">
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

            {/* Inspection Statement Dialog */}
            <Dialog
                open={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                className="relative z-50"
            >
                <div className="fixed inset-0 bg-zinc-950/40 transition-opacity" />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel className="w-full max-w-xl transform overflow-hidden rounded-xl bg-white border border-zinc-200 p-5 sm:p-6 text-left align-middle shadow-lg transition-opacity"> {/* taste-skill-ignore */}
                        {selectedEgreso && (
                            <div className="space-y-5">
                                {/* Header */}
                                <div className="flex items-start justify-between pb-4 border-b border-zinc-200">
                                    <div>
                                        <div className="flex items-center gap-2 text-xs mb-1.5">
                                            <span
                                                className={`px-2 py-0.5 rounded text-[11px] font-semibold uppercase tracking-wider border ${selectedEgreso.estado === 'activo'
                                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                        : 'bg-rose-50 text-rose-800 border-rose-200'
                                                    }`}
                                            >
                                                {capitalize(selectedEgreso.estado || 'Activo')}
                                            </span>
                                            <span className="text-zinc-600 text-[11px] font-mono"> {/* taste-skill-ignore */}
                                                ID: {selectedEgreso.id.slice(0, 8)}
                                            </span>
                                        </div>
                                        <DialogTitle as="h2" className="text-lg font-bold text-zinc-950 tracking-tight">
                                            {motivoLabels[selectedEgreso.motivo] || capitalize(selectedEgreso.motivo)}
                                        </DialogTitle>
                                        <p className="text-xs text-zinc-600 mt-0.5">
                                            Expediente de salida de caja chica registrada en el sistema
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setIsDetailOpen(false)}
                                        className="p-1 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                        aria-label="Cerrar modal"
                                    >
                                        <XMarkIcon className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* Financial Metrics Strip */}
                                <div className="grid grid-cols-3 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200 text-xs">
                                    <div className="bg-white p-3 sm:p-4 flex flex-col justify-between">
                                        <span className="text-xs font-medium text-zinc-600">
                                            Monto Total
                                        </span>
                                        <span className="text-base sm:text-lg font-bold text-zinc-950 mt-1 tabular-nums font-mono"> {/* taste-skill-ignore */}
                                            {formatPrice(Number(selectedEgreso.monto) || 0)}
                                        </span>
                                        <span className="text-[11px] text-zinc-600 mt-1">
                                            Salida de efectivo
                                        </span>
                                    </div>

                                    <div className="bg-white p-3 sm:p-4 flex flex-col justify-between">
                                        <span className="text-xs font-medium text-zinc-600">
                                            Fecha Registro
                                        </span>
                                        <span className="text-xs font-semibold text-zinc-900 mt-1 tabular-nums">
                                            {selectedEgreso.createdAt
                                                ? format(new Date(selectedEgreso.createdAt), 'dd/MM/yyyy')
                                                : '-'}
                                        </span>
                                        <span className="text-[11px] text-zinc-600 mt-1 font-mono"> {/* taste-skill-ignore */}
                                            {selectedEgreso.createdAt
                                                ? format(new Date(selectedEgreso.createdAt), 'HH:mm')
                                                : ''}{' '}
                                            hrs
                                        </span>
                                    </div>

                                    <div className="bg-white p-3 sm:p-4 flex flex-col justify-between">
                                        <span className="text-xs font-medium text-zinc-600">
                                            Sustento
                                        </span>
                                        <span className="text-xs font-semibold text-zinc-900 mt-1 truncate">
                                            {selectedEgreso.tipoDocumento || 'Gasto Interno'}
                                        </span>
                                        <span className="text-[11px] text-zinc-600 mt-1 font-mono tabular-nums"> {/* taste-skill-ignore */}
                                            {selectedEgreso.serie && selectedEgreso.numero
                                                ? `${selectedEgreso.serie}-${selectedEgreso.numero}`
                                                : 'Sin doc. fiscal'}
                                        </span>
                                    </div>
                                </div>

                                {/* Detail Key-Values */}
                                <div className="space-y-3 bg-zinc-50 rounded-lg p-4 border border-zinc-200 text-xs">
                                    <div className="space-y-1">
                                        <span className="text-[11px] text-zinc-600 uppercase tracking-wider block">
                                            Concepto o Justificación
                                        </span>
                                        <p className="text-zinc-800 leading-relaxed wrap-break-words">
                                            {selectedEgreso.descripcion || 'Sin justificación detallada'}
                                        </p>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 pt-2 border-t border-zinc-200">
                                        <div>
                                            <span className="text-[11px] text-zinc-600 uppercase tracking-wider block">
                                                Registrado por
                                            </span>
                                            <span className="text-zinc-950 font-medium">
                                                {selectedEgreso.createdByUser?.name || 'Personal en turno'}
                                            </span>
                                        </div>

                                        <div>
                                            <span className="text-[11px] text-zinc-600 uppercase tracking-wider block">
                                                ID Único de Operación
                                            </span>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <span className="text-zinc-700 font-mono text-[11px] truncate max-w-[150px]"> {/* taste-skill-ignore */}
                                                    {selectedEgreso.id}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopy(selectedEgreso.id, 'id')}
                                                    className="p-1 rounded text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                                                    title="Copiar ID"
                                                >
                                                    {copiedField === 'id' ? (
                                                        <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700" />
                                                    ) : (
                                                        <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Modal Actions */}
                                <div className="pt-2 flex items-center justify-end">
                                    <button
                                        type="button"
                                        onClick={() => setIsDetailOpen(false)}
                                        className="h-9 px-4 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 text-xs font-semibold transition-colors cursor-pointer"
                                    >
                                        Cerrar Expediente
                                    </button>
                                </div>
                            </div>
                        )}
                    </DialogPanel>
                </div>
            </Dialog>
        </div>
    );
}

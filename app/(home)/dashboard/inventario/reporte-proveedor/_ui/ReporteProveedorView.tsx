'use client';

import React, { useMemo, useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import {
    Dialog,
    DialogBackdrop,
    DialogPanel,
    DialogTitle,
} from '@headlessui/react';
import {
    ArrowDownTrayIcon,
    ArrowPathIcon,
    BuildingStorefrontIcon,
    CalendarDaysIcon,
    CheckCircleIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ChevronUpIcon,
    ClipboardDocumentCheckIcon,
    DocumentDuplicateIcon,
    EyeIcon,
    FunnelIcon,
    MagnifyingGlassIcon,
    PhoneIcon,
    PlusIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';
import { cn } from '@heroui/react';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import formatPrice from '@/lib/format-price';

export interface CompraItemDetalle {
    id: string;
    productoNombre: string;
    cantidad: number;
    precioCompra: number;
}

export interface CompraProveedorRow {
    id: string;
    monto: number;
    numeroComprobante: string;
    isACredito: boolean;
    numeroDiasCredito: number | null;
    estado: 'pagado' | 'pendiente';
    createdAt: string | null;
    fechaComprobante: string | null;
    cajaId: string;
    tipoComprobante: string;
    responsable: string;
    proveedor: {
        id: string;
        nombre: string;
        razonSocial: string | null;
        numeroDocumento: string | null;
        telefono: string | null;
        direccion: string | null;
    };
    items: CompraItemDetalle[];
}

export interface ProveedorOption {
    id: string;
    nombre: string;
    razonSocial: string | null;
    numeroDocumento: string | null;
    telefono: string | null;
    direccion: string | null;
    activo: boolean;
}

interface Props {
    compras: CompraProveedorRow[];
    proveedores: ProveedorOption[];
}

type DatePreset = 'all' | 'today' | 'week' | 'month' | 'month30' | 'prevMonth' | 'custom';
type CondicionFilter = 'all' | 'contado' | 'credito';
type SortField = 'fecha' | 'proveedor' | 'monto';
type SortDirection = 'asc' | 'desc';

function toInputDateValue(date: Date): string {
    return format(date, 'yyyy-MM-dd');
}

function parseStartOfDay(dateStr: string): number | null {
    if (!dateStr) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d, 0, 0, 0, 0).getTime();
}

function parseEndOfDay(dateStr: string): number | null {
    if (!dateStr) return null;
    const [y, m, d] = dateStr.split('-').map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d, 23, 59, 59, 999).getTime();
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0].charAt(0)}${parts[1].charAt(0)}`.toUpperCase();
    }
    return (parts[0] || 'P').slice(0, 2).toUpperCase();
}

const PRESETS: { key: Exclude<DatePreset, 'custom'>; label: string }[] = [
    { key: 'all', label: 'Todo' },
    { key: 'today', label: 'Hoy' },
    { key: 'week', label: 'Últimos 7 días' },
    { key: 'month', label: 'Este mes' },
    { key: 'month30', label: 'Últimos 30 días' },
    { key: 'prevMonth', label: 'Mes anterior' },
];

export default function ReporteProveedorView({ compras, proveedores }: Props) {
    const [selectedProveedorId, setSelectedProveedorId] = useState<string>('all');
    const [datePreset, setDatePreset] = useState<DatePreset>('all');
    const [fechaDesde, setFechaDesde] = useState<string>('');
    const [fechaHasta, setFechaHasta] = useState<string>('');
    const [condicionFilter, setCondicionFilter] = useState<CondicionFilter>('all');
    const [searchQuery, setSearchQuery] = useState<string>('');
    const [sortField, setSortField] = useState<SortField>('fecha');
    const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);
    const [page, setPage] = useState<number>(1);

    const [selectedCompra, setSelectedCompra] = useState<CompraProveedorRow | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    // Build complete supplier list (registered suppliers + any supplier referenced in compras)
    const supplierOptions = useMemo(() => {
        const countMap = new Map<string, number>();
        for (const c of compras) {
            if (c.proveedor.id) {
                countMap.set(c.proveedor.id, (countMap.get(c.proveedor.id) ?? 0) + 1);
            }
        }

        const merged = new Map<string, ProveedorOption & { comprasCount: number }>();
        for (const p of proveedores) {
            merged.set(p.id, { ...p, comprasCount: countMap.get(p.id) ?? 0 });
        }
        for (const c of compras) {
            if (c.proveedor.id && !merged.has(c.proveedor.id)) {
                merged.set(c.proveedor.id, {
                    id: c.proveedor.id,
                    nombre: c.proveedor.nombre,
                    razonSocial: c.proveedor.razonSocial,
                    numeroDocumento: c.proveedor.numeroDocumento,
                    telefono: c.proveedor.telefono,
                    direccion: c.proveedor.direccion,
                    activo: true,
                    comprasCount: countMap.get(c.proveedor.id) ?? 0,
                });
            }
        }

        return Array.from(merged.values()).sort((a, b) =>
            a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' })
        );
    }, [compras, proveedores]);

    const applyDatePreset = useCallback((preset: Exclude<DatePreset, 'custom'>) => {
        setDatePreset(preset);
        setPage(1);

        if (preset === 'all') {
            setFechaDesde('');
            setFechaHasta('');
            return;
        }

        const today = new Date();
        const end = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        let start = new Date(end);

        if (preset === 'week') {
            start.setDate(end.getDate() - 6);
        } else if (preset === 'month') {
            start = new Date(today.getFullYear(), today.getMonth(), 1);
        } else if (preset === 'month30') {
            start.setDate(end.getDate() - 29);
        } else if (preset === 'prevMonth') {
            start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
            const prevEnd = new Date(today.getFullYear(), today.getMonth(), 0);
            setFechaDesde(toInputDateValue(start));
            setFechaHasta(toInputDateValue(prevEnd));
            return;
        }

        setFechaDesde(toInputDateValue(start));
        setFechaHasta(toInputDateValue(end));
    }, []);

    // Filter compras by proveedor, fecha, condicion and search
    const filteredCompras = useMemo(() => {
        const startMs = parseStartOfDay(fechaDesde);
        const endMs = parseEndOfDay(fechaHasta);
        const q = searchQuery.trim().toLowerCase();

        return compras.filter((item) => {
            if (selectedProveedorId !== 'all' && item.proveedor.id !== selectedProveedorId) {
                return false;
            }

            if (startMs !== null || endMs !== null) {
                const rawDate = item.createdAt || item.fechaComprobante;
                if (!rawDate) return false;
                const itemMs = new Date(rawDate).getTime();
                if (startMs !== null && itemMs < startMs) return false;
                if (endMs !== null && itemMs > endMs) return false;
            }

            if (condicionFilter === 'credito' && !item.isACredito) return false;
            if (condicionFilter === 'contado' && item.isACredito) return false;

            if (q) {
                const itemsNames = item.items.map((i) => i.productoNombre.toLowerCase()).join(' ');
                const matches =
                    item.proveedor.nombre.toLowerCase().includes(q) ||
                    (item.proveedor.numeroDocumento || '').toLowerCase().includes(q) ||
                    item.numeroComprobante.toLowerCase().includes(q) ||
                    item.tipoComprobante.toLowerCase().includes(q) ||
                    item.responsable.toLowerCase().includes(q) ||
                    itemsNames.includes(q);
                if (!matches) return false;
            }

            return true;
        });
    }, [compras, selectedProveedorId, fechaDesde, fechaHasta, condicionFilter, searchQuery]);

    // Sort filtered rows
    const sortedCompras = useMemo(() => {
        return [...filteredCompras].sort((a, b) => {
            let cmp = 0;
            if (sortField === 'monto') {
                cmp = a.monto - b.monto;
            } else if (sortField === 'proveedor') {
                cmp = a.proveedor.nombre.localeCompare(b.proveedor.nombre, 'es', { sensitivity: 'base' });
            } else {
                const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                cmp = tA - tB;
            }
            return sortDirection === 'desc' ? -cmp : cmp;
        });
    }, [filteredCompras, sortField, sortDirection]);

    // Reconciled KPIs & supplier concentration computed strictly from filtered rows
    const stats = useMemo(() => {
        let totalMonto = 0;
        let totalUnidades = 0;
        let contadoCount = 0;
        let creditoCount = 0;
        let pendientesCount = 0;
        let pendientesMonto = 0;

        const bySupplier = new Map<
            string,
            { id: string; nombre: string; monto: number; count: number; pendientes: number }
        >();

        for (const item of filteredCompras) {
            totalMonto += item.monto;
            totalUnidades += item.items.reduce((acc, i) => acc + i.cantidad, 0);

            if (item.isACredito) {
                creditoCount += 1;
            } else {
                contadoCount += 1;
            }

            if (item.isACredito && item.estado === 'pendiente') {
                pendientesCount += 1;
                pendientesMonto += item.monto;
            }

            const key = item.proveedor.id || item.proveedor.nombre;
            const current = bySupplier.get(key) ?? {
                id: item.proveedor.id,
                nombre: item.proveedor.nombre,
                monto: 0,
                count: 0,
                pendientes: 0,
            };
            current.monto += item.monto;
            current.count += 1;
            if (item.isACredito && item.estado === 'pendiente') {
                current.pendientes += 1;
            }
            bySupplier.set(key, current);
        }

        const totalCount = filteredCompras.length;
        const ticketPromedio = totalCount > 0 ? totalMonto / totalCount : 0;
        const suppliersRanking = Array.from(bySupplier.values())
            .sort((a, b) => b.monto - a.monto)
            .map((entry) => ({
                ...entry,
                pct: totalMonto > 0 ? (entry.monto / totalMonto) * 100 : 0,
            }));

        return {
            totalMonto,
            totalCount,
            totalUnidades,
            contadoCount,
            creditoCount,
            pendientesCount,
            pendientesMonto,
            ticketPromedio,
            distinctSuppliers: bySupplier.size,
            suppliersRanking,
        };
    }, [filteredCompras]);

    const totalPages = Math.ceil(sortedCompras.length / rowsPerPage) || 1;

    useEffect(() => {
        if (page > totalPages) {
            setPage(1);
        }
    }, [page, totalPages]);

    const paginatedCompras = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return sortedCompras.slice(start, start + rowsPerPage);
    }, [sortedCompras, page, rowsPerPage]);

    const pageSubtotal = useMemo(
        () => paginatedCompras.reduce((sum, item) => sum + item.monto, 0),
        [paginatedCompras]
    );

    const selectedProveedorObj = useMemo(
        () => supplierOptions.find((p) => p.id === selectedProveedorId) ?? null,
        [supplierOptions, selectedProveedorId]
    );

    const hasActiveFilters =
        selectedProveedorId !== 'all' ||
        fechaDesde !== '' ||
        fechaHasta !== '' ||
        condicionFilter !== 'all' ||
        searchQuery.trim() !== '';

    const handleResetFilters = useCallback(() => {
        setSelectedProveedorId('all');
        setDatePreset('all');
        setFechaDesde('');
        setFechaHasta('');
        setCondicionFilter('all');
        setSearchQuery('');
        setPage(1);
    }, []);

    const handleSort = useCallback(
        (field: SortField) => {
            if (sortField === field) {
                setSortDirection((prev) => (prev === 'desc' ? 'asc' : 'desc'));
            } else {
                setSortField(field);
                setSortDirection(field === 'proveedor' ? 'asc' : 'desc');
            }
        },
        [sortField]
    );

    const handleCopy = useCallback((text: string, key: string) => {
        navigator.clipboard.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    }, []);

    const formatDateTime = useCallback((iso: string | null) => {
        if (!iso) return '-';
        try {
            return format(new Date(iso), 'dd MMM yyyy, HH:mm', { locale: es });
        } catch {
            return '-';
        }
    }, []);

    const formatDateOnly = useCallback((iso: string | null) => {
        if (!iso) return '-';
        try {
            return format(new Date(iso), 'dd MMM yyyy', { locale: es });
        } catch {
            return '-';
        }
    }, []);

    const handleExportCSV = useCallback(() => {
        if (sortedCompras.length === 0) return;

        const headers = [
            'Fecha Registro',
            'Fecha Comprobante',
            'Proveedor',
            'Documento Proveedor',
            'Tipo Comprobante',
            'N° Comprobante',
            'Condición',
            'Días Crédito',
            'Estado',
            'Responsable',
            'Productos',
            'Monto',
        ];

        const rows = sortedCompras.map((item) => {
            const regDate = item.createdAt ? format(new Date(item.createdAt), 'yyyy-MM-dd HH:mm') : '';
            const docDate = item.fechaComprobante
                ? format(new Date(item.fechaComprobante), 'yyyy-MM-dd')
                : '';
            const productosStr = item.items
                .map((i) => `${i.cantidad}x ${i.productoNombre}`)
                .join('; ');

            return [
                `"${regDate}"`,
                `"${docDate}"`,
                `"${item.proveedor.nombre.replace(/"/g, '""')}"`,
                `"${item.proveedor.numeroDocumento || ''}"`,
                `"${item.tipoComprobante}"`,
                `"${item.numeroComprobante}"`,
                `"${item.isACredito ? 'Crédito' : 'Contado'}"`,
                item.numeroDiasCredito ?? '',
                `"${item.estado === 'pagado' ? 'Pagado' : 'Pendiente'}"`,
                `"${item.responsable.replace(/"/g, '""')}"`,
                `"${productosStr.replace(/"/g, '""')}"`,
                item.monto.toFixed(2),
            ].join(',');
        });

        const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        const suffix = selectedProveedorObj
            ? `_${selectedProveedorObj.nombre.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
            : '';
        link.setAttribute('download', `compras_proveedor${suffix}_${format(new Date(), 'yyyyMMdd')}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, [sortedCompras, selectedProveedorObj]);

    const handleCopyResumen = useCallback((item: CompraProveedorRow) => {
        const fecha = item.createdAt ? format(new Date(item.createdAt), 'dd/MM/yyyy HH:mm') : '-';
        const cond = item.isACredito
            ? `Crédito${item.numeroDiasCredito ? ` (${item.numeroDiasCredito} días)` : ''}`
            : 'Contado';
        const productosText =
            item.items.length > 0
                ? `\nProductos:\n${item.items
                      .map((i) => `- ${i.cantidad} × ${i.productoNombre} (${formatPrice(i.precioCompra)})`)
                      .join('\n')}`
                : '';

        const summary = [
            `Proveedor: ${item.proveedor.nombre}`,
            `Comprobante: ${item.tipoComprobante} ${item.numeroComprobante}`,
            `Fecha: ${fecha}`,
            `Condición: ${cond} (${item.estado === 'pagado' ? 'Pagado' : 'Pendiente'})`,
            `Monto total: ${formatPrice(item.monto)}`,
            `Responsable: ${item.responsable}`,
        ].join('\n') + productosText;

        handleCopy(summary, `resumen-${item.id}`);
    }, [handleCopy]);

    return (
        <div className="w-full space-y-6 pb-12 font-sans">
            {/* 1. Header: Breadcrumb, Noun Title, Reconciled Finding Line & Primary Action */}
            <header className="space-y-3 border-b border-zinc-200 pb-5">
                <nav aria-label="Migas de pan" className="flex items-center gap-1.5 text-xs text-zinc-600">
                    <Link href="/dashboard/inventario" className="hover:text-zinc-950 transition-colors">
                        Inventario
                    </Link>
                    <span className="text-zinc-400">/</span>
                    <span className="text-zinc-900 font-medium">Reporte por proveedor</span>
                </nav>

                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="space-y-1">
                        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                            Compras por proveedor
                        </h1>
                        <p className="text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed tabular-nums">
                            {stats.totalCount > 0 ? (
                                <>
                                    <span className="font-medium text-zinc-950">
                                        {formatPrice(stats.totalMonto)}
                                    </span>{' '}
                                    en <span className="font-medium text-zinc-950">{stats.totalCount}</span>{' '}
                                    {stats.totalCount === 1 ? 'compra' : 'compras'} a{' '}
                                    <span className="font-medium text-zinc-950">{stats.distinctSuppliers}</span>{' '}
                                    {stats.distinctSuppliers === 1 ? 'proveedor' : 'proveedores'}
                                    {stats.pendientesCount > 0
                                        ? ` · ${stats.pendientesCount} ${
                                              stats.pendientesCount === 1
                                                  ? 'crédito pendiente'
                                                  : 'créditos pendientes'
                                          } (${formatPrice(stats.pendientesMonto)}).`
                                        : ' · Sin créditos pendientes en esta vista.'}
                                </>
                            ) : (
                                'Sin compras registradas para los criterios seleccionados.'
                            )}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={handleExportCSV}
                            disabled={sortedCompras.length === 0}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <ArrowDownTrayIcon className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Exportar CSV</span>
                        </button>

                        <Link
                            href="/dashboard/inventario/reabastecer"
                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors"
                        >
                            <PlusIcon className="w-3.5 h-3.5 stroke-2" />
                            <span>Nueva compra</span>
                        </Link>
                    </div>
                </div>
            </header>

            {/* 2. Divided Operational KPI Strip (Lead figure first, no icons in circles) */}
            <section
                aria-label="Resumen de compras filtradas"
                className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-xl overflow-hidden border border-zinc-200"
            >
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between space-y-2">
                    <span className="text-xs font-medium text-zinc-600">Total comprado</span>
                    <div className="text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                        {formatPrice(stats.totalMonto)}
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        <span className="font-medium text-zinc-900">{stats.contadoCount}</span> al contado ·{' '}
                        <span className="font-medium text-zinc-900">{stats.creditoCount}</span> a crédito
                    </p>
                </div>

                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between space-y-2">
                    <span className="text-xs font-medium text-zinc-600">Comprobantes</span>
                    <div className="flex items-baseline gap-1.5">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {stats.totalCount}
                        </span>
                        <span className="text-xs text-zinc-600">compras</span>
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        {stats.totalUnidades > 0
                            ? `${stats.totalUnidades} ${stats.totalUnidades === 1 ? 'unidad ingresada' : 'unidades ingresadas'}`
                            : 'Registradas en el rango'}
                    </p>
                </div>

                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between space-y-2">
                    <span className="text-xs font-medium text-zinc-600">Ticket promedio</span>
                    <div className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                        {formatPrice(stats.ticketPromedio)}
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        {stats.distinctSuppliers}{' '}
                        {stats.distinctSuppliers === 1 ? 'proveedor activo' : 'proveedores activos'}
                    </p>
                </div>

                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between space-y-2">
                    <span className="text-xs font-medium text-zinc-600">Crédito pendiente</span>
                    <div
                        className={cn(
                            'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                            stats.pendientesMonto > 0 ? 'text-amber-800' : 'text-zinc-950'
                        )}
                    >
                        {formatPrice(stats.pendientesMonto)}
                    </div>
                    <p className="text-xs text-zinc-600 tabular-nums">
                        {stats.pendientesCount > 0
                            ? `${stats.pendientesCount} ${stats.pendientesCount === 1 ? 'comprobante por liquidar' : 'comprobantes por liquidar'}`
                            : 'Todos los créditos liquidados'}
                    </p>
                </div>
            </section>

            {/* 3. Filter Panel: Proveedor + Fecha (Presets & Exact Range) + Condición + Search */}
            <section
                aria-label="Filtros por proveedor y fecha"
                className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 space-y-4"
            >
                {/* Row 1: Date Presets */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-zinc-200 pb-3.5">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-600">
                        <CalendarDaysIcon className="w-4 h-4 text-zinc-500 shrink-0" />
                        <span>Periodo de compra</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        {PRESETS.map((preset) => {
                            const isActive = datePreset === preset.key;
                            return (
                                <button
                                    key={preset.key}
                                    type="button"
                                    onClick={() => applyDatePreset(preset.key)}
                                    className={cn(
                                        'h-7 px-2.5 rounded-md text-xs font-medium border transition-colors cursor-pointer',
                                        isActive
                                            ? 'bg-zinc-900 border-zinc-900 text-white'
                                            : 'bg-white border-zinc-300 text-zinc-700 hover:bg-zinc-50 hover:border-zinc-400 hover:text-zinc-950'
                                    )}
                                >
                                    {preset.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Row 2: Proveedor selector, Date inputs, Condición & Search */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
                    {/* Proveedor Select */}
                    <div className="lg:col-span-4 space-y-1">
                        <label
                            htmlFor="filtro-proveedor"
                            className="block text-xs font-medium text-zinc-700"
                        >
                            Proveedor
                        </label>
                        <div className="relative">
                            <BuildingStorefrontIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                            <select
                                id="filtro-proveedor"
                                value={selectedProveedorId}
                                onChange={(e) => {
                                    setSelectedProveedorId(e.target.value);
                                    setPage(1);
                                }}
                                className="w-full h-9 pl-9 pr-8 appearance-none bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-950 focus:outline-hidden transition-colors cursor-pointer"
                            >
                                <option value="all">
                                    Todos los proveedores ({compras.length})
                                </option>
                                {supplierOptions.map((prov) => (
                                    <option key={prov.id} value={prov.id}>
                                        {prov.nombre}
                                        {prov.numeroDocumento ? ` · ${prov.numeroDocumento}` : ''} ({prov.comprasCount})
                                    </option>
                                ))}
                            </select>
                            <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                        </div>
                    </div>

                    {/* Fecha Desde */}
                    <div className="lg:col-span-2 space-y-1">
                        <label
                            htmlFor="filtro-fecha-desde"
                            className="block text-xs font-medium text-zinc-700"
                        >
                            Desde
                        </label>
                        <input
                            id="filtro-fecha-desde"
                            type="date"
                            value={fechaDesde}
                            max={fechaHasta || undefined}
                            onChange={(e) => {
                                setFechaDesde(e.target.value);
                                setDatePreset(e.target.value || fechaHasta ? 'custom' : 'all');
                                setPage(1);
                            }}
                            className="w-full h-9 px-2.5 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-950 tabular-nums focus:outline-hidden transition-colors"
                        />
                    </div>

                    {/* Fecha Hasta */}
                    <div className="lg:col-span-2 space-y-1">
                        <label
                            htmlFor="filtro-fecha-hasta"
                            className="block text-xs font-medium text-zinc-700"
                        >
                            Hasta
                        </label>
                        <input
                            id="filtro-fecha-hasta"
                            type="date"
                            value={fechaHasta}
                            min={fechaDesde || undefined}
                            onChange={(e) => {
                                setFechaHasta(e.target.value);
                                setDatePreset(fechaDesde || e.target.value ? 'custom' : 'all');
                                setPage(1);
                            }}
                            className="w-full h-9 px-2.5 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-950 tabular-nums focus:outline-hidden transition-colors"
                        />
                    </div>

                    {/* Condición */}
                    <div className="lg:col-span-2 space-y-1">
                        <label
                            htmlFor="filtro-condicion"
                            className="block text-xs font-medium text-zinc-700"
                        >
                            Condición
                        </label>
                        <div className="relative">
                            <FunnelIcon className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                            <select
                                id="filtro-condicion"
                                value={condicionFilter}
                                onChange={(e) => {
                                    setCondicionFilter(e.target.value as CondicionFilter);
                                    setPage(1);
                                }}
                                className="w-full h-9 pl-8 pr-7 appearance-none bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-950 focus:outline-hidden transition-colors cursor-pointer"
                            >
                                <option value="all">Todas</option>
                                <option value="contado">Contado</option>
                                <option value="credito">Crédito</option>
                            </select>
                            <ChevronDownIcon className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                        </div>
                    </div>

                    {/* Search input */}
                    <div className="sm:col-span-2 lg:col-span-2 space-y-1">
                        <label
                            htmlFor="filtro-busqueda"
                            className="block text-xs font-medium text-zinc-700"
                        >
                            Buscar
                        </label>
                        <div className="relative">
                            <MagnifyingGlassIcon className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                            <input
                                id="filtro-busqueda"
                                type="text"
                                value={searchQuery}
                                onChange={(e) => {
                                    setSearchQuery(e.target.value);
                                    setPage(1);
                                }}
                                placeholder="Comprobante, producto..."
                                className="w-full h-9 pl-8 pr-7 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-950 placeholder:text-zinc-500 focus:outline-hidden transition-colors"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchQuery('');
                                        setPage(1);
                                    }}
                                    aria-label="Limpiar búsqueda"
                                    className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-950 cursor-pointer"
                                >
                                    <XMarkIcon className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {hasActiveFilters && (
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-100 text-xs text-zinc-600">
                        <span className="tabular-nums">
                            Mostrando <strong className="text-zinc-950 font-medium">{filteredCompras.length}</strong> de{' '}
                            <strong className="text-zinc-950 font-medium">{compras.length}</strong> compras totales
                        </span>
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700 hover:text-zinc-950 transition-colors cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Restablecer filtros</span>
                        </button>
                    </div>
                )}
            </section>

            {/* 4. Signature Element: Supplier Concentration Ranking or Selected Supplier Summary */}
            {selectedProveedorObj ? (
                <section
                    aria-label="Resumen del proveedor seleccionado"
                    className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                    <div className="flex items-center gap-3 min-w-0">
                        <div className="size-9 rounded-full bg-white border border-zinc-200 flex items-center justify-center text-xs font-semibold text-zinc-800 shrink-0">
                            {getInitials(selectedProveedorObj.nombre)}
                        </div>
                        <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-sm font-semibold text-zinc-950 truncate">
                                    {selectedProveedorObj.nombre}
                                </h2>
                                {selectedProveedorObj.numeroDocumento && (
                                    <span className="text-xs text-zinc-600 tabular-nums">
                                        Doc: {selectedProveedorObj.numeroDocumento}
                                    </span>
                                )}
                            </div>
                            <p className="text-xs text-zinc-600 truncate">
                                {[selectedProveedorObj.telefono, selectedProveedorObj.direccion]
                                    .filter(Boolean)
                                    .join(' · ') || 'Sin datos de contacto adicionales'}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setSelectedProveedorId('all');
                            setPage(1);
                        }}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
                    >
                        <XMarkIcon className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Ver todos los proveedores</span>
                    </button>
                </section>
            ) : (
                stats.suppliersRanking.length > 0 && (
                    <section
                        aria-label="Participación de gasto por proveedor"
                        className="rounded-xl border border-zinc-200 bg-white p-4 sm:p-5 space-y-3"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-sm font-semibold text-zinc-950">
                                Compras por proveedor
                            </h2>
                            <span className="text-xs text-zinc-600 tabular-nums">
                                Haz clic en un proveedor para filtrar
                            </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                            {stats.suppliersRanking.slice(0, 6).map((sup, index) => (
                                <button
                                    key={sup.id || sup.nombre}
                                    type="button"
                                    onClick={() => {
                                        if (sup.id) {
                                            setSelectedProveedorId(sup.id);
                                            setPage(1);
                                        }
                                    }}
                                    className="p-3 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300 text-left transition-colors space-y-2 cursor-pointer"
                                >
                                    <div className="flex items-baseline justify-between gap-2">
                                        <span className="text-xs font-medium text-zinc-950 truncate">
                                            {sup.nombre}
                                        </span>
                                        <span className="text-xs font-semibold text-zinc-950 tabular-nums shrink-0">
                                            {formatPrice(sup.monto)}
                                        </span>
                                    </div>
                                    <div className="w-full h-1 rounded-full bg-zinc-100 overflow-hidden">
                                        <div
                                            className={cn(
                                                'h-full rounded-full',
                                                index === 0 ? 'bg-zinc-900' : 'bg-zinc-400'
                                            )}
                                            style={{ width: `${Math.min(100, Math.max(2, sup.pct))}%` }}
                                        />
                                    </div>
                                    <div className="flex items-center justify-between text-xs text-zinc-600 tabular-nums">
                                        <span>
                                            {sup.count} {sup.count === 1 ? 'compra' : 'compras'}
                                            {sup.pendientes > 0 ? ` · ${sup.pendientes} pend.` : ''}
                                        </span>
                                        <span>{sup.pct.toFixed(1)}%</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </section>
                )
            )}

            {/* 5. Main Purchases Data Table */}
            <section
                aria-label="Listado de compras realizadas"
                className="rounded-xl border border-zinc-200 bg-white overflow-hidden"
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                                <th className="py-3 px-4 font-medium">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('fecha')}
                                        className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                    >
                                        <span>Fecha</span>
                                        {sortField === 'fecha' &&
                                            (sortDirection === 'asc' ? (
                                                <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            ) : (
                                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            ))}
                                    </button>
                                </th>
                                <th className="py-3 px-4 font-medium">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('proveedor')}
                                        className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                    >
                                        <span>Proveedor</span>
                                        {sortField === 'proveedor' &&
                                            (sortDirection === 'asc' ? (
                                                <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            ) : (
                                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            ))}
                                    </button>
                                </th>
                                <th className="py-3 px-4 font-medium">Comprobante</th>
                                <th className="py-3 px-4 font-medium">Condición</th>
                                <th className="py-3 px-4 font-medium">Estado</th>
                                <th className="py-3 px-4 font-medium">Responsable</th>
                                <th className="py-3 px-4 font-medium text-right">
                                    <button
                                        type="button"
                                        onClick={() => handleSort('monto')}
                                        className="inline-flex items-center justify-end gap-1 hover:text-zinc-950 transition-colors cursor-pointer ml-auto"
                                    >
                                        <span>Monto</span>
                                        {sortField === 'monto' &&
                                            (sortDirection === 'asc' ? (
                                                <ChevronUpIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            ) : (
                                                <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-900" />
                                            ))}
                                    </button>
                                </th>
                                <th className="py-3 px-4 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-zinc-100 text-xs">
                            {paginatedCompras.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="py-14 px-4 text-center">
                                        <div className="max-w-sm mx-auto space-y-2">
                                            <ClipboardDocumentCheckIcon className="w-8 h-8 mx-auto text-zinc-400 stroke-1" />
                                            <p className="text-sm font-medium text-zinc-900">
                                                No se encontraron compras
                                            </p>
                                            <p className="text-xs text-zinc-600">
                                                {hasActiveFilters
                                                    ? 'Ninguna compra coincide con el proveedor o rango de fechas seleccionado.'
                                                    : 'Aún no se han registrado compras a proveedores.'}
                                            </p>
                                            {hasActiveFilters && (
                                                <button
                                                    type="button"
                                                    onClick={handleResetFilters}
                                                    className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-800 hover:text-zinc-950 underline underline-offset-4 cursor-pointer"
                                                >
                                                    Restablecer filtros
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                paginatedCompras.map((item) => {
                                    const totalItems = item.items.reduce((acc, i) => acc + i.cantidad, 0);
                                    return (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-zinc-50 transition-colors"
                                        >
                                            {/* 1. Fecha */}
                                            <td className="py-3 px-4 align-middle whitespace-nowrap tabular-nums">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-medium text-zinc-900">
                                                        {formatDateTime(item.createdAt)}
                                                    </span>
                                                    {item.fechaComprobante && (
                                                        <span className="text-[11px] text-zinc-600">
                                                            Doc: {formatDateOnly(item.fechaComprobante)}
                                                        </span>
                                                    )}
                                                </div>
                                            </td>

                                            {/* 2. Proveedor */}
                                            <td className="py-3 px-4 align-middle">
                                                <div className="flex items-center gap-2.5 min-w-[180px]">
                                                    <div className="size-7 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-[11px] font-semibold text-zinc-700 shrink-0">
                                                        {getInitials(item.proveedor.nombre)}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                if (item.proveedor.id) {
                                                                    setSelectedProveedorId(item.proveedor.id);
                                                                    setPage(1);
                                                                }
                                                            }}
                                                            className="text-xs font-semibold text-zinc-950 hover:underline underline-offset-2 truncate block text-left max-w-[200px] cursor-pointer"
                                                            title={`Filtrar compras de ${item.proveedor.nombre}`}
                                                        >
                                                            {item.proveedor.nombre}
                                                        </button>
                                                        <span className="text-[11px] text-zinc-600 tabular-nums truncate block max-w-[200px]">
                                                            {item.proveedor.numeroDocumento
                                                                ? `Doc: ${item.proveedor.numeroDocumento}`
                                                                : item.proveedor.telefono || 'Sin documento'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 3. Comprobante */}
                                            <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-medium text-zinc-900 tabular-nums">
                                                        {item.tipoComprobante} · {item.numeroComprobante}
                                                    </span>
                                                    <span className="text-[11px] text-zinc-600 tabular-nums">
                                                        {item.items.length > 0
                                                            ? `${item.items.length} ${item.items.length === 1 ? 'producto' : 'productos'} (${totalItems} und.)`
                                                            : 'Sin desglose de ítems'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 4. Condición */}
                                            <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                {item.isACredito ? (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border bg-amber-50 text-amber-800 border-amber-200">
                                                        Crédito{item.numeroDiasCredito ? ` · ${item.numeroDiasCredito}d` : ''}
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border bg-zinc-100 text-zinc-700 border-zinc-200">
                                                        Contado
                                                    </span>
                                                )}
                                            </td>

                                            {/* 5. Estado */}
                                            <td className="py-3 px-4 align-middle whitespace-nowrap">
                                                {item.estado === 'pagado' ? (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border bg-emerald-50 text-emerald-800 border-emerald-200">
                                                        <span className="size-1.5 rounded-full bg-emerald-600 shrink-0" />
                                                        <span>Pagado</span>
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border bg-amber-50 text-amber-800 border-amber-200">
                                                        <span className="size-1.5 rounded-full bg-amber-600 shrink-0" />
                                                        <span>Pendiente</span>
                                                    </span>
                                                )}
                                            </td>

                                            {/* 6. Responsable */}
                                            <td className="py-3 px-4 align-middle whitespace-nowrap text-zinc-700">
                                                {item.responsable}
                                            </td>

                                            {/* 7. Monto */}
                                            <td className="py-3 px-4 align-middle text-right whitespace-nowrap tabular-nums">
                                                <span className="text-sm font-semibold text-zinc-950">
                                                    {formatPrice(item.monto)}
                                                </span>
                                            </td>

                                            {/* 8. Acciones */}
                                            <td className="py-3 px-4 align-middle text-right whitespace-nowrap">
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedCompra(item)}
                                                    className="inline-flex items-center gap-1 h-7 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                                                >
                                                    <EyeIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                    <span>Detalle</span>
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>

                        {/* Arithmetic reconciliation footer */}
                        {paginatedCompras.length > 0 && (
                            <tfoot className="border-t border-zinc-200 bg-zinc-50 text-xs">
                                <tr>
                                    <td colSpan={6} className="py-3 px-4 text-zinc-600">
                                        Subtotal en página ({paginatedCompras.length}{' '}
                                        {paginatedCompras.length === 1 ? 'compra' : 'compras'})
                                        {sortedCompras.length > paginatedCompras.length && (
                                            <span className="ml-2">
                                                · Total filtrado ({sortedCompras.length}):{' '}
                                                <strong className="text-zinc-950 font-medium tabular-nums">
                                                    {formatPrice(stats.totalMonto)}
                                                </strong>
                                            </span>
                                        )}
                                    </td>
                                    <td className="py-3 px-4 text-right font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                                        {formatPrice(pageSubtotal)}
                                    </td>
                                    <td className="py-3 px-4" />
                                </tr>
                            </tfoot>
                        )}
                    </table>
                </div>

                {/* Pagination Footer */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-zinc-200 bg-zinc-50 text-xs text-zinc-600">
                    <div className="flex items-center gap-2.5 tabular-nums">
                        <span>
                            Mostrando{' '}
                            <strong className="text-zinc-950 font-medium">
                                {sortedCompras.length === 0 ? 0 : (page - 1) * rowsPerPage + 1}–
                                {Math.min(page * rowsPerPage, sortedCompras.length)}
                            </strong>{' '}
                            de <strong className="text-zinc-950 font-medium">{sortedCompras.length}</strong> compras
                        </span>
                        <label className="hidden sm:inline-flex items-center gap-1.5">
                            <span>Filas:</span>
                            <select
                                aria-label="Filas por página"
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="bg-white border border-zinc-300 rounded-md px-2 py-1 text-xs text-zinc-900 focus:outline-hidden focus:border-zinc-900 cursor-pointer"
                            >
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                        </label>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            disabled={page <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <ChevronLeftIcon className="w-3.5 h-3.5" />
                            <span>Anterior</span>
                        </button>

                        <span className="px-2 text-xs text-zinc-600 tabular-nums">
                            Página <strong className="text-zinc-950 font-medium">{page}</strong> de{' '}
                            <strong className="text-zinc-950 font-medium">{totalPages}</strong>
                        </span>

                        <button
                            type="button"
                            disabled={page >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-100 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <span>Siguiente</span>
                            <ChevronRightIcon className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </section>

            {/* 6. Detail Dialog Modal */}
            <Dialog
                open={Boolean(selectedCompra)}
                onClose={() => setSelectedCompra(null)}
                className="relative z-50"
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-zinc-950/40 transition-opacity data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out"
                />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel
                        transition
                        className="w-full max-w-xl transform overflow-hidden rounded-xl bg-white border border-zinc-200 p-5 sm:p-6 text-left shadow-lg transition-[opacity,transform] data-closed:scale-95 data-closed:opacity-0 data-enter:duration-200 data-enter:ease-out data-leave:duration-150 data-leave:ease-out" // taste-skill-ignore
                    >
                        {selectedCompra && (
                            <div className="space-y-5">
                                {/* Header */}
                                <div className="flex items-start justify-between gap-3 pb-4 border-b border-zinc-200">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span
                                                className={cn(
                                                    'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border',
                                                    selectedCompra.estado === 'pagado'
                                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                        : 'bg-amber-50 text-amber-800 border-amber-200'
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        'size-1.5 rounded-full',
                                                        selectedCompra.estado === 'pagado'
                                                            ? 'bg-emerald-600'
                                                            : 'bg-amber-600'
                                                    )}
                                                />
                                                <span>
                                                    {selectedCompra.estado === 'pagado' ? 'Pagado' : 'Pendiente'}
                                                </span>
                                            </span>
                                            <span className="text-xs text-zinc-600 tabular-nums">
                                                {selectedCompra.tipoComprobante} · {selectedCompra.numeroComprobante}
                                            </span>
                                        </div>
                                        <DialogTitle as="h2" className="text-lg font-semibold text-zinc-950 tracking-tight">
                                            {selectedCompra.proveedor.nombre}
                                        </DialogTitle>
                                        <p className="text-xs text-zinc-600 mt-0.5 tabular-nums">
                                            Registrado el {formatDateTime(selectedCompra.createdAt)} por{' '}
                                            {selectedCompra.responsable}
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedCompra(null)}
                                        aria-label="Cerrar detalle de compra"
                                        className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                    >
                                        <XMarkIcon className="w-5 h-5" />
                                    </button>
                                </div>

                                {/* 3-column financial summary */}
                                <div className="grid grid-cols-3 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200 text-xs">
                                    <div className="bg-white p-3.5 flex flex-col justify-between">
                                        <span className="text-zinc-600">Monto total</span>
                                        <span className="text-base sm:text-lg font-semibold text-zinc-950 mt-1 tabular-nums">
                                            {formatPrice(selectedCompra.monto)}
                                        </span>
                                    </div>
                                    <div className="bg-white p-3.5 flex flex-col justify-between">
                                        <span className="text-zinc-600">Condición</span>
                                        <span className="text-sm font-semibold text-zinc-950 mt-1">
                                            {selectedCompra.isACredito
                                                ? `Crédito${selectedCompra.numeroDiasCredito ? ` (${selectedCompra.numeroDiasCredito}d)` : ''}`
                                                : 'Contado'}
                                        </span>
                                    </div>
                                    <div className="bg-white p-3.5 flex flex-col justify-between">
                                        <span className="text-zinc-600">Fecha documento</span>
                                        <span className="text-sm font-semibold text-zinc-950 mt-1 tabular-nums">
                                            {formatDateOnly(selectedCompra.fechaComprobante || selectedCompra.createdAt)}
                                        </span>
                                    </div>
                                </div>

                                {/* Supplier Info */}
                                <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-3.5 text-xs space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-zinc-900">Datos del proveedor</span>
                                        {selectedCompra.proveedor.telefono && (
                                            <a
                                                href={`tel:${selectedCompra.proveedor.telefono}`}
                                                className="inline-flex items-center gap-1 text-zinc-700 hover:text-zinc-950 font-medium"
                                            >
                                                <PhoneIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span className="tabular-nums">{selectedCompra.proveedor.telefono}</span>
                                            </a>
                                        )}
                                    </div>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-zinc-600">
                                        {selectedCompra.proveedor.numeroDocumento && (
                                            <span className="tabular-nums">
                                                Doc: <strong className="text-zinc-900 font-medium">{selectedCompra.proveedor.numeroDocumento}</strong>
                                            </span>
                                        )}
                                        {selectedCompra.proveedor.razonSocial && (
                                            <span>
                                                Razón social: <strong className="text-zinc-900 font-medium">{selectedCompra.proveedor.razonSocial}</strong>
                                            </span>
                                        )}
                                        {selectedCompra.proveedor.direccion && (
                                            <span>Dirección: {selectedCompra.proveedor.direccion}</span>
                                        )}
                                    </div>
                                </div>

                                {/* Purchased Items Table */}
                                <div className="rounded-lg border border-zinc-200 overflow-hidden">
                                    <table className="w-full text-left border-collapse text-xs">
                                        <thead>
                                            <tr className="border-b border-zinc-200 bg-zinc-50 text-zinc-600">
                                                <th className="py-2 px-3 font-medium">Producto</th>
                                                <th className="py-2 px-3 font-medium text-right">Cant.</th>
                                                <th className="py-2 px-3 font-medium text-right">P. Compra</th>
                                                <th className="py-2 px-3 font-medium text-right">Subtotal</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-zinc-100">
                                            {selectedCompra.items.length === 0 ? (
                                                <tr>
                                                    <td colSpan={4} className="py-6 px-3 text-center text-zinc-600">
                                                        Esta compra no tiene desglose individual de productos registrado.
                                                    </td>
                                                </tr>
                                            ) : (
                                                selectedCompra.items.map((prod) => (
                                                    <tr key={prod.id}>
                                                        <td className="py-2 px-3 text-zinc-900 font-medium">
                                                            {prod.productoNombre}
                                                        </td>
                                                        <td className="py-2 px-3 text-right text-zinc-700 tabular-nums">
                                                            {prod.cantidad}
                                                        </td>
                                                        <td className="py-2 px-3 text-right text-zinc-700 tabular-nums">
                                                            {formatPrice(prod.precioCompra)}
                                                        </td>
                                                        <td className="py-2 px-3 text-right text-zinc-950 font-semibold tabular-nums">
                                                            {formatPrice(prod.cantidad * prod.precioCompra)}
                                                        </td>
                                                    </tr>
                                                ))
                                            )}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Footer Actions */}
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-3 border-t border-zinc-200">
                                    <button
                                        type="button"
                                        onClick={() => handleCopyResumen(selectedCompra)}
                                        className={cn(
                                            'w-full sm:w-auto inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer',
                                            copiedKey === `resumen-${selectedCompra.id}`
                                                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                                : 'bg-white border-zinc-300 text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950'
                                        )}
                                    >
                                        {copiedKey === `resumen-${selectedCompra.id}` ? (
                                            <>
                                                <CheckCircleIcon className="w-4 h-4 text-emerald-700" />
                                                <span>Resumen copiado</span>
                                            </>
                                        ) : (
                                            <>
                                                <DocumentDuplicateIcon className="w-4 h-4 text-zinc-500" />
                                                <span>Copiar resumen</span>
                                            </>
                                        )}
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setSelectedCompra(null)}
                                        className="w-full sm:w-auto h-9 px-4 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-800 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                                    >
                                        Cerrar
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

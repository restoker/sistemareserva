'use client';

import React, { useMemo, useState, useCallback, ChangeEvent, Key } from 'react';
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Tooltip,
    cn,
} from '@heroui/react';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Egresos } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import ModalAnularEgreso from './ModalAnularEgreso';
import {
    PlusIcon,
    FunnelIcon,
    Squares2X2Icon,
    MagnifyingGlassIcon,
    EllipsisVerticalIcon,
    ChevronDownIcon,
    CalendarIcon,
    DocumentTextIcon,
    ArrowPathIcon,
    PencilSquareIcon,
    ExclamationTriangleIcon,
    XMarkIcon,
    ChartBarIcon,
    EyeIcon,
    DocumentDuplicateIcon,
    CheckCircleIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    TagIcon,
} from '@heroicons/react/24/outline';

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
}

export const columns = [
    { name: 'ID', uid: 'id' },
    { name: 'Motivo', uid: 'motivo', sortable: true },
    { name: 'Descripción', uid: 'descripcion' },
    { name: 'Monto', uid: 'monto', sortable: true },
    { name: 'Estado', uid: 'estado', sortable: true },
    { name: 'Fecha registro', uid: 'creado', sortable: true },
    { name: 'Serie', uid: 'serie' },
    { name: 'Número', uid: 'numero' },
    { name: 'Comprobante', uid: 'tipo' },
    { name: 'Fecha comprobante', uid: 'fecha' },
    { name: 'Acciones', uid: 'actions' },
];

export const statusOptions = [
    { id: 'all', label: 'Todos los estados' },
    { id: 'activo', label: 'Activo' },
    { id: 'anulado', label: 'Anulado' },
];

export const motivoOptions = [
    { id: 'all', label: 'Todos los motivos' },
    { id: 'compras', label: 'Compras' },
    { id: 'servicios', label: 'Servicios' },
    { id: 'remuneracion', label: 'Remuneración' },
    { id: 'administrativo', label: 'Administrativo' },
    { id: 'caja-fuerte', label: 'Caja Fuerte' },
];

const INITIAL_VISIBLE_COLUMNS = ['motivo', 'descripcion', 'monto', 'estado', 'creado', 'actions'];

export default function TablaEgresos({ egresos }: { egresos: Egresos[] }) {
    const router = useRouter();

    // Modals state
    const [openModalAnular, setOpenModalAnular] = useState(false);
    const [idEgresoToAnular, setIdEgresoToAnular] = useState<string | null>(null);
    const [isDetailOpen, setIsDetailOpen] = useState(false);
    const [selectedEgreso, setSelectedEgreso] = useState<Egresos | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    // Filtering, sorting and pagination state
    const [filterValue, setFilterValue] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [motivoFilter, setMotivoFilter] = useState<string>('all');
    const [visibleColumns, setVisibleColumns] = useState<Set<string>>(new Set(INITIAL_VISIBLE_COLUMNS));
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [sortDescriptor, setSortDescriptor] = useState<{
        column: string;
        direction: 'ascending' | 'descending';
    }>({
        column: 'creado',
        direction: 'descending',
    });

    // Operational metrics
    const stats = useMemo(() => {
        const totalCount = egresos.length;
        const activos = egresos.filter((e) => e.estado === 'activo');
        const anulados = egresos.filter((e) => e.estado === 'anulado');

        const totalMontoActivo = activos.reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0);
        const totalMontoAnulado = anulados.reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0);
        const promedio = activos.length > 0 ? totalMontoActivo / activos.length : 0;
        const maxEgreso = activos.length > 0 ? Math.max(...activos.map((e) => Number(e.monto) || 0)) : 0;

        return {
            totalCount,
            activosCount: activos.length,
            anuladosCount: anulados.length,
            totalMontoActivo,
            totalMontoAnulado,
            promedio,
            maxEgreso,
        };
    }, [egresos]);

    // Format helpers
    const formatDate = useCallback((date: Date | string | null | undefined, includeTime = true) => {
        if (!date) return '-';
        try {
            const d = new Date(date);
            return format(d, includeTime ? 'dd MMM yyyy, HH:mm' : 'dd MMM yyyy', { locale: es });
        } catch {
            return String(date);
        }
    }, []);

    const handleCopy = useCallback((text: string, fieldKey: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(fieldKey);
        setTimeout(() => setCopiedField(null), 2000);
    }, []);

    const handleInspect = useCallback((item: Egresos) => {
        setSelectedEgreso(item);
        setIsDetailOpen(true);
    }, []);

    const hasSearchFilter = Boolean(filterValue.trim());
    const hasActiveFilters =
        hasSearchFilter || statusFilter !== 'all' || motivoFilter !== 'all';

    const onResetFilters = useCallback(() => {
        setFilterValue('');
        setStatusFilter('all');
        setMotivoFilter('all');
        setPage(1);
    }, []);

    const headerColumns = useMemo(() => {
        return columns.filter((col) => visibleColumns.has(col.uid));
    }, [visibleColumns]);

    // Filtering logic
    const filteredItems = useMemo(() => {
        let result = [...egresos];

        if (hasSearchFilter) {
            const query = filterValue.toLowerCase().trim();
            result = result.filter(
                (item) =>
                    (item.motivo && item.motivo.toLowerCase().includes(query)) ||
                    (item.descripcion && item.descripcion.toLowerCase().includes(query)) ||
                    (item.monto && item.monto.toString().includes(query)) ||
                    (item.serie && item.serie.toLowerCase().includes(query)) ||
                    (item.numero && item.numero.toLowerCase().includes(query)) ||
                    (item.tipoDocumento && item.tipoDocumento.toLowerCase().includes(query))
            );
        }

        if (statusFilter !== 'all') {
            result = result.filter((item) => item.estado === statusFilter);
        }

        if (motivoFilter !== 'all') {
            result = result.filter((item) => item.motivo === motivoFilter);
        }

        return result;
    }, [egresos, filterValue, statusFilter, motivoFilter, hasSearchFilter]);

    // Sorting logic
    const sortedItems = useMemo(() => {
        return [...filteredItems].sort((a: Egresos, b: Egresos) => {
            let first: string | number = (a[sortDescriptor.column as keyof Egresos] as string | number) ?? '';
            let second: string | number = (b[sortDescriptor.column as keyof Egresos] as string | number) ?? '';

            if (sortDescriptor.column === 'monto') {
                first = Number(a.monto) || 0;
                second = Number(b.monto) || 0;
            } else if (sortDescriptor.column === 'creado' || sortDescriptor.column === 'createdAt') {
                first = new Date(a.createdAt || 0).getTime();
                second = new Date(b.createdAt || 0).getTime();
            } else if (sortDescriptor.column === 'fecha') {
                first = new Date(a.fecha || 0).getTime();
                second = new Date(b.fecha || 0).getTime();
            } else if (typeof first === 'string' && typeof second === 'string') {
                first = first.toLowerCase();
                second = second.toLowerCase();
            }

            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === 'descending' ? -cmp : cmp;
        });
    }, [filteredItems, sortDescriptor]);

    // Pagination
    const totalPages = Math.ceil(sortedItems.length / rowsPerPage) || 1;

    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return sortedItems.slice(start, start + rowsPerPage);
    }, [sortedItems, page, rowsPerPage]);

    // Cell renderer
    const renderCell = useCallback(
        (item: Egresos, columnKey: Key) => {
            switch (columnKey) {
                case 'motivo':
                    return (
                        <div className="flex flex-col py-0.5">
                            <span className="font-semibold text-xs text-zinc-950 transition-colors">
                                {capitalize(item.motivo)}
                            </span>
                            {item.tipoDocumento && (
                                <span className="text-[11px] text-zinc-600 tracking-tight mt-0.5">
                                    {item.tipoDocumento}
                                    {item.serie && item.numero ? ` • ${item.serie}-${item.numero}` : ''}
                                </span>
                            )}
                        </div>
                    );

                case 'descripcion':
                    return (
                        <div className="max-w-[280px]">
                            <p
                                className="text-xs text-zinc-700 line-clamp-2 leading-relaxed"
                                title={item.descripcion}
                            >
                                {item.descripcion || 'Sin descripción registrada'}
                            </p>
                        </div>
                    );

                case 'monto':
                    return (
                        <div className="text-sm font-semibold tracking-tight tabular-nums text-zinc-950 text-right">
                            {formatPrice(Number(item.monto) || 0)}
                        </div>
                    );

                case 'estado': {
                    const isActivo = item.estado === 'activo';
                    const isAnulado = item.estado === 'anulado';

                    return (
                        <span
                            className={cn(
                                'inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium border',
                                isActivo
                                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                    : isAnulado
                                        ? 'bg-rose-50 text-rose-800 border-rose-200'
                                        : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                            )}
                        >
                            <span
                                className={cn(
                                    'w-1.5 h-1.5 rounded-full mr-1.5 shrink-0',
                                    isActivo ? 'bg-emerald-600' : isAnulado ? 'bg-rose-600' : 'bg-zinc-500'
                                )}
                            />
                            {capitalize(item.estado || 'activo')}
                        </span>
                    );
                }

                case 'creado':
                    return (
                        <div className="flex items-center gap-1.5 text-xs text-zinc-700 tabular-nums">
                            <CalendarIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>{formatDate(item.createdAt)}</span>
                        </div>
                    );

                case 'serie':
                    return item.serie ? (
                        <span className="text-xs text-zinc-800 bg-zinc-50 px-2 py-0.5 rounded border border-zinc-200 tabular-nums">
                            {item.serie}
                        </span>
                    ) : (
                        <span className="text-zinc-500 text-xs">-</span>
                    );

                case 'numero':
                    return item.numero ? (
                        <span className="text-xs text-zinc-800 bg-zinc-50 px-2 py-0.5 rounded border border-zinc-200 tabular-nums">
                            {item.numero}
                        </span>
                    ) : (
                        <span className="text-zinc-500 text-xs">-</span>
                    );

                case 'tipo':
                    return (
                        <span className="text-xs text-zinc-700">
                            {item.tipoDocumento || 'Sin comprobante'}
                        </span>
                    );

                case 'fecha':
                    return (
                        <span className="text-xs text-zinc-600 tabular-nums">
                            {formatDate(item.fecha, false)}
                        </span>
                    );

                case 'actions':
                    return (
                        <div className="flex items-center justify-end gap-1">
                            <Tooltip content="Ver detalle completo" className="bg-zinc-900 text-white text-xs">
                                <button
                                    type="button"
                                    onClick={() => handleInspect(item)}
                                    className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 hover:border-zinc-300 text-zinc-600 hover:text-zinc-950 transition-colors cursor-pointer"
                                    aria-label="Ver detalle del egreso"
                                >
                                    <EyeIcon className="w-3.5 h-3.5" />
                                </button>
                            </Tooltip>

                            <Tooltip content="Editar egreso" className="bg-zinc-900 text-white text-xs">
                                <button
                                    type="button"
                                    onClick={() => router.push(`/dashboard/egresos/${item.id}`)}
                                    className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 hover:border-zinc-300 text-zinc-600 hover:text-zinc-950 transition-colors cursor-pointer"
                                    aria-label="Editar egreso"
                                >
                                    <PencilSquareIcon className="w-3.5 h-3.5" />
                                </button>
                            </Tooltip>

                            {item.estado === 'activo' && (
                                <Tooltip content="Anular egreso" className="bg-zinc-900 text-rose-200 text-xs">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIdEgresoToAnular(item.id);
                                            setOpenModalAnular(true);
                                        }}
                                        className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-rose-50 text-zinc-600 hover:text-rose-700 hover:border-rose-200 transition-colors cursor-pointer"
                                        aria-label="Anular egreso"
                                    >
                                        <ExclamationTriangleIcon className="w-3.5 h-3.5" />
                                    </button>
                                </Tooltip>
                            )}

                            <Menu as="div" className="relative inline-block text-left">
                                <MenuButton
                                    className="p-1.5 rounded-lg border border-zinc-200 bg-white hover:bg-zinc-100 hover:border-zinc-300 text-zinc-600 hover:text-zinc-950 transition-colors cursor-pointer"
                                    aria-label="Más opciones"
                                >
                                    <EllipsisVerticalIcon className="w-3.5 h-3.5" />
                                </MenuButton>

                                <MenuItems
                                    transition
                                    anchor={{ to: 'bottom end', gap: 4 }}
                                    className="z-50 min-w-[170px] rounded-lg bg-white border border-zinc-200 shadow-lg p-1 transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden" // taste-skill-ignore
                                >
                                    <MenuItem>
                                        {({ focus }) => (
                                            <button
                                                type="button"
                                                onClick={() => handleInspect(item)}
                                                className={cn(
                                                    'w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                    focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700'
                                                )}
                                            >
                                                <EyeIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>Ver expediente</span>
                                            </button>
                                        )}
                                    </MenuItem>
                                    <MenuItem>
                                        {({ focus }) => (
                                            <button
                                                type="button"
                                                onClick={() => router.push(`/dashboard/egresos/${item.id}`)}
                                                className={cn(
                                                    'w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                    focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700'
                                                )}
                                            >
                                                <PencilSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                                <span>Editar registro</span>
                                            </button>
                                        )}
                                    </MenuItem>
                                    {item.estado === 'activo' && (
                                        <MenuItem>
                                            {({ focus }) => (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIdEgresoToAnular(item.id);
                                                        setOpenModalAnular(true);
                                                    }}
                                                    className={cn(
                                                        'w-full text-left flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer text-rose-700',
                                                        focus ? 'bg-rose-50 text-rose-800' : ''
                                                    )}
                                                >
                                                    <ExclamationTriangleIcon className="w-3.5 h-3.5 text-rose-700" />
                                                    <span>Anular egreso</span>
                                                </button>
                                            )}
                                        </MenuItem>
                                    )}
                                </MenuItems>
                            </Menu>
                        </div>
                    );

                default:
                    return (item[columnKey as keyof Egresos] as React.ReactNode) ?? '-';
            }
        },
        [formatDate, router, handleInspect]
    );

    return (
        <div className="w-full space-y-6 pb-12 font-sans">
            <ModalAnularEgreso
                open={openModalAnular}
                setOpen={setOpenModalAnular}
                id={idEgresoToAnular}
            />

            {/* 1. Header: Page Title, Context & Strategic Actions */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
                        Control de Egresos
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed">
                        Registro, categorización y trazabilidad contable de salidas de capital y gastos operativos del hotel.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={onResetFilters}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors shrink-0 cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Restablecer filtros</span>
                        </button>
                    )}

                    <Link
                        href="/dashboard/egresos/reportes"
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors shrink-0 cursor-pointer"
                    >
                        <ChartBarIcon className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Ver Reportes</span>
                    </Link>

                    <Link
                        href="/dashboard/egresos/new"
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                    >
                        <PlusIcon className="w-3.5 h-3.5 stroke-2" />
                        <span>Nuevo Egreso</span>
                    </Link>
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-xl overflow-hidden border border-zinc-200">
                {/* Metric 1: Lead Answer Figure (Total Salidas Activas) */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-600">
                        Total salidas activas
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight tabular-nums">
                            {formatPrice(stats.totalMontoActivo)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600 tabular-nums">
                            <span className="font-semibold text-zinc-900">{stats.activosCount}</span>{' '}
                            {stats.activosCount === 1 ? 'desembolso vigente' : 'desembolsos vigentes'}
                        </p>
                    </div>
                </div>

                {/* Metric 2: Promedio por Registro */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-600">
                        Promedio por egreso
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {formatPrice(stats.promedio)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600">media sobre transacciones activas</p>
                    </div>
                </div>

                {/* Metric 3: Pico Máximo */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-600">
                        Mayor desembolso
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                            {formatPrice(stats.maxEgreso)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600">pico más alto en el historial</p>
                    </div>
                </div>

                {/* Metric 4: Egresos Anulados */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-600">
                        Egresos anulados
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span
                            className={cn(
                                'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                stats.anuladosCount > 0 ? 'text-rose-700' : 'text-zinc-700'
                            )}
                        >
                            {stats.anuladosCount}
                        </span>
                        <span className="text-xs text-zinc-600 font-medium">registros</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600 tabular-nums">
                            {stats.anuladosCount === 0
                                ? 'sin registros cancelados'
                                : `${formatPrice(stats.totalMontoAnulado)} cancelados`}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Search & Compound Filters Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Search Bar */}
                <div className="relative flex-1 min-w-60 max-w-md">
                    <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                        type="text"
                        value={filterValue}
                        onChange={(e) => {
                            setFilterValue(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Buscar por motivo, descripción, comprobante, serie o número..."
                        className="w-full h-9 pl-9 pr-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-950 placeholder:text-zinc-500 focus:outline-hidden transition-colors"
                    />
                    {filterValue && (
                        <button
                            type="button"
                            onClick={() => {
                                setFilterValue('');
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
                    {/* Status Filter */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por estado"
                        >
                            <FunnelIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>
                                {statusOptions.find((o) => o.id === statusFilter)?.label || 'Estado'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[170px] rounded-lg bg-white border border-zinc-200 shadow-lg p-1 transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden" // taste-skill-ignore
                        >
                            {statusOptions.map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStatusFilter(opt.id);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                statusFilter === opt.id && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {statusFilter === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Motivo Filter */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por motivo"
                        >
                            <TagIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>
                                {motivoOptions.find((m) => m.id === motivoFilter)?.label || 'Motivo'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[180px] rounded-lg bg-white border border-zinc-200 shadow-lg p-1 transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden" // taste-skill-ignore
                        >
                            {motivoOptions.map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setMotivoFilter(opt.id);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                motivoFilter === opt.id && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {motivoFilter === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Columns Selector */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Seleccionar columnas"
                        >
                            <Squares2X2Icon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>Columnas</span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom end', gap: 4 }}
                            className="z-50 min-w-[190px] rounded-lg bg-white border border-zinc-200 shadow-lg p-1 transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden" // taste-skill-ignore
                        >
                            {columns.map((col) => {
                                const isVisible = visibleColumns.has(col.uid);
                                return (
                                    <MenuItem key={col.uid}>
                                        {({ focus }) => (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const next = new Set(visibleColumns);
                                                    if (isVisible) {
                                                        if (next.size > 1) next.delete(col.uid);
                                                    } else {
                                                        next.add(col.uid);
                                                    }
                                                    setVisibleColumns(next);
                                                }}
                                                className={cn(
                                                    'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                    focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700'
                                                )}
                                            >
                                                <span>{capitalize(col.name)}</span>
                                                {isVisible && (
                                                    <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                                                )}
                                            </button>
                                        )}
                                    </MenuItem>
                                );
                            })}
                        </MenuItems>
                    </Menu>

                    {/* Count tag */}
                    <div className="h-9 px-3 rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-600 text-xs font-medium inline-flex items-center tabular-nums">
                        {filteredItems.length} registros
                    </div>
                </div>
            </div>

            {/* 4. Main Operational Data Table */}
            <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden">
                <Table
                    isHeaderSticky
                    aria-label="Tabla de control de egresos"
                    selectionMode="none"
                    sortDescriptor={sortDescriptor as any}
                    onSortChange={(descriptor) =>
                        setSortDescriptor({
                            column: String(descriptor.column),
                            direction: descriptor.direction === 'ascending' ? 'ascending' : 'descending',
                        })
                    }
                    classNames={{
                        wrapper: 'max-h-[620px] bg-transparent p-0 shadow-none',
                        th: 'bg-zinc-50 text-zinc-600 font-semibold text-[11px] uppercase tracking-wider py-3.5 border-b border-zinc-200',
                        td: 'py-3.5 border-b border-zinc-100 group-hover:bg-zinc-50 transition-colors',
                    }}
                >
                    <TableHeader columns={headerColumns}>
                        {(column) => (
                            <TableColumn
                                key={column.uid}
                                align={
                                    column.uid === 'actions'
                                        ? 'center'
                                        : column.uid === 'monto'
                                            ? 'end'
                                            : 'start'
                                }
                                allowsSorting={column.sortable}
                            >
                                {column.name}
                            </TableColumn>
                        )}
                    </TableHeader>

                    <TableBody
                        emptyContent={
                            <div className="py-16 text-center text-zinc-600 space-y-2">
                                <DocumentTextIcon className="w-9 h-9 mx-auto text-zinc-400 stroke-1" />
                                <p className="text-sm font-semibold text-zinc-900">
                                    No se encontraron egresos registrados
                                </p>
                                <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                                    No existen salidas de dinero que coincidan con los criterios de búsqueda o filtros aplicados.
                                </p>
                            </div>
                        }
                        items={paginatedItems}
                    >
                        {(item) => (
                            <TableRow key={item.id} className="group cursor-pointer">
                                {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {/* Table Footer with Pagination Controls */}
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
                            {sortedItems.length > 0
                                ? `${(page - 1) * rowsPerPage + 1} - ${Math.min(page * rowsPerPage, sortedItems.length)} de ${sortedItems.length}`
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

                            <div className="flex items-center gap-1 px-1 text-xs tabular-nums text-zinc-800">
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

            {/* 5. Statement / Detalle de Egreso Dialog */}
            <Dialog
                open={isDetailOpen}
                onClose={() => setIsDetailOpen(false)}
                className="relative z-50"
            >
                <div className="fixed inset-0 bg-zinc-950/40 transition-opacity" />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel className="w-full max-w-xl transform overflow-hidden rounded-xl bg-white border border-zinc-200 shadow-lg p-5 sm:p-6 text-left align-middle transition-opacity"> {/* taste-skill-ignore */}
                        {selectedEgreso && (
                            <div className="space-y-5">
                                {/* Dialog Header */}
                                <div className="flex items-start justify-between pb-4 border-b border-zinc-200">
                                    <div>
                                        <div className="flex items-center gap-2 text-xs mb-1.5">
                                            <span
                                                className={cn(
                                                    'px-2 py-0.5 rounded text-[11px] font-medium border',
                                                    selectedEgreso.estado === 'activo'
                                                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                                        : 'bg-rose-50 text-rose-800 border-rose-200'
                                                )}
                                            >
                                                {capitalize(selectedEgreso.estado || 'Activo')}
                                            </span>
                                            <span className="text-zinc-600 text-[11px] tabular-nums">
                                                ID: {selectedEgreso.id.slice(0, 8)}
                                            </span>
                                        </div>
                                        <DialogTitle as="h2" className="text-xl font-bold text-zinc-950 tracking-tight">
                                            {capitalize(selectedEgreso.motivo)}
                                        </DialogTitle>
                                        <p className="text-xs text-zinc-600 mt-1">
                                            Expediente contable de salida de dinero registrada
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

                                {/* Financial Summary Strip */}
                                <div className="grid grid-cols-3 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200 text-xs">
                                    <div className="bg-white p-3 sm:p-4 flex flex-col justify-between">
                                        <span className="text-xs font-medium text-zinc-600">
                                            Monto Total
                                        </span>
                                        <span className="text-base sm:text-lg font-bold text-zinc-950 mt-1 tabular-nums">
                                            {formatPrice(Number(selectedEgreso.monto) || 0)}
                                        </span>
                                        <span className="text-[11px] text-zinc-600 mt-1">
                                            Salida de caja
                                        </span>
                                    </div>

                                    <div className="bg-white p-3 sm:p-4 flex flex-col justify-between">
                                        <span className="text-xs font-medium text-zinc-600">
                                            Fecha Registro
                                        </span>
                                        <span className="text-xs font-semibold text-zinc-900 mt-1 tabular-nums">
                                            {formatDate(selectedEgreso.createdAt, false)}
                                        </span>
                                        <span className="text-[11px] text-zinc-600 mt-1">
                                            {selectedEgreso.createdAt ? format(new Date(selectedEgreso.createdAt), 'HH:mm') : '-'} hrs
                                        </span>
                                    </div>

                                    <div className="bg-white p-3 sm:p-4 flex flex-col justify-between">
                                        <span className="text-xs font-medium text-zinc-600">
                                            Comprobante
                                        </span>
                                        <span className="text-xs font-semibold text-zinc-900 mt-1 truncate">
                                            {selectedEgreso.tipoDocumento || 'Ninguno'}
                                        </span>
                                        <span className="text-[11px] text-zinc-600 mt-1 tabular-nums">
                                            {selectedEgreso.serie && selectedEgreso.numero
                                                ? `${selectedEgreso.serie}-${selectedEgreso.numero}`
                                                : 'S/N'}
                                        </span>
                                    </div>
                                </div>

                                {/* Description / Concept Block */}
                                <div className="p-3.5 rounded-lg border border-zinc-200 bg-zinc-50 space-y-2 text-xs">
                                    <span className="text-xs font-semibold text-zinc-900 block border-b border-zinc-200 pb-1.5">
                                        Concepto y Justificación
                                    </span>
                                    <p className="text-zinc-800 leading-relaxed whitespace-pre-wrap">
                                        {selectedEgreso.descripcion || 'Sin descripción detallada.'}
                                    </p>
                                </div>

                                {/* Metadata & Audit */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                    <div className="p-3 rounded-lg border border-zinc-200 bg-zinc-50 space-y-1.5">
                                        <span className="text-xs font-semibold text-zinc-900 block">
                                            Datos del Comprobante
                                        </span>
                                        <div className="flex justify-between items-center text-zinc-800">
                                            <span className="text-zinc-600">Tipo:</span>
                                            <span className="font-medium">{selectedEgreso.tipoDocumento || 'Sin comprobante'}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-zinc-800">
                                            <span className="text-zinc-600">Serie - Número:</span>
                                            <span className="tabular-nums">
                                                {selectedEgreso.serie || '-'}-{selectedEgreso.numero || '-'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between items-center text-zinc-800">
                                            <span className="text-zinc-600">Fecha comprobante:</span>
                                            <span className="tabular-nums">{formatDate(selectedEgreso.fecha, false)}</span>
                                        </div>
                                    </div>

                                    <div className="p-3 rounded-lg border border-zinc-200 bg-zinc-50 space-y-1.5">
                                        <span className="text-xs font-semibold text-zinc-900 block">
                                            Auditoría & Sistema
                                        </span>
                                        <div className="flex justify-between items-center text-zinc-800">
                                            <span className="text-zinc-600">ID Egreso:</span>
                                            <div className="flex items-center gap-1 text-[11px] tabular-nums">
                                                <span>{selectedEgreso.id.slice(0, 12)}...</span>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopy(selectedEgreso.id, 'modal-id')}
                                                    className="p-0.5 rounded text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                                                    title="Copiar ID completo"
                                                >
                                                    {copiedField === 'modal-id' ? (
                                                        <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-700" />
                                                    ) : (
                                                        <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-center text-zinc-800">
                                            <span className="text-zinc-600">Caja ID:</span>
                                            <span className="text-[11px] truncate max-w-[120px]">{selectedEgreso.cajaId}</span>
                                        </div>
                                        <div className="flex justify-between items-center text-zinc-800">
                                            <span className="text-zinc-600">Estado contable:</span>
                                            <span className={selectedEgreso.estado === 'activo' ? 'text-emerald-700 font-medium' : 'text-rose-700 font-medium'}>
                                                {capitalize(selectedEgreso.estado || 'activo')}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Dialog Footer Actions */}
                                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-zinc-200">
                                    <div className="flex items-center gap-2 w-full sm:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsDetailOpen(false);
                                                router.push(`/dashboard/egresos/${selectedEgreso.id}`);
                                            }}
                                            className="h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                        >
                                            <PencilSquareIcon className="w-3.5 h-3.5 text-zinc-500" />
                                            <span>Editar egreso</span>
                                        </button>

                                        {selectedEgreso.estado === 'activo' && (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setIsDetailOpen(false);
                                                    setIdEgresoToAnular(selectedEgreso.id);
                                                    setOpenModalAnular(true);
                                                }}
                                                className="h-9 px-3 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-800 text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                                            >
                                                <ExclamationTriangleIcon className="w-3.5 h-3.5 text-rose-700" />
                                                <span>Anular</span>
                                            </button>
                                        )}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setIsDetailOpen(false)}
                                        className="w-full sm:w-auto h-9 px-4 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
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

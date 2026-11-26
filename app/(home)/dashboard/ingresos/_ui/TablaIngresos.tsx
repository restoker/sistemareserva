'use client';

import React, { useCallback, useMemo, useState, ChangeEvent, Key } from 'react';
import type { Selection, SortDescriptor } from '@heroui/react';
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Button,
    DropdownTrigger,
    Dropdown,
    DropdownMenu,
    DropdownItem,
    DropdownSection,
    Pagination,
    Tooltip,
    cn,
} from '@heroui/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { Ingresos } from '@/interfaces';
import formatPrice from '@/lib/format-price';
import ModalAnularIngreso from './ModalAnularIngreso';
import {
    PlusIcon,
    FunnelIcon,
    Squares2X2Icon,
    MagnifyingGlassIcon,
    EllipsisVerticalIcon,
    ChevronDownIcon,
    CalendarIcon,
    CreditCardIcon,
    PencilSquareIcon,
    ExclamationTriangleIcon,
    ArrowPathIcon,
    XMarkIcon,
    ChartBarIcon,
} from '@heroicons/react/24/outline';

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
}

export const columns = [
    { name: 'ID', uid: 'id' },
    { name: 'MONTO', uid: 'monto', sortable: true },
    { name: 'DESCRIPCIÓN', uid: 'descripcion' },
    { name: 'FECHA REGISTRO', uid: 'createdAt', sortable: true },
    { name: 'TIPO PAGO', uid: 'tipo' },
    { name: 'ESTADO', uid: 'estado', sortable: true },
    { name: 'ACCIONES', uid: 'actions' },
];

export const statusOptions = [
    { name: 'Activo', uid: 'activo' },
    { name: 'Anulado', uid: 'anulado' },
];

const INITIAL_VISIBLE_COLUMNS = ['monto', 'descripcion', 'createdAt', 'tipo', 'estado', 'actions'];

const TablaIngresos = ({ ingresos }: { ingresos: Ingresos[] }) => {
    const router = useRouter();
    const [openModalAnularIngreso, setOpenModalAnularIngreso] = useState(false);
    const [idIngreso, setIdIngreso] = useState<string | null>(null);
    const [filterValue, setFilterValue] = useState('');
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(new Set(INITIAL_VISIBLE_COLUMNS));
    const [statusFilter, setStatusFilter] = useState<Selection>('all');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: 'createdAt',
        direction: 'descending',
    });
    const [page, setPage] = useState(1);

    // Dynamic Financial Metrics
    const stats = useMemo(() => {
        const totalCount = ingresos.length;
        const activos = ingresos.filter((e) => e.estado === 'activo');
        const anulados = ingresos.filter((e) => e.estado === 'anulado');

        const totalMontoActivo = activos.reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0);
        const totalMontoAnulado = anulados.reduce((acc, curr) => acc + (Number(curr.monto) || 0), 0);
        const promedio = activos.length > 0 ? totalMontoActivo / activos.length : 0;
        const maxIngreso = activos.length > 0 ? Math.max(...activos.map((e) => Number(e.monto) || 0)) : 0;

        return {
            totalCount,
            activosCount: activos.length,
            anuladosCount: anulados.length,
            totalMontoActivo,
            totalMontoAnulado,
            promedio,
            maxIngreso,
        };
    }, [ingresos]);

    const formatDate = useCallback((date: Date | string | null | undefined) => {
        if (!date) return '-';
        try {
            const d = new Date(date);
            return format(d, 'dd MMM yyyy, HH:mm', { locale: es });
        } catch {
            return String(date);
        }
    }, []);

    const hasSearchFilter = Boolean(filterValue.trim());
    const hasActiveFilters =
        hasSearchFilter ||
        (statusFilter !== 'all' && Array.from(statusFilter).length !== statusOptions.length);

    const headerColumns = useMemo(() => {
        if (visibleColumns === 'all') return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filtered = [...ingresos];

        if (hasSearchFilter) {
            const query = filterValue.toLowerCase().trim();
            filtered = filtered.filter(
                (item) =>
                    (item.descripcion && item.descripcion.toLowerCase().includes(query)) ||
                    (item.monto && item.monto.toString().includes(query)) ||
                    (item.tipoPago?.nombre && item.tipoPago.nombre.toLowerCase().includes(query))
            );
        }

        if (statusFilter !== 'all' && Array.from(statusFilter).length !== statusOptions.length) {
            filtered = filtered.filter((item) =>
                item.estado ? Array.from(statusFilter).includes(item.estado) : false
            );
        }

        return filtered;
    }, [ingresos, filterValue, statusFilter, hasSearchFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const sortedItems = useMemo(() => {
        const sorted = [...filteredItems].sort((a: Ingresos, b: Ingresos) => {
            let first: string | number = (a[sortDescriptor.column as keyof Ingresos] as string | number) ?? '';
            let second: string | number = (b[sortDescriptor.column as keyof Ingresos] as string | number) ?? '';

            if (sortDescriptor.column === 'monto') {
                first = Number(a.monto) || 0;
                second = Number(b.monto) || 0;
            } else if (sortDescriptor.column === 'createdAt') {
                first = new Date(a.createdAt || 0).getTime();
                second = new Date(b.createdAt || 0).getTime();
            } else if (typeof first === 'string' && typeof second === 'string') {
                first = first.toLowerCase();
                second = second.toLowerCase();
            }

            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === 'descending' ? -cmp : cmp;
        });

        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return sorted.slice(start, end);
    }, [filteredItems, page, rowsPerPage, sortDescriptor]);

    const renderCell = useCallback(
        (item: Ingresos, columnKey: Key) => {
            switch (columnKey) {
                case 'monto':
                    return (
                        <div className="font-mono text-sm font-semibold tracking-tight text-zinc-950">
                            {formatPrice(Number(item.monto) || 0)}
                        </div>
                    );
                case 'descripcion':
                    return (
                        <div className="max-w-[340px]">
                            <p className="text-xs text-zinc-700 line-clamp-2 leading-relaxed" title={item.descripcion || ''}>
                                {item.descripcion || 'Sin descripción'}
                            </p>
                        </div>
                    );
                case 'createdAt':
                    return (
                        <div className="flex items-center gap-1.5 text-xs text-zinc-600 font-mono">
                            <CalendarIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>{formatDate(item.createdAt)}</span>
                        </div>
                    );
                case 'tipo':
                    return (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-medium">
                            <CreditCardIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>{item.tipoPago?.nombre || 'General'}</span>
                        </span>
                    );
                case 'estado': {
                    const isActivo = item.estado === 'activo';
                    const isAnulado = item.estado === 'anulado';

                    return (
                        <span
                            className={cn(
                                'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border',
                                isActivo && 'bg-emerald-50 text-emerald-800 border-emerald-200',
                                isAnulado && 'bg-rose-50 text-rose-800 border-rose-200',
                                !isActivo && !isAnulado && 'bg-zinc-100 text-zinc-700 border-zinc-200'
                            )}
                        >
                            <span
                                className={cn(
                                    'size-1.5 rounded-full shrink-0',
                                    isActivo && 'bg-emerald-600',
                                    isAnulado && 'bg-rose-600',
                                    !isActivo && !isAnulado && 'bg-zinc-500'
                                )}
                            />
                            <span className="capitalize">{item.estado || 'Desconocido'}</span>
                        </span>
                    );
                }
                case 'actions':
                    return (
                        <div className="flex items-center justify-center gap-1">
                            <Tooltip content="Editar ingreso" className="bg-zinc-900 text-white text-xs">
                                <button
                                    type="button"
                                    onClick={() => router.push(`/dashboard/ingresos/${item.id}`)}
                                    className="size-8 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 flex items-center justify-center transition-colors cursor-pointer"
                                    aria-label="Editar ingreso"
                                >
                                    <PencilSquareIcon className="w-4 h-4" />
                                </button>
                            </Tooltip>

                            <Tooltip content="Anular ingreso" className="bg-zinc-900 text-rose-200 text-xs">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIdIngreso(item.id);
                                        setOpenModalAnularIngreso(true);
                                    }}
                                    className="size-8 rounded-lg text-zinc-500 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                                    aria-label="Anular ingreso"
                                >
                                    <ExclamationTriangleIcon className="w-4 h-4" />
                                </button>
                            </Tooltip>

                            <Dropdown backdrop="transparent" placement="bottom-end">
                                <DropdownTrigger>
                                    <button
                                        type="button"
                                        className="size-8 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 flex items-center justify-center transition-colors cursor-pointer"
                                        aria-label="Más opciones"
                                    >
                                        <EllipsisVerticalIcon className="w-4 h-4" />
                                    </button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    aria-label="Acciones del ingreso"
                                    variant="flat"
                                    className="p-1 bg-white border border-zinc-200 shadow-lg rounded-xl min-w-[160px] text-zinc-800" // taste-skill-ignore
                                >
                                    <DropdownSection
                                        title="Gestión"
                                        classNames={{
                                            heading: 'text-[10px] font-semibold tracking-wider text-zinc-500 px-2 py-1 uppercase',
                                        }}
                                    >
                                        <DropdownItem
                                            key="edit"
                                            className="text-zinc-800 rounded-lg px-2.5 py-2 text-xs font-medium data-[hover=true]:bg-zinc-100 data-[hover=true]:text-zinc-950"
                                            startContent={<PencilSquareIcon className="w-4 h-4 text-zinc-500" />}
                                            onPress={() => router.push(`/dashboard/ingresos/${item.id}`)}
                                        >
                                            Editar ingreso
                                        </DropdownItem>
                                        <DropdownItem
                                            key="delete"
                                            className="text-rose-700 rounded-lg px-2.5 py-2 text-xs font-medium data-[hover=true]:bg-rose-50 data-[hover=true]:text-rose-800"
                                            color="danger"
                                            startContent={<ExclamationTriangleIcon className="w-4 h-4 text-rose-700" />}
                                            onPress={() => {
                                                setIdIngreso(item.id);
                                                setOpenModalAnularIngreso(true);
                                            }}
                                        >
                                            Anular ingreso
                                        </DropdownItem>
                                    </DropdownSection>
                                </DropdownMenu>
                            </Dropdown>
                        </div>
                    );
                default:
                    return (item[columnKey as keyof Ingresos] as React.ReactNode) ?? '-';
            }
        },
        [router, formatDate]
    );

    const onNextPage = useCallback(() => {
        if (page < pages) {
            setPage(page + 1);
        }
    }, [page, pages]);

    const onPreviousPage = useCallback(() => {
        if (page > 1) {
            setPage(page - 1);
        }
    }, [page]);

    const onRowsPerPageChange = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setPage(1);
    }, []);

    const onResetFilters = useCallback(() => {
        setFilterValue('');
        setStatusFilter('all');
        setPage(1);
    }, []);

    return (
        <div className="light-form w-full space-y-6 pb-12 font-sans">
            <ModalAnularIngreso open={openModalAnularIngreso} setOpen={setOpenModalAnularIngreso} id={idIngreso} />

            {/* 1. Page Header: Clear Title, Explanatory Subtitle & Strategic Actions */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
                        Control de Ingresos
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-zinc-600 max-w-2xl leading-relaxed">
                        Registro y trazabilidad de entradas de caja y otros ingresos operativos registrados en el hotel.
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
                        href="/dashboard/ingresos/reportes"
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 text-xs font-medium transition-colors shrink-0 cursor-pointer"
                    >
                        <ChartBarIcon className="w-3.5 h-3.5 text-zinc-500" />
                        <span>Ver Reportes</span>
                    </Link>

                    <Link
                        href="/dashboard/ingresos/new"
                        className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors shrink-0 cursor-pointer"
                    >
                        <PlusIcon className="w-3.5 h-3.5 stroke-2" />
                        <span>Nuevo Ingreso</span>
                    </Link>
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-xl overflow-hidden border border-zinc-200">
                {/* Metric 1: Lead Answer Figure (Total Ingresos Activos) */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-600">
                        Total ingresos activos
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.totalMontoActivo)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600 tabular-nums">
                            <span className="font-semibold text-zinc-900">{stats.activosCount}</span>{' '}
                            {stats.activosCount === 1 ? 'operación activa' : 'operaciones activas'}
                        </p>
                    </div>
                </div>

                {/* Metric 2: Promedio por Registro */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-600">
                        Promedio por ingreso
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.promedio)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600">media sobre ingresos vigentes</p>
                    </div>
                </div>

                {/* Metric 3: Ingreso Máximo */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-600">
                        Pico más alto
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.maxIngreso)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600">mayor registro en el historial</p>
                    </div>
                </div>

                {/* Metric 4: Ingresos Anulados */}
                <div className="bg-white p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-xs font-medium text-zinc-600">
                        Ingresos anulados
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span
                            className={cn(
                                'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums font-mono',
                                stats.anuladosCount > 0 ? 'text-rose-700' : 'text-zinc-700'
                            )}
                        >
                            {stats.anuladosCount}
                        </span>
                        <span className="text-xs text-zinc-600 font-medium">anulados</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-zinc-600 tabular-nums">
                            {stats.anuladosCount === 0
                                ? 'sin registros cancelados'
                                : `${formatPrice(stats.totalMontoAnulado)} anulados`}
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Search & Quick Filters Toolbar */}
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
                        placeholder="Buscar por descripción, monto, tipo de pago..."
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
                    <Dropdown backdrop="transparent">
                        <DropdownTrigger>
                            <Button
                                variant="bordered"
                                className="border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 h-9 rounded-lg font-medium text-xs px-2.5 transition-colors cursor-pointer"
                                startContent={<FunnelIcon className="w-3.5 h-3.5 text-zinc-500" />}
                                endContent={<ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500" />}
                            >
                                Estado
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            disallowEmptySelection
                            aria-label="Filtrar por estado"
                            closeOnSelect={false}
                            selectedKeys={statusFilter}
                            selectionMode="multiple"
                            onSelectionChange={setStatusFilter}
                            className="p-1 bg-white border border-zinc-200 shadow-lg rounded-xl text-zinc-800 min-w-40" // taste-skill-ignore
                        >
                            {statusOptions.map((status) => (
                                <DropdownItem
                                    key={status.uid}
                                    className="capitalize rounded-lg px-2.5 py-1.5 text-xs font-medium data-[hover=true]:bg-zinc-100 data-[hover=true]:text-zinc-950"
                                >
                                    {status.name}
                                </DropdownItem>
                            ))}
                        </DropdownMenu>
                    </Dropdown>

                    {/* Columns Selector */}
                    <Dropdown backdrop="transparent">
                        <DropdownTrigger>
                            <Button
                                variant="bordered"
                                className="border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 h-9 rounded-lg font-medium text-xs px-2.5 transition-colors cursor-pointer"
                                startContent={<Squares2X2Icon className="w-3.5 h-3.5 text-zinc-500" />}
                                endContent={<ChevronDownIcon className="w-3.5 h-3.5 text-zinc-500" />}
                            >
                                Columnas
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            disallowEmptySelection
                            aria-label="Columnas visibles"
                            closeOnSelect={false}
                            selectedKeys={visibleColumns}
                            selectionMode="multiple"
                            onSelectionChange={setVisibleColumns}
                            className="p-1 bg-white border border-zinc-200 shadow-lg rounded-xl text-zinc-800 min-w-[170px]" // taste-skill-ignore
                        >
                            {columns.map((column) => (
                                <DropdownItem
                                    key={column.uid}
                                    className="capitalize rounded-lg px-2.5 py-1.5 text-xs font-medium data-[hover=true]:bg-zinc-100 data-[hover=true]:text-zinc-950"
                                >
                                    {capitalize(column.name)}
                                </DropdownItem>
                            ))}
                        </DropdownMenu>
                    </Dropdown>
                </div>
            </div>

            {/* 4. Data Table Container */}
            <div className="rounded-xl bg-white border border-zinc-200 overflow-hidden">
                <Table
                    isHeaderSticky
                    aria-label="Tabla de gestión de ingresos"
                    selectedKeys={selectedKeys}
                    selectionMode="none"
                    sortDescriptor={sortDescriptor}
                    onSortChange={setSortDescriptor}
                    classNames={{
                        wrapper: 'max-h-[620px] bg-transparent p-0 shadow-none',
                        th: 'bg-zinc-50 text-zinc-600 font-semibold text-[11px] uppercase tracking-wider py-3.5 border-b border-zinc-200',
                        td: 'py-3 border-b border-zinc-100 group-hover:bg-zinc-50 transition-colors text-xs text-zinc-700',
                    }}
                >
                    <TableHeader columns={headerColumns}>
                        {(column) => (
                            <TableColumn
                                key={column.uid}
                                align={column.uid === 'actions' ? 'center' : 'start'}
                                allowsSorting={column.sortable}
                            >
                                {column.name}
                            </TableColumn>
                        )}
                    </TableHeader>
                    <TableBody
                        emptyContent={
                            <div className="py-16 flex flex-col items-center justify-center space-y-3 text-center">
                                <div className="p-3.5 rounded-full bg-zinc-100 text-zinc-500 border border-zinc-200">
                                    <ExclamationTriangleIcon className="w-6 h-6" />
                                </div>
                                <p className="text-zinc-900 font-medium text-sm">No se encontraron ingresos</p>
                                <p className="text-xs text-zinc-600 max-w-sm">
                                    {hasActiveFilters
                                        ? 'No hay registros que coincidan con los filtros aplicados.'
                                        : 'Aún no se han registrado ingresos en este período.'}
                                </p>
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={onResetFilters}
                                        className="mt-2 text-xs font-semibold text-zinc-800 hover:text-zinc-950 underline cursor-pointer"
                                    >
                                        Limpiar filtros
                                    </button>
                                )}
                            </div>
                        }
                        items={sortedItems}
                    >
                        {(item) => (
                            <TableRow key={item.id} className="group cursor-pointer">
                                {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>

                {/* Footer Controls & Pagination */}
                <div className="p-3.5 border-t border-zinc-200 bg-zinc-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-xs text-zinc-600">
                        <span>
                            Mostrando{' '}
                            <strong className="text-zinc-900">
                                {filteredItems.length > 0 ? (page - 1) * rowsPerPage + 1 : 0}
                            </strong>{' '}
                            a{' '}
                            <strong className="text-zinc-900">
                                {Math.min(page * rowsPerPage, filteredItems.length)}
                            </strong>{' '}
                            de <strong className="text-zinc-900">{filteredItems.length}</strong> ingresos
                        </span>
                        <div className="h-3.5 w-px bg-zinc-300 hidden sm:block" />
                        <label className="flex items-center gap-1.5">
                            <span>Filas:</span>
                            <select
                                value={rowsPerPage}
                                onChange={onRowsPerPageChange}
                                className="bg-white border border-zinc-300 rounded-md text-xs text-zinc-900 px-2 py-1 outline-none focus:border-zinc-900 cursor-pointer"
                            >
                                <option value="5">5</option>
                                <option value="10">10</option>
                                <option value="15">15</option>
                                <option value="25">25</option>
                            </select>
                        </label>
                    </div>

                    <div className="flex items-center gap-2">
                        <Pagination
                            isCompact
                            showControls
                            color="default"
                            page={page}
                            total={pages}
                            onChange={setPage}
                            classNames={{
                                wrapper: 'gap-1',
                                item: 'bg-white text-zinc-700 border border-zinc-200 font-mono text-xs rounded-lg hover:bg-zinc-100 hover:text-zinc-950',
                                cursor: 'bg-zinc-900 text-white font-bold',
                                prev: 'bg-white border border-zinc-200 text-zinc-600 rounded-lg hover:bg-zinc-100 hover:text-zinc-950',
                                next: 'bg-white border border-zinc-200 text-zinc-600 rounded-lg hover:bg-zinc-100 hover:text-zinc-950',
                            }}
                        />
                        <div className="hidden sm:flex gap-1.5">
                            <Button
                                isDisabled={page === 1}
                                size="sm"
                                variant="flat"
                                onPress={onPreviousPage}
                                className="bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 text-xs rounded-lg h-8 px-2.5"
                            >
                                Anterior
                            </Button>
                            <Button
                                isDisabled={page === pages}
                                size="sm"
                                variant="flat"
                                onPress={onNextPage}
                                className="bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 text-xs rounded-lg h-8 px-2.5"
                            >
                                Siguiente
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TablaIngresos;

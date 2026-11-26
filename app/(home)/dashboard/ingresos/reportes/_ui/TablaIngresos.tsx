'use client';

import type { ChangeEvent, ReactNode } from 'react';
import type { Selection, SortDescriptor } from '@heroui/react';
import React, { useCallback, useMemo, useState } from 'react';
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
    Pagination,
    Tooltip,
    cn,
} from '@heroui/react';
import { IngresosResponse } from './FilterForDate';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import formatPrice from '@/lib/format-price';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import {
    MagnifyingGlassIcon,
    FunnelIcon,
    Squares2X2Icon,
    ChevronDownIcon,
    PlusIcon,
    CalendarIcon,
    UserIcon,
    CreditCardIcon,
    PencilSquareIcon,
    XMarkIcon,
} from '@heroicons/react/24/outline';

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
}

export const columns = [
    { name: 'ID', uid: 'id' },
    { name: 'DESCRIPCIÓN', uid: 'descripcion' },
    { name: 'MONTO', uid: 'monto', sortable: true },
    { name: 'ESTADO', uid: 'estado', sortable: true },
    { name: 'FECHA REGISTRO', uid: 'fecha', sortable: true },
    { name: 'TIPO PAGO', uid: 'tipo' },
    { name: 'RESPONSABLE', uid: 'responsable' },
    { name: 'ACCIONES', uid: 'actions' },
];

export const statusOptions = [
    { name: 'Activo', uid: 'activo' },
    { name: 'Anulado', uid: 'anulado' },
];

const INITIAL_VISIBLE_COLUMNS = ['descripcion', 'monto', 'estado', 'fecha', 'tipo', 'responsable', 'actions'];

const TablaIngresos = ({ ingresosData }: { ingresosData: IngresosResponse[] }) => {
    const [filterValue, setFilterValue] = useState('');
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS)
    );
    const [statusFilter, setStatusFilter] = useState<Selection>('all');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: 'fecha',
        direction: 'descending',
    });

    const router = useRouter();
    const [page, setPage] = useState(1);

    const hasSearchFilter = Boolean(filterValue.trim());

    const formatDate = useCallback((date: Date | string | null | undefined) => {
        if (!date) return '-';
        try {
            const d = new Date(date);
            return format(d, 'dd MMM yyyy, HH:mm', { locale: es });
        } catch {
            return String(date);
        }
    }, []);

    const headerColumns = useMemo(() => {
        if (visibleColumns === 'all') return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filtered = [...ingresosData];

        if (hasSearchFilter) {
            const query = filterValue.toLowerCase().trim();
            filtered = filtered.filter(
                (item) =>
                    (item.descripcion && item.descripcion.toLowerCase().includes(query)) ||
                    (item.monto && item.monto.toString().includes(query)) ||
                    (item.createdByUser?.name && item.createdByUser.name.toLowerCase().includes(query)) ||
                    (item.tipoPago?.nombre && item.tipoPago.nombre.toLowerCase().includes(query))
            );
        }

        if (statusFilter !== 'all' && Array.from(statusFilter).length !== statusOptions.length) {
            filtered = filtered.filter((item) =>
                item.estado ? Array.from(statusFilter).includes(item.estado) : false
            );
        }

        return filtered;
    }, [ingresosData, filterValue, statusFilter, hasSearchFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: IngresosResponse, b: IngresosResponse) => {
            let first: string | number = (a[sortDescriptor.column as keyof IngresosResponse] as string | number) ?? '';
            let second: string | number = (b[sortDescriptor.column as keyof IngresosResponse] as string | number) ?? '';

            if (sortDescriptor.column === 'monto') {
                first = Number(a.monto) || 0;
                second = Number(b.monto) || 0;
            } else if (sortDescriptor.column === 'fecha' || sortDescriptor.column === 'createdAt') {
                first = new Date(a.createdAt || 0).getTime();
                second = new Date(b.createdAt || 0).getTime();
            } else if (typeof first === 'string' && typeof second === 'string') {
                first = first.toLowerCase();
                second = second.toLowerCase();
            }

            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === 'descending' ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const renderCell = useCallback(
        (ingreso: IngresosResponse, columnKey: React.Key) => {
            switch (columnKey) {
                case 'descripcion':
                    return (
                        <div className="max-w-[280px]">
                            <p className="text-xs text-zinc-700 line-clamp-2 leading-relaxed" title={ingreso.descripcion}>
                                {ingreso.descripcion || 'Sin descripción'}
                            </p>
                        </div>
                    );
                case 'monto':
                    return (
                        <div className="font-mono text-sm font-semibold tracking-tight text-zinc-950">
                            {formatPrice(Number(ingreso.monto) || 0)}
                        </div>
                    );
                case 'estado': {
                    const isActivo = ingreso.estado === 'activo';
                    const isAnulado = ingreso.estado === 'anulado';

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
                            <span className="capitalize">{ingreso.estado || 'Desconocido'}</span>
                        </span>
                    );
                }
                case 'fecha':
                    return (
                        <div className="flex items-center gap-1.5 text-xs text-zinc-600 font-mono">
                            <CalendarIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>{formatDate(ingreso.createdAt)}</span>
                        </div>
                    );
                case 'tipo':
                    return (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-zinc-100 border border-zinc-200 text-zinc-700 text-xs font-medium">
                            <CreditCardIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>{ingreso.tipoPago?.nombre || 'General'}</span>
                        </span>
                    );
                case 'responsable':
                    return (
                        <div className="flex items-center gap-1.5 text-xs text-zinc-700">
                            <UserIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>{ingreso.createdByUser?.name || 'Sistema'}</span>
                        </div>
                    );
                case 'actions':
                    return (
                        <Tooltip content="Editar ingreso" className="bg-zinc-900 text-white text-xs">
                            <button
                                type="button"
                                onClick={() => router.push(`/dashboard/ingresos/${ingreso.id}`)}
                                className="size-8 rounded-lg text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 flex items-center justify-center transition-colors cursor-pointer"
                                aria-label="Editar ingreso"
                            >
                                <PencilSquareIcon className="w-4 h-4" />
                            </button>
                        </Tooltip>
                    );
                default:
                    return (ingreso[columnKey as keyof IngresosResponse] as React.ReactNode) ?? '-';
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

    const onClear = useCallback(() => {
        setFilterValue('');
        setPage(1);
    }, []);

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="relative flex-1 min-w-60 max-w-sm">
                    <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                    <input
                        type="text"
                        value={filterValue}
                        onChange={(e) => {
                            setFilterValue(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Filtrar por descripción, monto, tipo..."
                        className="w-full h-9 pl-9 pr-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 rounded-lg text-xs text-zinc-950 placeholder:text-zinc-500 focus:outline-hidden transition-colors"
                    />
                    {filterValue && (
                        <button
                            type="button"
                            onClick={onClear}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                            aria-label="Limpiar filtro"
                        >
                            <XMarkIcon className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
                    {/* Status filter */}
                    <Dropdown backdrop="transparent">
                        <DropdownTrigger>
                            <Button
                                variant="bordered"
                                className="border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 h-9 rounded-lg font-medium text-xs px-2.5 transition-colors cursor-pointer"
                                startContent={<FunnelIcon className="w-3.5 h-3.5 text-zinc-500" />}
                                endContent={<ChevronDownIcon className="w-3 h-3 text-zinc-500" />}
                            >
                                Estado
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            disallowEmptySelection
                            aria-label="Filtrar estado"
                            closeOnSelect={false}
                            selectedKeys={statusFilter}
                            selectionMode="multiple"
                            onSelectionChange={setStatusFilter}
                            className="p-1 bg-white border border-zinc-200 shadow-lg rounded-xl text-zinc-800 min-w-36" // taste-skill-ignore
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

                    {/* Columns selector */}
                    <Dropdown backdrop="transparent">
                        <DropdownTrigger>
                            <Button
                                variant="bordered"
                                className="border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 hover:text-zinc-950 h-9 rounded-lg font-medium text-xs px-2.5 transition-colors cursor-pointer"
                                startContent={<Squares2X2Icon className="w-3.5 h-3.5 text-zinc-500" />}
                                endContent={<ChevronDownIcon className="w-3 h-3 text-zinc-500" />}
                            >
                                Columnas
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            disallowEmptySelection
                            aria-label="Columnas"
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

                    {/* Quick new ingreso CTA */}
                    <Link
                        href="/dashboard/ingresos/new"
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                        <PlusIcon className="w-3.5 h-3.5 stroke-2" />
                        <span>Nuevo Ingreso</span>
                    </Link>
                </div>
            </div>

            {/* Data Table */}
            <div className="rounded-lg border border-zinc-200 overflow-hidden">
                <Table
                    isHeaderSticky
                    aria-label="Tabla de consulta de ingresos por rango de fechas"
                    selectedKeys={selectedKeys}
                    selectionMode="none"
                    sortDescriptor={sortDescriptor}
                    onSortChange={setSortDescriptor}
                    classNames={{
                        wrapper: 'max-h-[520px] bg-transparent p-0 shadow-none',
                        th: 'bg-zinc-50 text-zinc-600 font-semibold text-[11px] uppercase tracking-wider py-3 border-b border-zinc-200',
                        td: 'py-2.5 border-b border-zinc-100 group-hover:bg-zinc-50 transition-colors text-xs text-zinc-700',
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
                            <p className="py-8 text-center text-zinc-600 text-xs">
                                No hay ingresos registrados en el período seleccionado
                            </p>
                        }
                        items={sortedItems}
                    >
                        {(item) => (
                            <TableRow key={item.id} className="group cursor-pointer">
                                {(columnKey) => <TableCell>{renderCell(item, columnKey) as ReactNode}</TableCell>}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination Controls */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-600">
                <div className="flex items-center gap-3">
                    <span>
                        Mostrando{' '}
                        <strong className="text-zinc-900">
                            {filteredItems.length > 0 ? (page - 1) * rowsPerPage + 1 : 0}
                        </strong>{' '}
                        a{' '}
                        <strong className="text-zinc-900">
                            {Math.min(page * rowsPerPage, filteredItems.length)}
                        </strong>{' '}
                        de <strong className="text-zinc-900">{filteredItems.length}</strong> resultados
                    </span>
                    <div className="h-3.5 w-px bg-zinc-300 hidden sm:block" />
                    <label className="flex items-center gap-1.5">
                        <span>Filas:</span>
                        <select
                            value={rowsPerPage}
                            onChange={onRowsPerPageChange}
                            className="bg-white border border-zinc-300 rounded-md text-xs text-zinc-900 px-2 py-0.5 outline-none focus:border-zinc-900 cursor-pointer"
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
    );
};

export default TablaIngresos;

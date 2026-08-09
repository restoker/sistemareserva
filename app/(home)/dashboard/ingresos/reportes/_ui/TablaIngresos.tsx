'use client';

import type { ChangeEvent, ReactNode } from "react";
import type { Selection, SortDescriptor } from "@heroui/react";
import React, { useCallback, useMemo, useState } from "react";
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
    Chip,
    Pagination,
    Input,
} from "@heroui/react";
import { IngresosResponse } from "./FilterForDate";
import { useRouter } from "next/navigation";
import formatPrice from "@/lib/format-price";
import {
    MagnifyingGlassIcon,
    FunnelIcon,
    Squares2X2Icon,
    ChevronDownIcon,
    PlusIcon,
    EllipsisVerticalIcon,
    CalendarIcon,
    UserIcon,
    CreditCardIcon,
    PencilSquareIcon,
} from "@heroicons/react/24/outline";

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

export const columns = [
    { name: "ID", uid: "id" },
    { name: "DESCRIPCIÓN", uid: "descripcion" },
    { name: "MONTO", uid: "monto", sortable: true },
    { name: "ESTADO", uid: "estado", sortable: true },
    { name: "FECHA REGISTRO", uid: "fecha", sortable: true },
    { name: "TIPO PAGO", uid: "tipo" },
    { name: "RESPONSABLE", uid: "responsable" },
    { name: "ACCIONES", uid: "actions" },
];

export const statusOptions = [
    { name: "Activo", uid: "activo" },
    { name: "Anulado", uid: "anulado" },
];

const INITIAL_VISIBLE_COLUMNS = ["descripcion", "monto", "estado", "fecha", "tipo", "responsable", "actions"];

const TablaIngresos = ({ ingresosData }: { ingresosData: IngresosResponse[] }) => {
    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "fecha",
        direction: "descending",
    });

    const router = useRouter();
    const [page, setPage] = useState(1);

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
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

        if (statusFilter !== "all" && Array.from(statusFilter).length !== statusOptions.length) {
            filtered = filtered.filter((item) =>
                item.estado ? Array.from(statusFilter).includes(item.estado) : false
            );
        }

        return filtered;
    }, [ingresosData, filterValue, statusFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: IngresosResponse, b: IngresosResponse) => {
            let first: string | number = (a[sortDescriptor.column as keyof IngresosResponse] as string | number) ?? "";
            let second: string | number = (b[sortDescriptor.column as keyof IngresosResponse] as string | number) ?? "";

            if (sortDescriptor.column === "monto") {
                first = Number(a.monto) || 0;
                second = Number(b.monto) || 0;
            } else if (sortDescriptor.column === "fecha" || sortDescriptor.column === "createdAt") {
                first = new Date(a.createdAt || 0).getTime();
                second = new Date(b.createdAt || 0).getTime();
            } else if (typeof first === "string" && typeof second === "string") {
                first = first.toLowerCase();
                second = second.toLowerCase();
            }

            const cmp = first < second ? -1 : first > second ? 1 : 0;

            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const renderCell = useCallback((ingreso: IngresosResponse, columnKey: React.Key) => {
        switch (columnKey) {
            case "descripcion":
                return (
                    <div className="max-w-[280px]">
                        <p className="text-xs text-zinc-200 line-clamp-2 leading-relaxed" title={ingreso.descripcion}>
                            {ingreso.descripcion || "Sin descripción"}
                        </p>
                    </div>
                );
            case "monto":
                return (
                    <div className="font-mono text-sm font-bold tracking-tight text-lime-400">
                        {formatPrice(Number(ingreso.monto) || 0)}
                    </div>
                );
            case "estado":
                const isActivo = ingreso.estado === "activo";
                const isAnulado = ingreso.estado === "anulado";

                return (
                    <div className="flex items-center">
                        <span
                            className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wide capitalize transition-all duration-300 border backdrop-blur-md ${isActivo
                                    ? "bg-lime-500/10 text-lime-300 border-lime-500/30 shadow-[0_0_14px_rgba(132,204,22,0.2)]"
                                    : isAnulado
                                        ? "bg-rose-500/10 text-rose-300 border-rose-500/30 shadow-[0_0_14px_rgba(244,63,94,0.2)]"
                                        : "bg-zinc-800/80 text-zinc-300 border-zinc-700"
                                }`}
                        >
                            <span className="relative flex h-2 w-2">
                                {isActivo && (
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                                )}
                                <span
                                    className={`relative inline-flex rounded-full h-2 w-2 ${isActivo ? "bg-lime-400" : isAnulado ? "bg-rose-400" : "bg-zinc-400"
                                        }`}
                                />
                            </span>
                            <span>{ingreso.estado || "Desconocido"}</span>
                        </span>
                    </div>
                );
            case "fecha":
                return (
                    <div className="flex items-center gap-1.5 text-xs text-zinc-300 font-mono">
                        <CalendarIcon className="w-3.5 h-3.5 text-zinc-500" />
                        <span>{ingreso.createdAt ? new Date(ingreso.createdAt).toLocaleDateString('es-PE') : 'N/A'}</span>
                    </div>
                );
            case "tipo":
                return (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-800/80 border border-zinc-700/60 text-zinc-200 text-xs font-medium">
                        <CreditCardIcon className="w-3.5 h-3.5 text-lime-400" />
                        <span>{ingreso.tipoPago?.nombre || "General"}</span>
                    </div>
                );
            case "responsable":
                return (
                    <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                        <UserIcon className="w-3.5 h-3.5 text-zinc-500" />
                        <span>{ingreso.createdByUser?.name || "Sistema"}</span>
                    </div>
                );
            case "actions":
                return (
                    <Dropdown className="bg-transparent" backdrop="transparent" placement="bottom-end">
                        <DropdownTrigger>
                            <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                className="text-zinc-400 hover:text-white hover:bg-zinc-800/80 transition-colors rounded-xl h-8 w-8"
                            >
                                <EllipsisVerticalIcon className="w-4 h-4" />
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            aria-label="Acciones"
                            variant="flat"
                            className="p-1.5 bg-zinc-950/95 border border-zinc-800/90 backdrop-blur-2xl shadow-xl rounded-2xl min-w-[150px]"
                        >
                            <DropdownItem
                                key="edit"
                                className="text-zinc-200 hover:text-lime-300 rounded-xl px-3 py-2 text-xs font-medium"
                                startContent={<PencilSquareIcon className="w-4 h-4 text-lime-400" />}
                                onPress={() => router.push(`/dashboard/ingresos/${ingreso.id}`)}
                            >
                                Editar ingreso
                            </DropdownItem>
                        </DropdownMenu>
                    </Dropdown>
                );
            default:
                return (ingreso[columnKey as keyof IngresosResponse] as React.ReactNode) ?? "-";
        }
    }, [router]);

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

    const onSearchChange = useCallback((value?: string) => {
        if (value) {
            setFilterValue(value);
            setPage(1);
        } else {
            setFilterValue("");
        }
    }, []);

    const onClear = useCallback(() => {
        setFilterValue("");
        setPage(1);
    }, []);

    return (
        <div className="space-y-4">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
                <div className="w-full sm:w-80">
                    <Input
                        isClearable
                        placeholder="Filtrar por descripción o responsable..."
                        startContent={<MagnifyingGlassIcon className="w-4 h-4 text-zinc-400" />}
                        value={filterValue}
                        onClear={onClear}
                        onValueChange={onSearchChange}
                        variant="bordered"
                        classNames={{
                            inputWrapper: "bg-zinc-950/60 border-zinc-800 hover:border-lime-500/50 focus-within:!border-lime-500 transition-colors h-10 rounded-xl",
                            input: "text-zinc-200 text-xs placeholder:text-zinc-500",
                            clearButton: "text-zinc-400 hover:text-rose-400",
                        }}
                    />
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                    <Dropdown backdrop="transparent">
                        <DropdownTrigger>
                            <Button
                                variant="bordered"
                                className="border-zinc-800 bg-zinc-950/40 text-zinc-300 hover:border-zinc-700 h-10 rounded-xl font-medium text-xs"
                                startContent={<FunnelIcon className="w-3.5 h-3.5 text-lime-400" />}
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
                            className="p-1.5 bg-zinc-950/95 border border-zinc-800/90 backdrop-blur-2xl shadow-xl rounded-2xl text-zinc-200 min-w-36"
                        >
                            {statusOptions.map((status) => (
                                <DropdownItem
                                    key={status.uid}
                                    className="capitalize rounded-xl px-3 py-2 text-xs font-medium data-[hover=true]:bg-zinc-800/80 data-[hover=true]:text-lime-300"
                                >
                                    {status.name}
                                </DropdownItem>
                            ))}
                        </DropdownMenu>
                    </Dropdown>

                    <Dropdown backdrop="transparent">
                        <DropdownTrigger>
                            <Button
                                variant="bordered"
                                className="border-zinc-800 bg-zinc-950/40 text-zinc-300 hover:border-zinc-700 h-10 rounded-xl font-medium text-xs"
                                startContent={<Squares2X2Icon className="w-3.5 h-3.5 text-indigo-400" />}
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
                            className="p-1.5 bg-zinc-950/95 border border-zinc-800/90 backdrop-blur-2xl shadow-xl rounded-2xl text-zinc-200 min-w-[170px]"
                        >
                            {columns.map((column) => (
                                <DropdownItem
                                    key={column.uid}
                                    className="capitalize rounded-xl px-3 py-2 text-xs font-medium data-[hover=true]:bg-zinc-800/80 data-[hover=true]:text-indigo-300"
                                >
                                    {capitalize(column.name)}
                                </DropdownItem>
                            ))}
                        </DropdownMenu>
                    </Dropdown>

                    <Button
                        className="bg-linear-to-r from-lime-400 via-emerald-500 to-teal-500 text-zinc-950 font-bold shadow-md hover:scale-[1.02] active:scale-[0.98] transition-all h-10 px-4 rounded-xl text-xs"
                        endContent={<PlusIcon className="w-3.5 h-3.5 stroke-3" />}
                        onPress={() => router.push('/dashboard/ingresos/new')}
                    >
                        Nuevo Ingreso
                    </Button>
                </div>
            </div>

            {/* Table */}
            <Table
                isHeaderSticky
                aria-label="Tabla de consulta de ingresos por rango de fechas"
                selectedKeys={selectedKeys}
                selectionMode="none"
                sortDescriptor={sortDescriptor}
                onSortChange={setSortDescriptor}
                classNames={{
                    wrapper: "max-h-[500px] bg-transparent p-0 shadow-none",
                    th: "bg-zinc-950/90 text-zinc-400 font-semibold text-[11px] uppercase tracking-wider py-3.5 border-b border-zinc-800/80 backdrop-blur-md",
                    td: "py-3 border-b border-zinc-800/40 group-hover:bg-zinc-800/30 transition-colors",
                }}
            >
                <TableHeader columns={headerColumns}>
                    {(column) => (
                        <TableColumn
                            key={column.uid}
                            align={column.uid === "actions" ? "center" : column.uid === "monto" ? "start" : "start"}
                            allowsSorting={column.sortable}
                        >
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody
                    emptyContent={<p className="py-8 text-center text-zinc-400 text-xs">No hay ingresos registrados en el periodo seleccionado</p>}
                    items={sortedItems}
                >
                    {(item) => (
                        <TableRow key={item.id} className="group cursor-pointer">
                            {(columnKey) => <TableCell>{renderCell(item, columnKey) as ReactNode}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>

            {/* Pagination Controls */}
            <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-400">
                <span>
                    Mostrando <strong className="text-zinc-200">{filteredItems.length > 0 ? (page - 1) * rowsPerPage + 1 : 0}</strong> a{" "}
                    <strong className="text-zinc-200">{Math.min(page * rowsPerPage, filteredItems.length)}</strong> de{" "}
                    <strong className="text-zinc-200">{filteredItems.length}</strong> resultados
                </span>

                <div className="flex items-center gap-3">
                    <Pagination
                        isCompact
                        showControls
                        color="success"
                        page={page}
                        total={pages}
                        onChange={setPage}
                        classNames={{
                            wrapper: "gap-1",
                            item: "bg-zinc-900 text-zinc-400 border border-zinc-800 font-mono text-xs rounded-xl hover:text-white",
                            cursor: "bg-lime-400 text-zinc-950 font-bold",
                            prev: "bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-xl",
                            next: "bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-xl",
                        }}
                    />
                </div>
            </div>
        </div>
    );
};

export default TablaIngresos;

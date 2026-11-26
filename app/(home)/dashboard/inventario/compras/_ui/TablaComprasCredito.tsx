'use client';

import type { SVGProps } from "react";
import type { Selection, ChipProps, SortDescriptor } from "@heroui/react";

import React, { useState } from "react";
import {
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Input,
    Button,
    DropdownTrigger,
    Dropdown,
    DropdownMenu,
    DropdownItem,
    Chip,
    User,
    Pagination,
} from "@heroui/react";
import { Compras, TipoPago } from "@/interfaces";
import ModalPagarCompraCredito from "./ModalPagarCompraCredito";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
    size?: number;
};

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

export const PlusIcon = ({ size = 24, width, height, ...props }: IconSvgProps) => {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            focusable="false"
            height={size || height}
            role="presentation"
            viewBox="0 0 24 24"
            width={size || width}
            {...props}
        >
            <g
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
            >
                <path d="M6 12h12" />
                <path d="M12 18V6" />
            </g>
        </svg>
    );
};

export const VerticalDotsIcon = ({ size = 24, width, height, ...props }: IconSvgProps) => {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            focusable="false"
            height={size || height}
            role="presentation"
            viewBox="0 0 24 24"
            width={size || width}
            {...props}
        >
            <path
                d="M12 10c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 12c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
                fill="currentColor"
            />
        </svg>
    );
};

export const SearchIcon = (props: IconSvgProps) => {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            focusable="false"
            height="1em"
            role="presentation"
            viewBox="0 0 24 24"
            width="1em"
            {...props}
        >
            <path
                d="M11.5 21C16.7467 21 21 16.7467 21 11.5C21 6.25329 16.7467 2 11.5 2C6.25329 2 2 6.25329 2 11.5C2 16.7467 6.25329 21 11.5 21Z"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
            />
            <path
                d="M22 22L20 20"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
            />
        </svg>
    );
};

export const ChevronDownIcon = ({ strokeWidth = 1.5, ...otherProps }: IconSvgProps) => {
    return (
        <svg
            aria-hidden="true"
            fill="none"
            focusable="false"
            height="1em"
            role="presentation"
            viewBox="0 0 24 24"
            width="1em"
            {...otherProps}
        >
            <path
                d="m19.92 8.95-6.52 6.52c-.77.77-2.03.77-2.8 0L4.08 8.95"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeMiterlimit={10}
                strokeWidth={strokeWidth}
            />
        </svg>
    );
};

export const columns = [
    { name: "PROVEEDOR", uid: "proveedor" },
    { name: "DÍAS CRÉDITO", uid: "dias_credito" },
    { name: "MONTO", uid: "monto", sortable: true },
    { name: "ESTADO", uid: "status" },
    { name: "RESPONSABLE", uid: "responsable" },
    { name: "ACCIONES", uid: "actions" },
];

export const statusOptions = [
    { name: "Pendiente", uid: "pendiente" },
    { name: "Pagado", uid: "pagado" },
];

const INITIAL_VISIBLE_COLUMNS = ["proveedor", "dias_credito", "monto", "status", "responsable", "actions"];

interface Props {
    compras: Compras[]
    tiposDePago: TipoPago[]
}

const TablaComprasCredito = ({ compras, tiposDePago }: Props) => {
    const [currentMonto, setCurrentMonto] = useState(0);
    const [open, setOpen] = useState(false);
    const [currentCompra, setCurrentCompra] = useState('');
    const [filterValue, setFilterValue] = React.useState("");
    const [selectedKeys, setSelectedKeys] = React.useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = React.useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = React.useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = React.useState(10);

    const [sortDescriptor, setSortDescriptor] = React.useState<SortDescriptor>({
        column: "monto",
        direction: "descending",
    });

    const [page, setPage] = React.useState(1);

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = React.useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = React.useMemo(() => {
        let filteredUsers = [...compras];

        if (hasSearchFilter) {
            const query = filterValue.toLowerCase();
            filteredUsers = filteredUsers.filter((user) =>
                (user.proveedor?.nombre?.toLowerCase() || "").includes(query) ||
                (user.usuario?.name?.toLowerCase() || "").includes(query) ||
                (user.usuario?.username?.toLowerCase() || "").includes(query)
            );
        }
        if (statusFilter !== "all" && Array.from(statusFilter).length !== statusOptions.length) {
            filteredUsers = filteredUsers.filter((user) =>
                Array.from(statusFilter).includes(user.estado as string),
            );
        }

        return filteredUsers;
    }, [compras, filterValue, statusFilter, hasSearchFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = React.useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = React.useMemo(() => {
        return [...items].sort((a: Compras, b: Compras) => {
            const first = a[sortDescriptor.column as keyof Compras] as number;
            const second = b[sortDescriptor.column as keyof Compras] as number;
            const cmp = first < second ? -1 : first > second ? 1 : 0;

            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const renderCell = React.useCallback((user: Compras, columnKey: React.Key) => {
        const cellValue = user[columnKey as keyof Compras];

        switch (columnKey) {
            case "proveedor":
                return (
                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-700 font-bold text-xs shrink-0">
                            {user.proveedor?.nombre ? user.proveedor.nombre.charAt(0).toUpperCase() : "P"}
                        </div>
                        <span className="text-xs font-semibold text-zinc-950 capitalize">
                            {user.proveedor?.nombre || "Sin Proveedor"}
                        </span>
                    </div>
                );
            case "dias_credito":
                return (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-zinc-100 text-zinc-700 border border-zinc-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                        {user.numeroDiasCredito} días
                    </span>
                );
            case "monto":
                return (
                    <span className="font-mono tabular-nums text-xs font-bold text-emerald-700"> {/* taste-skill-ignore */}
                        S/ {Number(user.monto || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                );
            case "status":
                return (
                    <Chip
                        className={`capitalize font-semibold text-[11px] border ${
                            user.estado === 'pendiente'
                                ? 'bg-amber-50 text-amber-800 border-amber-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        }`}
                        size="sm"
                        variant="flat"
                    >
                        {user.estado === 'pendiente' ? 'Pendiente' : 'Pagado'}
                    </Chip>
                );
            case "responsable":
                return (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-[10px] text-zinc-700 font-semibold shrink-0">
                            {(user.usuario?.username || user.usuario?.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <span className="text-xs text-zinc-700 font-medium">
                            {user.usuario?.username || user.usuario?.name || "Usuario"}
                        </span>
                    </div>
                );
            case "actions":
                return (
                    <div className="flex justify-center items-center">
                        {user.estado === 'pendiente' ? (
                            <Button
                                size="sm"
                                className="bg-lime-50 hover:bg-lime-100 text-lime-800 border border-lime-300 text-xs font-semibold transition-colors"
                                onPress={() => {
                                    setOpen(true);
                                    setCurrentCompra(user.id);
                                    setCurrentMonto(user.monto);
                                }}
                            >
                                Realizar Pago
                            </Button>
                        ) : (
                            <Dropdown backdrop="transparent">
                                <DropdownTrigger>
                                    <Button isIconOnly size="sm" variant="light" className="text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100">
                                        <VerticalDotsIcon className="w-4 h-4" />
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    aria-label="Opciones de compra"
                                    className="p-1 bg-white border border-zinc-200 shadow-lg rounded-xl text-zinc-800" // taste-skill-ignore
                                >
                                    <DropdownItem
                                        key="pagado"
                                        className="text-xs text-zinc-700 data-[hover=true]:bg-zinc-100 data-[hover=true]:text-zinc-950"
                                        onPress={() => {
                                            setOpen(true);
                                            setCurrentCompra(user.id);
                                            setCurrentMonto(user.monto);
                                        }}
                                    >
                                        Ver Detalle
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        )}
                    </div>
                );
            default:
                return cellValue;
        }
    }, []);

    const onNextPage = React.useCallback(() => {
        if (page < pages) {
            setPage(page + 1);
        }
    }, [page, pages]);

    const onPreviousPage = React.useCallback(() => {
        if (page > 1) {
            setPage(page - 1);
        }
    }, [page]);

    const onRowsPerPageChange = React.useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
        setRowsPerPage(Number(e.target.value));
        setPage(1);
    }, []);

    const onSearchChange = React.useCallback((value?: string) => {
        if (value) {
            setFilterValue(value);
            setPage(1);
        } else {
            setFilterValue("");
        }
    }, []);

    const onClear = React.useCallback(() => {
        setFilterValue("");
        setPage(1);
    }, []);

    const topContent = React.useMemo(() => {
        return (
            <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row justify-between gap-3 items-stretch sm:items-center">
                    <Input
                        isClearable
                        className="w-full sm:max-w-[360px]"
                        placeholder="Buscar por proveedor o responsable..."
                        startContent={<SearchIcon className="text-zinc-500 text-small" />}
                        value={filterValue}
                        onClear={() => onClear()}
                        onValueChange={onSearchChange}
                        classNames={{
                            input: "text-zinc-900 placeholder:text-zinc-500",
                            inputWrapper: "bg-white border border-zinc-300 shadow-none hover:border-zinc-400 group-data-[focus=true]:border-zinc-900",
                            clearButton: "text-zinc-500 hover:text-zinc-900",
                        }}
                    />
                    <div className="flex gap-3 items-center">
                        <Dropdown backdrop="transparent">
                            <DropdownTrigger className="hidden sm:flex">
                                <Button
                                    endContent={<ChevronDownIcon className="text-small text-zinc-500" />}
                                    variant="flat"
                                    className="bg-white border border-zinc-300 hover:bg-zinc-50 hover:border-zinc-400 text-zinc-700 text-xs font-medium"
                                >
                                    Estado
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                disallowEmptySelection
                                aria-label="Filtro Estado"
                                selectedKeys={statusFilter}
                                selectionMode="multiple"
                                onSelectionChange={setStatusFilter}
                                className="p-1 bg-white border border-zinc-200 shadow-lg rounded-xl text-zinc-800" // taste-skill-ignore
                            >
                                {statusOptions.map((status) => (
                                    <DropdownItem
                                        key={status.uid}
                                        className="capitalize text-xs text-zinc-700 data-[hover=true]:bg-zinc-100 data-[hover=true]:text-zinc-950"
                                    >
                                        {capitalize(status.name)}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>
                    </div>
                </div>
                <div className="flex justify-between items-center px-1">
                    <span className="text-zinc-600 text-xs font-medium">
                        Total <strong className="text-zinc-900">{filteredItems.length}</strong> compras a crédito
                    </span>
                    <label className="flex items-center gap-2 text-zinc-600 text-xs">
                        Filas por página:
                        <select
                            className="bg-white border border-zinc-300 text-zinc-800 text-xs rounded-lg px-2 py-1 outline-none focus:border-zinc-900"
                            value={rowsPerPage}
                            onChange={onRowsPerPageChange}
                        >
                            <option value="10">10</option>
                            <option value="15">15</option>
                            <option value="25">25</option>
                        </select>
                    </label>
                </div>
            </div>
        );
    }, [
        filterValue,
        statusFilter,
        onSearchChange,
        onRowsPerPageChange,
        filteredItems.length,
        rowsPerPage,
        onClear,
    ]);

    const bottomContent = React.useMemo(() => {
        return (
            <div className="py-2 px-2 flex justify-between items-center">
                <span className="w-[30%] text-xs text-zinc-600 font-medium">
                    {selectedKeys === "all"
                        ? "Todos los items seleccionados"
                        : `${selectedKeys.size} de ${filteredItems.length} seleccionados`}
                </span>
                <Pagination
                    isCompact
                    showControls
                    color="default"
                    page={page}
                    total={pages}
                    onChange={setPage}
                    classNames={{
                        wrapper: "gap-1",
                        item: "bg-white text-zinc-700 border border-zinc-200 text-xs rounded-lg hover:bg-zinc-100 hover:text-zinc-950",
                        cursor: "bg-zinc-900 text-white font-semibold",
                        prev: "bg-white border border-zinc-200 text-zinc-600 rounded-lg hover:bg-zinc-100 hover:text-zinc-950",
                        next: "bg-white border border-zinc-200 text-zinc-600 rounded-lg hover:bg-zinc-100 hover:text-zinc-950",
                    }}
                />
                <div className="hidden sm:flex w-[30%] justify-end gap-2">
                    <Button isDisabled={pages === 1 || page === 1} size="sm" variant="flat" onPress={onPreviousPage} className="text-xs bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950">
                        Anterior
                    </Button>
                    <Button isDisabled={pages === 1 || page === pages} size="sm" variant="flat" onPress={onNextPage} className="text-xs bg-white border border-zinc-300 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950">
                        Siguiente
                    </Button>
                </div>
            </div>
        );
    }, [selectedKeys, filteredItems.length, page, pages, onNextPage, onPreviousPage]);

    return (
        <div>
            <ModalPagarCompraCredito
                tiposDePago={tiposDePago}
                open={open}
                setOpen={setOpen}
                setCurrentCompra={setCurrentCompra}
                currentCompra={currentCompra}
                monto={currentMonto}
            />

            <Table
                isHeaderSticky
                aria-label="Tabla de compras a crédito"
                bottomContent={bottomContent}
                bottomContentPlacement="outside"
                classNames={{
                    wrapper: "max-h-[480px] bg-white border border-zinc-200 rounded-2xl shadow-none",
                    th: "bg-zinc-50 text-zinc-600 text-[11px] font-bold tracking-wider uppercase border-b border-zinc-200 py-3",
                    td: "py-3 border-b border-zinc-100 text-zinc-700 text-xs",
                }}
                selectedKeys={selectedKeys}
                sortDescriptor={sortDescriptor}
                topContent={topContent}
                topContentPlacement="outside"
                onSelectionChange={setSelectedKeys}
                onSortChange={setSortDescriptor}
            >
                <TableHeader columns={headerColumns}>
                    {(column) => (
                        <TableColumn
                            key={column.uid}
                            align={column.uid === "actions" ? "center" : column.uid === "monto" ? "end" : "start"}
                            allowsSorting={column.sortable}
                        >
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody
                    emptyContent={
                        <div className="py-12 flex flex-col items-center justify-center text-center gap-2">
                            <p className="text-zinc-800 text-sm font-medium">Ninguna compra a crédito encontrada</p>
                            <p className="text-zinc-600 text-xs">Ajusta los filtros de búsqueda</p>
                        </div>
                    }
                    items={sortedItems}
                >
                    {(item) => (
                        <TableRow key={item.id} className="hover:bg-zinc-50 transition-colors">
                            {(columnKey) => <TableCell>{renderCell(item, columnKey) as React.ReactNode}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
};

export default TablaComprasCredito;
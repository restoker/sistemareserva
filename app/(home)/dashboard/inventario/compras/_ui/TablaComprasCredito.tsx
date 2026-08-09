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
                        <div className="w-7 h-7 rounded-lg bg-lime-500/10 border border-lime-500/30 flex items-center justify-center text-lime-400 font-bold text-xs shrink-0">
                            {user.proveedor?.nombre ? user.proveedor.nombre.charAt(0).toUpperCase() : "P"}
                        </div>
                        <span className="text-xs font-semibold text-zinc-100 capitalize">
                            {user.proveedor?.nombre || "Sin Proveedor"}
                        </span>
                    </div>
                );
            case "dias_credito":
                return (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-zinc-800/90 text-zinc-300 border border-zinc-700/50">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        {user.numeroDiasCredito} días
                    </span>
                );
            case "monto":
                return (
                    <span className="font-mono text-xs font-bold text-emerald-400">
                        S/ {Number(user.monto || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                );
            case "status":
                return (
                    <Chip
                        className="capitalize font-semibold text-[11px]"
                        color={user.estado === 'pendiente' ? 'warning' : 'success'}
                        size="sm"
                        variant="flat"
                    >
                        {user.estado === 'pendiente' ? 'Pendiente' : 'Pagado'}
                    </Chip>
                );
            case "responsable":
                return (
                    <div className="flex items-center gap-2">
                        <div className="w-5 h-5 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-[10px] text-zinc-400 font-semibold shrink-0">
                            {(user.usuario?.username || user.usuario?.name || "U").charAt(0).toUpperCase()}
                        </div>
                        <span className="text-xs text-zinc-300 font-medium">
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
                                className="bg-lime-500/10 hover:bg-lime-500/20 text-lime-400 border border-lime-500/30 text-xs font-semibold transition-colors"
                                onPress={() => {
                                    setOpen(true);
                                    setCurrentCompra(user.id);
                                    setCurrentMonto(user.monto);
                                }}
                            >
                                Realizar Pago
                            </Button>
                        ) : (
                            <Dropdown>
                                <DropdownTrigger>
                                    <Button isIconOnly size="sm" variant="light" className="text-zinc-400 hover:text-white">
                                        <VerticalDotsIcon className="w-4 h-4" />
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu aria-label="Opciones de compra">
                                    <DropdownItem
                                        key="pagado"
                                        className="text-xs text-zinc-300"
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
                        startContent={<SearchIcon className="text-zinc-400 text-small" />}
                        value={filterValue}
                        onClear={() => onClear()}
                        onValueChange={onSearchChange}
                        classNames={{
                            inputWrapper: "bg-zinc-900/80 border border-zinc-800 text-white placeholder:text-zinc-500 hover:border-zinc-700 focus-within:border-lime-500/50",
                        }}
                    />
                    <div className="flex gap-3 items-center">
                        <Dropdown>
                            <DropdownTrigger className="hidden sm:flex">
                                <Button
                                    endContent={<ChevronDownIcon className="text-small text-zinc-400" />}
                                    variant="flat"
                                    className="bg-zinc-900/80 border border-zinc-800 text-zinc-300 text-xs font-medium"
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
                            >
                                {statusOptions.map((status) => (
                                    <DropdownItem key={status.uid} className="capitalize text-xs">
                                        {capitalize(status.name)}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>
                    </div>
                </div>
                <div className="flex justify-between items-center px-1">
                    <span className="text-zinc-400 text-xs font-medium">
                        Total <strong className="text-zinc-200">{filteredItems.length}</strong> compras a crédito
                    </span>
                    <label className="flex items-center gap-2 text-zinc-400 text-xs">
                        Filas por página:
                        <select
                            className="bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs rounded-lg px-2 py-1 outline-none focus:border-lime-500/50"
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
                <span className="w-[30%] text-xs text-zinc-400 font-medium">
                    {selectedKeys === "all"
                        ? "Todos los items seleccionados"
                        : `${selectedKeys.size} de ${filteredItems.length} seleccionados`}
                </span>
                <Pagination
                    isCompact
                    showControls
                    showShadow
                    color="success"
                    page={page}
                    total={pages}
                    onChange={setPage}
                />
                <div className="hidden sm:flex w-[30%] justify-end gap-2">
                    <Button isDisabled={pages === 1 || page === 1} size="sm" variant="flat" onPress={onPreviousPage} className="text-xs bg-zinc-800 text-zinc-300">
                        Anterior
                    </Button>
                    <Button isDisabled={pages === 1 || page === pages} size="sm" variant="flat" onPress={onNextPage} className="text-xs bg-zinc-800 text-zinc-300">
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
                    wrapper: "max-h-[480px] bg-zinc-900/60 border border-zinc-800/80 rounded-2xl shadow-xl backdrop-blur-md",
                    th: "bg-zinc-900/90 text-zinc-400 text-[11px] font-bold tracking-wider uppercase border-b border-zinc-800 py-3",
                    td: "py-3 border-b border-zinc-800/40 text-zinc-200 text-xs",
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
                            <p className="text-zinc-400 text-sm font-medium">Ninguna compra a crédito encontrada</p>
                            <p className="text-zinc-600 text-xs">Ajusta los filtros de búsqueda</p>
                        </div>
                    }
                    items={sortedItems}
                >
                    {(item) => (
                        <TableRow key={item.id} className="hover:bg-zinc-800/30 transition-colors">
                            {(columnKey) => <TableCell>{renderCell(item, columnKey) as React.ReactNode}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
};

export default TablaComprasCredito;
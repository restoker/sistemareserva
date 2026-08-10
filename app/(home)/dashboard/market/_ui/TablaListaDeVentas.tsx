'use client';

import type { SVGProps } from "react";
import type { Selection, SortDescriptor } from "@heroui/react";

import React from "react";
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
    Input,
    Chip,
} from "@heroui/react";
import { Venta } from "@/interfaces";
import formatPrice from "@/lib/format-price";
import { useRouter } from "next/navigation";
import { Icon } from "@iconify/react";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
    size?: number;
};

export const columns = [
    { name: "CLIENTE", uid: "cliente" },
    { name: "MÉTODO DE PAGO", uid: "tipoDePago" },
    { name: "COMPROBANTE", uid: "comprobante" },
    { name: "MONTO", uid: "total", sortable: true },
    { name: "RESPONSABLE", uid: "responsable", sortable: true },
    { name: "FECHA", uid: "fecha emision", sortable: true },
    { name: "", uid: "actions" },
];

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

const INITIAL_VISIBLE_COLUMNS = ["cliente", "tipoDePago", "comprobante", "total", "responsable", "fecha emision", "actions"];

const TablaListaDeVentas = ({ ventas }: { ventas: Venta[] }) => {
    const router = useRouter();

    const [filterValue, setFilterValue] = React.useState("");
    const [selectedKeys, setSelectedKeys] = React.useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = React.useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = React.useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = React.useState(8);
    const [sortDescriptor, setSortDescriptor] = React.useState<SortDescriptor>({
        column: "fecha emision",
        direction: "descending",
    });

    const [page, setPage] = React.useState(1);

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = React.useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = React.useMemo(() => {
        let filteredVentas = [...ventas];

        if (hasSearchFilter) {
            filteredVentas = filteredVentas.filter((venta) =>
                venta.cliente?.toLowerCase().includes(filterValue.toLowerCase()) ||
                venta.user?.name?.toLowerCase().includes(filterValue.toLowerCase()) ||
                venta.tipoDePago.nombre.toLowerCase().includes(filterValue.toLowerCase()),
            );
        }
        return filteredVentas;
    }, [ventas, filterValue, statusFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = React.useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = React.useMemo(() => {
        return [...items].sort((a: Venta, b: Venta) => {
            const first = a[sortDescriptor.column as keyof Venta] as number;
            const second = b[sortDescriptor.column as keyof Venta] as number;
            const cmp = first < second ? -1 : first > second ? 1 : 0;

            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    // Calculate summary stats
    const totalMonto = React.useMemo(() => {
        return ventas.reduce((acc, v) => acc + v.comprobantePago.monto, 0);
    }, [ventas]);

    const ventasHoy = React.useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return ventas.filter((v) => {
            const ventaDate = new Date(v.createdAt);
            ventaDate.setHours(0, 0, 0, 0);
            return ventaDate.getTime() === today.getTime();
        }).length;
    }, [ventas]);

    const formatFecha = (date: Date) => {
        const d = new Date(date);
        return d.toLocaleDateString('es-PE', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
        });
    };

    const formatHora = (date: Date) => {
        const d = new Date(date);
        return d.toLocaleTimeString('es-PE', {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getPaymentColor = (tipo: string): "success" | "primary" | "warning" | "secondary" | "danger" | "default" => {
        const lower = tipo.toLowerCase();
        if (lower.includes('efectivo') || lower.includes('cash')) return 'success';
        if (lower.includes('tarjeta') || lower.includes('card')) return 'primary';
        if (lower.includes('yape') || lower.includes('plin')) return 'secondary';
        if (lower.includes('transfer')) return 'warning';
        return 'default';
    };

    const getPaymentIcon = (tipo: string) => {
        const lower = tipo.toLowerCase();
        if (lower.includes('efectivo') || lower.includes('cash')) return 'solar:wallet-money-bold-duotone';
        if (lower.includes('tarjeta') || lower.includes('card')) return 'solar:card-bold-duotone';
        if (lower.includes('yape') || lower.includes('plin')) return 'solar:smartphone-bold-duotone';
        if (lower.includes('transfer')) return 'solar:card-transfer-bold-duotone';
        return 'solar:banknote-bold-duotone';
    };

    const renderCell = React.useCallback((venta: Venta, columnKey: React.Key) => {
        switch (columnKey) {
            case "cliente":
                return (
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-emerald-400/20 to-cyan-400/20 ring-1 ring-white/10">
                            <Icon
                                icon="solar:user-bold-duotone"
                                className="text-emerald-400"
                                width={18}
                            />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm font-medium text-white/90 leading-tight">
                                {venta.cliente || 'Cliente general'}
                            </span>
                            {venta.numeroDocument && (
                                <span className="text-[11px] text-white/40 font-mono tracking-wide">
                                    {venta.tipoDocumento}: {venta.numeroDocument}
                                </span>
                            )}
                        </div>
                    </div>
                );
            case "tipoDePago":
                return (
                    <Chip
                        variant="flat"
                        color={getPaymentColor(venta.tipoDePago.nombre)}
                        size="sm"
                        startContent={
                            <Icon
                                icon={getPaymentIcon(venta.tipoDePago.nombre)}
                                width={14}
                                className="ml-1"
                            />
                        }
                        classNames={{
                            base: "h-7 px-2",
                            content: "text-[12px] font-semibold tracking-wide",
                        }}
                    >
                        {venta.tipoDePago.nombre}
                    </Chip>
                );
            case "comprobante":
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-white/70">
                            {venta.comprobantePago.tipoComprobantePago.nombre}
                        </span>
                        <span className="text-[11px] text-white/35 font-mono">
                            {venta.comprobantePago.tipoComprobantePago.serie}
                        </span>
                    </div>
                );
            case "total":
                return (
                    <div className="flex items-center gap-1.5">
                        <span className="text-sm font-semibold text-emerald-400 tabular-nums tracking-tight">
                            {formatPrice(venta.comprobantePago.monto)}
                        </span>
                    </div>
                );
            case "responsable":
                return (
                    <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/5 ring-1 ring-white/10">
                            <Icon
                                icon="solar:user-id-bold-duotone"
                                className="text-white/50"
                                width={13}
                            />
                        </div>
                        <span className="text-xs text-white/60 font-medium">
                            {venta.user?.name || '---'}
                        </span>
                    </div>
                );
            case "fecha emision":
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-medium text-white/70 tabular-nums">
                            {formatFecha(venta.createdAt)}
                        </span>
                        <span className="text-[11px] text-white/35 tabular-nums">
                            {formatHora(venta.createdAt)}
                        </span>
                    </div>
                );
            case "actions":
                return (
                    <div className="flex items-center justify-end">
                        <Dropdown
                            classNames={{
                                content: "bg-zinc-900/95 backdrop-blur-xl border border-white/10 shadow-2xl min-w-[160px]",
                            }}
                        >
                            <DropdownTrigger>
                                <Button
                                    isIconOnly
                                    size="sm"
                                    variant="light"
                                    className="text-white/30 data-[hover=true]:text-white/70 data-[hover=true]:bg-white/5 transition-all duration-200"
                                >
                                    <Icon icon="solar:menu-dots-bold" width={18} />
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                aria-label="Acciones de venta"
                                classNames={{
                                    base: "p-1",
                                }}
                                itemClasses={{
                                    base: "text-white/70 data-[hover=true]:text-white data-[hover=true]:bg-white/10 rounded-lg gap-3 px-3 py-2",
                                }}
                            >
                                <DropdownItem
                                    key="view"
                                    startContent={<Icon icon="solar:eye-bold-duotone" width={18} className="text-cyan-400" />}
                                    onPress={() => router.push(`/dashboard/recivos/${venta.id}`)}
                                >
                                    Ver detalle
                                </DropdownItem>
                                <DropdownItem
                                    key="receipt"
                                    startContent={<Icon icon="solar:document-text-bold-duotone" width={18} className="text-amber-400" />}
                                    onPress={() => router.push(`/dashboard/recivos/${venta.id}`)}
                                >
                                    Ver comprobante
                                </DropdownItem>
                            </DropdownMenu>
                        </Dropdown>
                    </div>
                );
            default:
                return null;
        }
    }, [router]);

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
            <div className="flex flex-col gap-6">
                {/* Summary Stats Row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Total ventas */}
                    <div className="group relative overflow-hidden rounded-2xl border border-white/6 bg-white/3 px-5 py-4 transition-all duration-300 hover:border-white/12 hover:bg-white/5">
                        <div className="absolute inset-0 bg-linear-to-br from-emerald-500/4 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="relative flex items-center gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 ring-1 ring-emerald-500/20">
                                <Icon icon="solar:bag-check-bold-duotone" className="text-emerald-400" width={20} />
                            </div>
                            <div>
                                <p className="text-[11px] font-medium uppercase tracking-widest text-white/35">Total ventas</p>
                                <p className="text-xl font-bold text-white/90 tabular-nums tracking-tight">{ventas.length}</p>
                            </div>
                        </div>
                    </div>

                    {/* Monto acumulado */}
                    <div className="group relative overflow-hidden rounded-2xl border border-white/6 bg-white/3 px-5 py-4 transition-all duration-300 hover:border-white/12 hover:bg-white/5">
                        <div className="absolute inset-0 bg-linear-to-br from-cyan-500/4 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="relative flex items-center gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 ring-1 ring-cyan-500/20">
                                <Icon icon="solar:wallet-bold-duotone" className="text-cyan-400" width={20} />
                            </div>
                            <div>
                                <p className="text-[11px] font-medium uppercase tracking-widest text-white/35">Monto total</p>
                                <p className="text-xl font-bold text-white/90 tabular-nums tracking-tight">{formatPrice(totalMonto)}</p>
                            </div>
                        </div>
                    </div>

                    {/* Ventas hoy */}
                    <div className="group relative overflow-hidden rounded-2xl border border-white/6 bg-white/3 px-5 py-4 transition-all duration-300 hover:border-white/12 hover:bg-white/5">
                        <div className="absolute inset-0 bg-linear-to-br from-amber-500/4 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="relative flex items-center gap-4">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 ring-1 ring-amber-500/20">
                                <Icon icon="solar:calendar-bold-duotone" className="text-amber-400" width={20} />
                            </div>
                            <div>
                                <p className="text-[11px] font-medium uppercase tracking-widest text-white/35">Ventas hoy</p>
                                <p className="text-xl font-bold text-white/90 tabular-nums tracking-tight">{ventasHoy}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Search & Controls Row */}
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
                    <Input
                        isClearable
                        className="w-full sm:max-w-[320px]"
                        placeholder="Buscar por cliente, responsable..."
                        startContent={
                            <Icon
                                icon="solar:magnifer-linear"
                                className="text-white/30"
                                width={18}
                            />
                        }
                        value={filterValue}
                        onClear={() => onClear()}
                        onValueChange={onSearchChange}
                        variant="bordered"
                        size="sm"
                        classNames={{
                            inputWrapper: "border-white/[0.08] bg-white/[0.02] data-[hover=true]:border-white/[0.15] group-data-[focus=true]:border-emerald-500/40 h-10 transition-colors duration-200",
                            input: "text-sm text-white/70 placeholder:text-white/25",
                        }}
                    />
                    <div className="flex items-center gap-3">

                        <label className="flex items-center gap-2 text-white/30 text-xs">
                            <span className="hidden sm:inline">Mostrar</span>
                            <select
                                className="bg-white/4 border border-white/8 rounded-lg text-white/60 text-xs px-2 py-2 outline-none focus:border-white/2 transition-colors duration-200 cursor-pointer appearance-none"
                                value={rowsPerPage}
                                onChange={onRowsPerPageChange}
                            >
                                <option value="5">5</option>
                                <option value="8">8</option>
                                <option value="10">10</option>
                                <option value="15">15</option>
                                <option value="20">20</option>
                            </select>
                        </label>
                    </div>
                </div>
            </div>
        );
    }, [
        filterValue,
        statusFilter,
        visibleColumns,
        onSearchChange,
        onRowsPerPageChange,
        ventas.length,
        hasSearchFilter,
        totalMonto,
        ventasHoy,
        rowsPerPage,
    ]);

    const bottomContent = React.useMemo(() => {
        return (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-3">
                <div className="flex items-center gap-2">
                    <span className="text-xs text-white/25">
                        {selectedKeys === "all"
                            ? `${filteredItems.length} seleccionadas`
                            : selectedKeys.size > 0
                                ? `${selectedKeys.size} de ${filteredItems.length} seleccionadas`
                                : `${filteredItems.length} registros`}
                    </span>
                    {hasSearchFilter && (
                        <Chip
                            size="sm"
                            variant="flat"
                            color="warning"
                            classNames={{
                                base: "h-5",
                                content: "text-[10px] font-medium px-1",
                            }}
                        >
                            Filtrado
                        </Chip>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    <Button
                        isDisabled={pages === 1 || page === 1}
                        size="sm"
                        variant="flat"
                        className="bg-white/4 text-white/40 border border-white/6 hover:border-white/12 hover:text-white/60 disabled:opacity-30 h-8 min-w-8 px-3 transition-all duration-200"
                        onPress={onPreviousPage}
                    >
                        <Icon icon="solar:arrow-left-linear" width={14} />
                    </Button>
                    <Pagination
                        isCompact
                        showControls={false}
                        showShadow={false}
                        color="success"
                        page={page}
                        total={pages}
                        onChange={setPage}
                        classNames={{
                            cursor: "bg-emerald-500/80 text-white shadow-lg shadow-emerald-500/20",
                            item: "bg-white/[0.03] text-white/40 [data-hover=true]:bg-white/[0.08]",
                        }}
                    />
                    <Button
                        isDisabled={pages === 1 || page === pages}
                        size="sm"
                        variant="flat"
                        className="bg-white/4 text-white/40 border border-white/6 hover:border-white/12 hover:text-white/60 disabled:opacity-30 h-8 min-w-8 px-3 transition-all duration-200"
                        onPress={onNextPage}
                    >
                        <Icon icon="solar:arrow-right-linear" width={14} />
                    </Button>
                </div>
            </div>
        );
    }, [selectedKeys, items.length, page, pages, hasSearchFilter, filteredItems.length]);

    return (
        <div className="w-full">
            <Table
                isHeaderSticky
                aria-label="Tabla de ventas con paginacion y ordenamiento"
                bottomContent={bottomContent}
                bottomContentPlacement="outside"
                classNames={{
                    wrapper: "max-h-[520px] bg-transparent shadow-none border-none p-0",
                    table: "min-w-full",
                    thead: "[&>tr]:first:shadow-none",
                    th: "bg-white/[0.03] text-[11px] font-semibold uppercase tracking-widest text-white/30 border-b border-white/[0.06] first:rounded-l-xl last:rounded-r-xl py-3 px-4",
                    td: "py-3 px-4 border-b border-white/4",
                    tr: "transition-colors duration-150 data-[hover=true]:bg-white/[0.03] data-[selected=true]:bg-emerald-500/[0.06] cursor-pointer",
                }}
                selectedKeys={selectedKeys}
                selectionMode="multiple"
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
                            align={column.uid === "actions" ? "end" : "start"}
                            allowsSorting={column.sortable}
                        >
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody emptyContent={
                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/4 ring-1 ring-white/8">
                            <Icon icon="solar:bag-cross-bold-duotone" className="text-white/20" width={28} />
                        </div>
                        <div className="text-center">
                            <p className="text-sm font-medium text-white/40">Sin ventas registradas</p>
                            <p className="text-xs text-white/20 mt-1">Las ventas apareceran aqui automaticamente</p>
                        </div>
                    </div>
                } items={sortedItems}>
                    {(item) => (
                        <TableRow key={item.id}>
                            {(columnKey) => <TableCell>{renderCell(item, columnKey) as React.ReactNode}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </div>
    );
}

export default TablaListaDeVentas
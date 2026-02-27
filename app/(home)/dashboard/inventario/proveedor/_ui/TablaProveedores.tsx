'use client';

import React, { useCallback, useMemo, useState } from "react";
import type { SVGProps } from "react";
import type { Selection, ChipProps, SortDescriptor } from "@heroui/react";
import {
    Input,
    Button,
    DropdownTrigger,
    Dropdown,
    DropdownMenu,
    DropdownItem,
    Chip,
    Pagination,
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    useDisclosure,
    cn,
} from "@heroui/react";
import { Proveedores, TipoDocumento } from "@/interfaces";
import ModalNewProveedorForm from "./ModalNewProveedorForm";
import { proveedorStore } from "@/store/proveedorStore";
import ModalDeleteProveedor from "./ModalDeleteProveedor";
import { useRouter } from "next/navigation";
// import ModalDeleteCategoria from "./ModalDeleteCategoria";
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
    { name: "NOMBRE", uid: "nombre", sortable: true },
    { name: "ESTADO", uid: "estado", sortable: true },
    // { name: "TIPO DOCUMENTO", uid: "tipoDocumento" },
    { name: "NUMERO DOCUMENTO", uid: "numeroDocumento" },
    { name: "TELEFONO", uid: "telefono" },
    { name: "DIRECCION", uid: "direccion" },
    { name: "ACCIONES", uid: "acciones" },
];

export const statusOptions = [
    { name: "Activo", uid: "active" },
    { name: "Inactivo", uid: "inactive" }
];

// export const users = [
//     {
//         id: 1,
//         nombre: "Tony Reichert",
//         estado: "active",
//     },

// ];

const statusColorMap: Record<string, ChipProps["color"]> = {
    success: "success",
    danger: "danger",
};

const INITIAL_VISIBLE_COLUMNS = ["nombre", "estado", "tipoDocumento", "numeroDocumento", "telefono", "direccion", "acciones"];
// type User = (typeof users)[0];
const TableProveedores = ({ proveedores, tipoDocumentos }: { proveedores: Proveedores[], tipoDocumentos: TipoDocumento[] }) => {
    const router = useRouter()
    const { handleProveedorId, handleOpen } = proveedorStore()
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "age",
        direction: "ascending",
    });

    const [page, setPage] = useState(1);

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filteredUsers = [...proveedores];

        if (hasSearchFilter) {
            filteredUsers = filteredUsers.filter((proveedor) =>
                proveedor.nombre.toLowerCase().includes(filterValue.toLowerCase()),
            );
        }
        // if (statusFilter !== "all" && Array.from(statusFilter).length !== statusOptions.length) {
        //   filteredUsers = filteredUsers.filter((categoria) =>
        //     Array.from(statusFilter).includes(categoria.activo),
        //);
        //}
        return filteredUsers;
    }, [proveedores, filterValue]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: Proveedores, b: Proveedores) => {
            const first = a[sortDescriptor.column as keyof Proveedores] as string;
            const second = b[sortDescriptor.column as keyof Proveedores] as string;
            const cmp = first < second ? -1 : first > second ? 1 : 0;

            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const renderCell = useCallback((user: Proveedores, columnKey: React.Key) => {
        const cellValue = user[columnKey as keyof Proveedores];

        switch (columnKey) {
            case "nombre":
                return (
                    <div className="flex flex-col max-w-md">
                        <p className="text-bold text-small capitalize text-white">{cellValue}</p>
                        {/*<p className="text-bold text-tiny capitalize text-default-400">{user.id}</p>*/}
                    </div>
                );

            case "numeroDocumento":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-small capitalize text-white">{cellValue}</p>
                        {/*<p className="text-bold text-tiny capitalize text-default-400">{user.nombre}</p>*/}
                    </div>
                );

            // case "estado":
            //     return (
            //         <div className="flex flex-col">
            //             {/* <p className="text-bold text-small capitalize text-white">{cellValue}</p> */}
            //             <p className={cn("text-bold text-small capitalize text-white", user.activo ? "text-green-500 bg-lime-50/10 rounded-4xl px-2 py-1 w-fit" : "text-red-500 bg-red-400/50 rounded-4xl px-2 py-1")}>{user.activo ? "Activo" : "Inactivo"}</p>
            //         </div>
            //     );

            case "telefono":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-small capitalize text-white">{cellValue}</p>
                        {/*<p className="text-bold text-tiny capitalize text-default-400">{user.nombre}</p>*/}
                    </div>
                );

            case "direccion":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-small capitalize text-white">{cellValue}</p>
                        {/*<p className="text-bold text-tiny capitalize text-default-400">{user.nombre}</p>*/}
                    </div>
                );

            case "estado":
                return (
                    <Chip className="capitalize text-white" color={statusColorMap[user.activo ? "success" : "danger"]} size="sm" variant="flat">
                        {/*{cellValue}*/}
                        {user.activo ? "Activo" : "Inactivo"}
                    </Chip>
                );

            case "acciones":
                return (
                    <Dropdown>
                        <DropdownTrigger>
                            <Button isIconOnly size="sm" variant="light">
                                <VerticalDotsIcon className="text-white" />
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu>
                            {/* <DropdownItem key="view">View</DropdownItem> */}
                            <DropdownItem
                                key="edit"
                                onPress={() => {
                                    router.push(`/dashboard/inventario/proveedor?id=${user.id}`);
                                    onOpenChange();
                                }}
                            >
                                Editar
                            </DropdownItem>
                            <DropdownItem key="delete" onPress={() => {
                                handleProveedorId(user.id)
                                handleOpen(true);
                            }}>
                                Eliminar
                            </DropdownItem>
                        </DropdownMenu>
                    </Dropdown>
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
                <div className="flex justify-between gap-3 items-end">
                    <Input
                        isClearable
                        className="w-full sm:max-w-[44%] border border-white rounded-lg"
                        classNames={{
                            clearButton: 'text-red-400'
                        }}
                        placeholder="Buscar por nombre"
                        startContent={<SearchIcon className="text-white" />}
                        value={filterValue}
                        onClear={() => onClear()}
                        onValueChange={onSearchChange}
                    />
                    <div className="flex gap-3">
                        <Dropdown>
                            <DropdownTrigger className="hidden sm:flex">
                                <Button endContent={<ChevronDownIcon className="text-small" />} variant="flat">
                                    Status
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                disallowEmptySelection
                                aria-label="Table Columns"
                                closeOnSelect={false}
                                selectedKeys={statusFilter}
                                selectionMode="multiple"
                                onSelectionChange={setStatusFilter}
                            >
                                {statusOptions.map((status) => (
                                    <DropdownItem key={status.uid} className="capitalize">
                                        {capitalize(status.name)}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>
                        <Dropdown>
                            <DropdownTrigger className="hidden sm:flex">
                                <Button endContent={<ChevronDownIcon className="text-small" />} variant="flat">
                                    Columnas
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                disallowEmptySelection
                                aria-label="Table Columns"
                                closeOnSelect={false}
                                selectedKeys={visibleColumns}
                                selectionMode="multiple"
                                onSelectionChange={setVisibleColumns}
                            >
                                {columns.map((column) => (
                                    <DropdownItem key={column.uid} className="capitalize">
                                        {capitalize(column.name)}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>
                        <Button
                            className="group"
                            color="success"
                            endContent={<PlusIcon className="group-hover:rotate-180 transition-all duration-500" />}
                            onPress={onOpen}
                        >
                            Agregar proveedor
                        </Button>
                    </div>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-default-400 text-small">Total {proveedores.length} proveedores</span>
                    <label className="flex items-center text-small text-white">
                        Filas por pagina:
                        <select
                            className="bg-transparent outline-solid outline-transparent text-small text-white"
                            onChange={onRowsPerPageChange}
                        >
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="15">15</option>
                        </select>
                    </label>
                </div>
            </div>
        );
    }, [
        filterValue,
        statusFilter,
        visibleColumns,
        onSearchChange,
        onRowsPerPageChange,
        proveedores.length,
        hasSearchFilter,
    ]);

    const bottomContent = React.useMemo(() => {
        return (
            <div className="py-2 px-2 flex justify-between items-center">
                <span className="w-[30%] text-small text-white/70">
                    {selectedKeys === "all"
                        ? "All items selected"
                        : `${selectedKeys.size} of ${filteredItems.length} seleccionados`}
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
                    <Button isDisabled={pages === 1} size="sm" variant="flat" onPress={onPreviousPage}>
                        anterior
                    </Button>
                    <Button isDisabled={pages === 1} size="sm" variant="flat" onPress={onNextPage}>
                        siguiente
                    </Button>
                </div>
            </div>
        );
    }, [selectedKeys, items.length, page, pages, hasSearchFilter]);

    return (
        <>
            <ModalDeleteProveedor />
            <ModalNewProveedorForm
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                tipoDocumentos={tipoDocumentos}
            />
            <Table
                isHeaderSticky
                aria-label="Ejemplo de tabla con celdas personalizadas, paginación y ordenamiento"
                bottomContent={bottomContent}
                bottomContentPlacement="outside"
                classNames={{
                    wrapper: "max-h-[382px]",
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
                            align={column.uid === "actions" ? "center" : "start"}
                            allowsSorting={column.sortable}
                            className="text-white"
                        >
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                <TableBody className="text-white" emptyContent={"No tiene agregado ningun proveedor 🥲"} items={sortedItems}>
                    {(item) => (
                        <TableRow key={item.id}>
                            {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </>
    )
}

export default TableProveedores
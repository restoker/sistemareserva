'use client';

import type { ChangeEvent, Key, SVGProps } from "react";
import type { Selection, ChipProps, SortDescriptor } from "@heroui/react";
import { useCallback, useMemo, useState } from "react";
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
    Pagination,
    useDisclosure,
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    addToast,
} from "@heroui/react";
import { useRouter } from "next/navigation";
import { Habitacion } from "@/interfaces";
import Image from "next/image";
import formatPrice from "@/lib/format-price";
// import { Icon } from "@iconify/react";
import { ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { useAction } from "next-safe-action/hooks";
import { deleteHabitacionAction } from "@/server/actions/delete-habitacion-action";
import Loader from "./Loader";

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
    { name: "Nº", uid: "numero" },
    { name: "Nivel", uid: "nivel" },
    { name: "Categoría", uid: "tipoHabitacion" },
    // { name: "Nombre", uid: "nombre", sortable: true },
    { name: "Precio", uid: "precio", sortable: true },
    { name: "Capacidad", uid: "capacidad" },
    { name: "Estado", uid: "estado", sortable: true },
    { name: "Descripción", uid: "descripcion" },
    { name: "Acciones", uid: "actions" },
];

const statusColorMap: Record<string, ChipProps["color"]> = {
    "libre": "success",
    "ocupado": "danger",
    "reservado": "warning",
    "limpieza": "warning",
    "mantenimiento": "warning",
};

const INITIAL_VISIBLE_COLUMNS = ["numero", "nivel", "tipoHabitacion", "precio", "capacidad", "estado", "descripcion", "actions"];

const Tabla = ({ habitaciones }: { habitaciones: Habitacion[] }) => {
    // console.log(habitaciones);
    const router = useRouter();
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [idToDelete, setIdToDelete] = useState<string | undefined>(undefined);
    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = useState(5);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "precio",
        direction: "ascending",
    });

    const [page, setPage] = useState(1);

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filteredUsers = [...habitaciones];

        if (hasSearchFilter) {
            filteredUsers = habitaciones.filter((user) => {
                const numero = String(user.numero!);
                return numero.startsWith(filterValue);
            });
        }
        // if (statusFilter !== "all" && Array.from(statusFilter).length !== statusOptions.length) {
        //     filteredUsers = habitaciones.filter((habitacion) =>
        //         Array.from(statusFilter).includes(habitacion.estado!),
        //     );
        // }
        return filteredUsers;
    }, [habitaciones, filterValue, statusFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;

        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: Habitacion, b: Habitacion) => {
            const first = a[sortDescriptor.column as keyof Habitacion] as number;
            const second = b[sortDescriptor.column as keyof Habitacion] as number;
            const cmp = first < second ? -1 : first > second ? 1 : 0;

            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);
    // console.log(sortedItems);

    const renderCell = useCallback((habitacion: Habitacion, columnKey: Key) => {
        const cellValue = habitacion[columnKey as keyof Habitacion];
        switch (columnKey) {
            case "tipoHabitacion":
                return (
                    // <User
                    //     avatarProps={{ radius: "sm", src: habitacion.tipoHabitacion!.imagen! }}
                    //     name={habitacion.tipoHabitacion!.nombre}
                    // />
                    <div>
                        <Image src={habitacion.tipoHabitacion!.imagen!} alt={habitacion.tipoHabitacion!.nombre} width={0} height={0} sizes="100vw" className="object-cover size-12" />
                    </div>
                );
            case "precio":
                return (
                    <div className="flex flex-col">
                        <p className="text-bold text-tiny capitalize text-default-900">{formatPrice(habitacion.precio)}</p>
                    </div>
                );
            case "estado":
                return (
                    <Chip className="capitalize" color={statusColorMap[habitacion.estado!]} size="sm" variant="flat">
                        {habitacion.estado}
                    </Chip>
                );
            case "actions":
                return (
                    <div className="relative flex justify-end items-center gap-2">
                        <Dropdown>
                            <DropdownTrigger>
                                <Button isIconOnly size="sm" variant="light">
                                    <VerticalDotsIcon className="text-default-900" />
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu>
                                {/* <DropdownItem key="view">Ver</DropdownItem> */}
                                <DropdownItem
                                    key="edit"
                                    onClick={() => {
                                        router.push(`/dashboard/habitacion/new?id=${habitacion.id}`);
                                    }}
                                >
                                    Editar
                                </DropdownItem>
                                <DropdownItem
                                    key="delete"
                                    onClick={() => {
                                        setIdToDelete(habitacion.id);
                                        onOpen();
                                    }}
                                >
                                    Eliminar
                                </DropdownItem>
                            </DropdownMenu>
                        </Dropdown>
                    </div>
                );
            default:
                return cellValue;
        }
    }, []);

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

    const topContent = useMemo(() => {
        return (
            <div className="flex flex-col gap-4">
                <div className="flex justify-between gap-3 items-end">
                    <Input
                        variant="bordered"
                        isClearable
                        className="w-full sm:max-w-[44%]"
                        placeholder="Busca por numero..."
                        startContent={<SearchIcon />}
                        value={filterValue}
                        onClear={() => onClear()}
                        onValueChange={onSearchChange}
                        classNames={{
                            inputWrapper: "bg-zinc-800 text-white",
                            clearButton: "text-red-400",
                        }}
                    />
                    <div className="flex gap-3">
                        {/* <Dropdown>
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
                        </Dropdown> */}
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
                        <Button onPress={() => router.push("/dashboard/habitacion/new")} color="success" endContent={<PlusIcon />}>
                            Nueva Habitación
                        </Button>
                    </div>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-default-400 text-small">Total {habitaciones.length} habitaciones</span>
                    <label className="flex items-center text-default-400 text-small">
                        Filas por página:
                        <select
                            className="bg-transparent outline-solid outline-transparent text-default-400 text-small"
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
        habitaciones.length,
        hasSearchFilter,
    ]);

    const bottomContent = useMemo(() => {
        return (
            <div className="py-2 px-2 flex justify-between items-center">
                <span className="w-[30%] text-small text-default-400">
                    {selectedKeys === "all"
                        ? "All items selected"
                        : `${selectedKeys.size} of ${filteredItems.length} selected`}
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
                        Previous
                    </Button>
                    <Button isDisabled={pages === 1} size="sm" variant="flat" onPress={onNextPage}>
                        Next
                    </Button>
                </div>
            </div>
        );
    }, [selectedKeys, items.length, page, pages, hasSearchFilter]);

    const { execute, status } = useAction(deleteHabitacionAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Exito 😎',
                        description: data.msg,
                        color: 'success',
                    })
                    onClose();
                    setIdToDelete(undefined);
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                    })
                }
            }
        },
        onError: (error) => {
            addToast({
                title: 'Error',
                description: 'Error al eliminar la habitacion',
                color: 'danger',
            })
        }
    });
    const handleDelete = () => {
        if (!idToDelete) return;
        execute({ id: idToDelete });
    };

    return (
        <>
            {status === "executing" ? <Loader /> : null}
            <Modal backdrop="blur" className="z-40" isOpen={isOpen} onClose={() => {
                onClose();
                setIdToDelete(undefined);
            }}>
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1 text-center text-red-400 font-bold">Eliminar habitacion</ModalHeader>
                            <ModalBody>
                                <ExclamationTriangleIcon className="text-red-400 self-center" width="54" height="54" />
                                <p className="text-center py-6">
                                    Una habitacion eliminada, no se podra recuperar. presiones los botones para confirmar la eliminación o cancelar la acción.
                                </p>
                            </ModalBody>
                            <ModalFooter>
                                <Button color="default" variant="light" onPress={() => {
                                    onClose();
                                    setIdToDelete(undefined);
                                }}>
                                    Cancelar
                                </Button>
                                <Button
                                    color="danger"
                                    onPress={handleDelete}
                                >
                                    Eliminar
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>
            <Table
                isHeaderSticky
                aria-label="Example table with custom cells, pagination and sorting"
                bottomContent={bottomContent}
                bottomContentPlacement="outside"
                classNames={{
                    wrapper: "max-h-[682px] w-full overflow-x-auto",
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
                        >
                            {column.name}
                        </TableColumn>
                    )}
                </TableHeader>
                {habitaciones.length === 0
                    ?
                    <p className="size-full flex items-center justify-center">No hay habitaciones</p>
                    :
                    <TableBody emptyContent={"No hay habitaciones"} items={sortedItems}>
                        {(item) => (
                            <TableRow key={item.id}>
                                {(columnKey) => <TableCell className="text-white">{renderCell(item, columnKey) as React.ReactNode}</TableCell>}
                            </TableRow>
                        )}
                    </TableBody>
                }
            </Table>
        </>
    );
}

export default Tabla
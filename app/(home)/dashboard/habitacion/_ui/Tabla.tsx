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
import {
    ExclamationTriangleIcon,
    PencilSquareIcon,
    TrashIcon,
    UserGroupIcon,
    BuildingOfficeIcon,
    AdjustmentsHorizontalIcon,
    MagnifyingGlassIcon,
    EllipsisVerticalIcon,
    PlusIcon as HeroPlusIcon,
    ChevronDownIcon as HeroChevronDownIcon
} from "@heroicons/react/24/outline";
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
    { name: "Precio", uid: "precio", sortable: true },
    { name: "Capacidad", uid: "capacidad" },
    { name: "Estado", uid: "estado", sortable: true },
    { name: "Descripción", uid: "descripcion" },
    { name: "Acciones", uid: "actions" },
];

const statusColorMap: Record<string, { color: ChipProps["color"]; label: string }> = {
    libre: { color: "success", label: "Libre" },
    disponible: { color: "success", label: "Disponible" },
    ocupado: { color: "danger", label: "Ocupado" },
    ocupada: { color: "danger", label: "Ocupada" },
    reservado: { color: "warning", label: "Reservado" },
    limpieza: { color: "warning", label: "Limpieza" },
    mantenimiento: { color: "warning", label: "Mantenimiento" },
};

const INITIAL_VISIBLE_COLUMNS = ["numero", "nivel", "tipoHabitacion", "precio", "capacidad", "estado", "descripcion", "actions"];

const Tabla = ({ habitaciones }: { habitaciones: Habitacion[] }) => {
    const router = useRouter();
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [idToDelete, setIdToDelete] = useState<string | undefined>(undefined);
    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns, setVisibleColumns] = useState<Selection>(
        new Set(INITIAL_VISIBLE_COLUMNS),
    );
    const [statusFilter, setStatusFilter] = useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "numero",
        direction: "ascending",
    });

    const [page, setPage] = useState(1);

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filteredHabitaciones = [...habitaciones];

        if (hasSearchFilter) {
            filteredHabitaciones = habitaciones.filter((room) => {
                const numero = String(room.numero || "");
                const categoria = room.tipoHabitacion?.nombre || "";
                const query = filterValue.toLowerCase();
                return numero.includes(query) || categoria.toLowerCase().includes(query) || String(room.nivel).includes(query);
            });
        }
        return filteredHabitaciones;
    }, [habitaciones, filterValue]);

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

    const renderCell = useCallback((habitacion: Habitacion, columnKey: Key) => {
        const cellValue = habitacion[columnKey as keyof Habitacion];
        switch (columnKey) {
            case "numero":
                return (
                    <div className="flex items-center gap-2">
                        <span className="font-extrabold text-white text-sm bg-zinc-900 border border-zinc-800 px-3 py-1 rounded-xl shadow-sm tracking-wide">
                            #{habitacion.numero}
                        </span>
                    </div>
                );
            case "nivel":
                return (
                    <span className="text-xs font-semibold text-zinc-300 bg-zinc-900/80 border border-zinc-800/80 px-2.5 py-1 rounded-xl">
                        Nivel {habitacion.nivel}
                    </span>
                );
            case "tipoHabitacion":
                return (
                    <div className="flex items-center gap-3 py-1">
                        {habitacion.tipoHabitacion?.imagen ? (
                            <div className="relative w-10 h-10 rounded-2xl overflow-hidden border border-zinc-800 shrink-0 shadow-sm bg-zinc-900">
                                <Image
                                    src={habitacion.tipoHabitacion.imagen}
                                    alt={habitacion.tipoHabitacion?.nombre ?? "Habitación"}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        ) : (
                            <div className="w-10 h-10 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 text-lime-400">
                                <BuildingOfficeIcon className="w-5 h-5" />
                            </div>
                        )}
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-white tracking-tight">
                                {habitacion.tipoHabitacion?.nombre ?? "Sin Categoría"}
                            </span>
                        </div>
                    </div>
                );
            case "precio":
                return (
                    <span className="text-xs font-extrabold text-lime-400 tracking-tight">
                        {formatPrice(habitacion.precio)}
                    </span>
                );
            case "capacidad":
                return (
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 bg-zinc-900/60 border border-zinc-800/80 px-2.5 py-1 rounded-xl">
                        <UserGroupIcon className="w-3.5 h-3.5 text-lime-400" />
                        <span>{habitacion.capacidad ?? 1} pers.</span>
                    </div>
                );
            case "estado":
                const statusKey = (habitacion.estado || "libre").toLowerCase();
                const statusInfo = statusColorMap[statusKey] || { color: "default", label: habitacion.estado || "N/A" };
                return (
                    <Chip
                        className="capitalize font-semibold text-xs border border-zinc-800 px-1"
                        color={statusInfo.color}
                        variant="flat"
                        size="sm"
                    >
                        {statusInfo.label}
                    </Chip>
                );
            case "descripcion":
                return (
                    <span
                        className="text-xs text-zinc-400 max-w-[200px] truncate block font-medium"
                        title={habitacion.descripcion || undefined}
                    >
                        {habitacion.descripcion || "—"}
                    </span>
                );
            case "actions":
                return (
                    <div className="relative flex justify-end items-center gap-2">
                        <Dropdown
                            classNames={{
                                content: "bg-zinc-950 border border-zinc-800 text-white rounded-2xl shadow-2xl p-1.5",
                            }}
                        >
                            <DropdownTrigger>
                                <Button isIconOnly size="sm" variant="light" className="text-zinc-400 hover:text-white rounded-xl">
                                    <EllipsisVerticalIcon className="w-5 h-5" />
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu aria-label="Acciones de Habitación">
                                <DropdownItem
                                    key="edit"
                                    startContent={<PencilSquareIcon className="w-4 h-4 text-lime-400" />}
                                    className="rounded-xl text-zinc-200 hover:bg-zinc-900 hover:text-white text-xs font-medium"
                                    onClick={() => {
                                        router.push(`/dashboard/habitacion/new?id=${habitacion.id}`);
                                    }}
                                >
                                    Editar
                                </DropdownItem>
                                <DropdownItem
                                    key="delete"
                                    startContent={<TrashIcon className="w-4 h-4 text-rose-400" />}
                                    className="rounded-xl text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 text-xs font-medium"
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
    }, [router, onOpen]);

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
            <div className="flex flex-col gap-4 mb-2">
                <div className="flex flex-col sm:flex-row justify-between gap-3 items-stretch sm:items-center">
                    <Input
                        variant="bordered"
                        isClearable
                        className="w-full sm:max-w-[40%]"
                        placeholder="Buscar por número, categoría o nivel..."
                        startContent={<MagnifyingGlassIcon className="w-4 h-4 text-zinc-400" />}
                        value={filterValue}
                        onClear={() => onClear()}
                        onValueChange={onSearchChange}
                        classNames={{
                            inputWrapper: "bg-zinc-950/80 border border-zinc-800 hover:border-zinc-700 focus-within:!border-lime-500/80 rounded-2xl text-white transition-all shadow-inner",
                            input: "text-white text-xs placeholder:text-zinc-500",
                            clearButton: "text-red-400 hover:text-red-300",
                        }}
                    />
                    <div className="flex items-center gap-3">
                        <Dropdown
                            classNames={{
                                content: "bg-zinc-950 border border-zinc-800 text-white rounded-2xl shadow-2xl p-1.5",
                            }}
                        >
                            <DropdownTrigger className="hidden sm:flex">
                                <Button
                                    endContent={<AdjustmentsHorizontalIcon className="w-4 h-4 text-zinc-400" />}
                                    variant="flat"
                                    className="bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700 text-zinc-300 text-xs font-semibold rounded-2xl px-4 py-2"
                                >
                                    Columnas
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu
                                disallowEmptySelection
                                aria-label="Columnas Visibles"
                                closeOnSelect={false}
                                selectedKeys={visibleColumns}
                                selectionMode="multiple"
                                onSelectionChange={setVisibleColumns}
                            >
                                {columns.map((column) => (
                                    <DropdownItem key={column.uid} className="capitalize text-xs rounded-xl">
                                        {capitalize(column.name)}
                                    </DropdownItem>
                                ))}
                            </DropdownMenu>
                        </Dropdown>

                        <Button
                            onPress={() => router.push("/dashboard/habitacion/new")}
                            className="bg-linear-to-r from-lime-500 to-teal-400 hover:from-lime-400 hover:to-teal-300 active:scale-[0.99] text-zinc-950 font-bold text-xs sm:text-sm rounded-2xl px-5 py-2.5 shadow-lg shadow-lime-500/20 hover:shadow-lime-500/35 transition-all duration-200 cursor-pointer flex items-center gap-2"
                        >
                            <HeroPlusIcon className="w-4 h-4 stroke-3" />
                            <span>Nueva Habitación</span>
                        </Button>
                    </div>
                </div>

                <div className="flex justify-between items-center px-1">
                    <span className="text-zinc-400 text-xs font-medium">
                        Total: <strong className="text-white font-bold">{habitaciones.length}</strong> habitaciones registradas
                    </span>
                    <label className="flex items-center gap-2 text-zinc-400 text-xs font-medium">
                        Filas por página:
                        <select
                            className="bg-zinc-900 border border-zinc-800 rounded-xl px-2 py-1 text-white text-xs outline-none cursor-pointer focus:border-lime-500/80 transition-colors"
                            value={rowsPerPage}
                            onChange={onRowsPerPageChange}
                        >
                            <option value="5">5</option>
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
        visibleColumns,
        onSearchChange,
        onRowsPerPageChange,
        onClear,
        habitaciones.length,
        rowsPerPage,
        router,
    ]);

    const bottomContent = useMemo(() => {
        return (
            <div className="py-3 px-2 flex justify-between items-center border-t border-zinc-800/60 mt-2">
                <span className="w-[30%] text-xs text-zinc-400 font-medium">
                    {selectedKeys === "all"
                        ? "Todas seleccionadas"
                        : `${selectedKeys.size} de ${filteredItems.length} seleccionadas`}
                </span>
                <Pagination
                    isCompact
                    showControls
                    showShadow
                    color="success"
                    page={page}
                    total={pages}
                    onChange={setPage}
                    classNames={{
                        wrapper: "gap-1",
                        item: "bg-zinc-900 border border-zinc-800 text-zinc-300 text-xs rounded-xl hover:bg-zinc-800",
                        cursor: "bg-lime-500 text-zinc-950 font-bold rounded-xl",
                    }}
                />
                <div className="hidden sm:flex w-[30%] justify-end gap-2">
                    <Button
                        isDisabled={page === 1}
                        size="sm"
                        variant="flat"
                        onPress={onPreviousPage}
                        className="bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs"
                    >
                        Anterior
                    </Button>
                    <Button
                        isDisabled={page === pages}
                        size="sm"
                        variant="flat"
                        onPress={onNextPage}
                        className="bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs"
                    >
                        Siguiente
                    </Button>
                </div>
            </div>
        );
    }, [selectedKeys, filteredItems.length, page, pages, onPreviousPage, onNextPage]);

    const { execute, status } = useAction(deleteHabitacionAction, {
        onSuccess: ({ data }) => {
            if (data) {
                if (data.ok) {
                    addToast({
                        title: 'Éxito',
                        description: data.msg,
                        color: 'success',
                    });
                    onClose();
                    setIdToDelete(undefined);
                } else {
                    addToast({
                        title: 'Error',
                        description: data.msg,
                        color: 'danger',
                    });
                }
            }
        },
        onError: () => {
            addToast({
                title: 'Error',
                description: 'Error al eliminar la habitación',
                color: 'danger',
            });
        }
    });

    const handleDelete = () => {
        if (!idToDelete) return;
        execute({ id: idToDelete });
    };

    return (
        <>
            {status === "executing" ? <Loader /> : null}

            {/* Modal de Confirmación de Eliminación */}
            <Modal
                backdrop="blur"
                isOpen={isOpen}
                onClose={() => {
                    onClose();
                    setIdToDelete(undefined);
                }}
                classNames={{
                    base: "bg-zinc-950/95 border border-zinc-800 text-white rounded-3xl shadow-2xl backdrop-blur-2xl max-w-md my-auto",
                    header: "border-b border-zinc-800/80 pb-4 pt-6 px-6",
                    body: "py-6 px-6 space-y-4",
                    footer: "border-t border-zinc-800/80 py-4 px-6",
                    closeButton: "hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors top-4 right-4",
                }}
            >
                <ModalContent>
                    {(onClose) => (
                        <>
                            <ModalHeader className="flex flex-col gap-1">
                                <div className="flex items-center gap-3">
                                    <div className="p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                                        <ExclamationTriangleIcon className="w-6 h-6" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-white tracking-tight">
                                            Eliminar Habitación
                                        </h3>
                                        <p className="text-xs text-zinc-400 font-normal mt-0.5">
                                            Esta acción es irreversible y removerá el registro.
                                        </p>
                                    </div>
                                </div>
                            </ModalHeader>

                            <ModalBody className="text-center space-y-2">
                                <p className="text-sm text-zinc-300">
                                    ¿Estás seguro de que deseas eliminar esta habitación? Los datos guardados y configuraciones asociadas no podrán ser recuperados.
                                </p>
                            </ModalBody>

                            <ModalFooter className="flex items-center justify-end gap-3">
                                <Button
                                    onClick={() => {
                                        onClose();
                                        setIdToDelete(undefined);
                                    }}
                                    className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer"
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    onPress={handleDelete}
                                    className="bg-linear-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white text-xs font-bold px-5 py-2 rounded-xl shadow-lg shadow-rose-500/20 transition-all cursor-pointer"
                                >
                                    Confirmar Eliminación
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>

            {/* Tabla Principal */}
            <div className="w-full bg-zinc-950/70 border border-zinc-800/80 rounded-3xl backdrop-blur-xl shadow-2xl p-4 sm:p-6 space-y-4">
                <Table
                    isHeaderSticky
                    aria-label="Tabla de gestión de habitaciones"
                    bottomContent={bottomContent}
                    bottomContentPlacement="outside"
                    classNames={{
                        wrapper: "max-h-[650px] w-full overflow-x-auto bg-transparent shadow-none p-0",
                        th: "bg-zinc-900/90 text-zinc-400 text-xs font-semibold uppercase tracking-wider py-3.5 border-b border-zinc-800",
                        td: "py-3 border-b border-zinc-800/40 text-white text-xs",
                        tr: "hover:bg-zinc-900/60 transition-colors duration-150 rounded-2xl",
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
                    <TableBody
                        emptyContent={
                            <div className="py-12 text-center space-y-3">
                                <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-500">
                                    <BuildingOfficeIcon className="w-6 h-6 text-zinc-400" />
                                </div>
                                <p className="text-sm font-semibold text-zinc-300">
                                    {filterValue ? 'No se encontraron habitaciones para tu búsqueda.' : 'No hay habitaciones registradas.'}
                                </p>
                            </div>
                        }
                        items={sortedItems}
                    >
                        {(item) => (
                            <TableRow key={item.id}>
                                {(columnKey) => <TableCell className="text-white">{renderCell(item, columnKey) as React.ReactNode}</TableCell>}
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </>
    );
};

export default Tabla;
'use client';

import type { ChangeEvent, Key } from "react";
import type { Selection, SortDescriptor } from "@heroui/react";

import React, { useCallback, useMemo, useState } from "react";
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
    User,
    Pagination,
} from "@heroui/react";
import { Usuario } from "@/interfaces";
import { useRouter } from "next/navigation";
import ModalDesactivarUsuario from "./ModalDesactivarUsuario";
import ModalActivarUsuario from "./ModalActivarUsuario";
import {
    UserGroupIcon,
    CheckCircleIcon,
    XCircleIcon,
    PlusIcon,
    MagnifyingGlassIcon,
    EllipsisVerticalIcon,
    PencilSquareIcon,
    UserMinusIcon,
    UserPlusIcon,
    EnvelopeIcon,
    AtSymbolIcon,
    SparklesIcon,
    ShieldCheckIcon
} from "@heroicons/react/24/outline";
import { motion } from "framer-motion";

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

export const columns = [
    { name: "USUARIO", uid: "imagen", sortable: true },
    { name: "NOMBRE COMPLETO", uid: "nombre", sortable: true },
    { name: "USERNAME", uid: "usuario", sortable: true },
    { name: "CORREO ELECTRÓNICO", uid: "email", sortable: true },
    { name: "ESTADO", uid: "estado", sortable: true },
    { name: "ACCIONES", uid: "actions" },
];

const INITIAL_VISIBLE_COLUMNS = ["imagen", "nombre", "usuario", "email", "estado", "actions"];

const TablaUsuarios = ({ users }: { users: Usuario[] }) => {
    const [open, setOpen] = useState(false);
    const [openActivar, setOpenActivar] = useState(false);
    const [currentUserId, setcurrentUserId] = useState('');
    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns] = useState<Selection>(new Set(INITIAL_VISIBLE_COLUMNS));
    const [statusFilter] = useState<Selection>("all");
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "nombre",
        direction: "ascending",
    });
    const router = useRouter();
    const [page, setPage] = useState(1);

    const hasSearchFilter = Boolean(filterValue);

    // Calculate metrics
    const totalUsersCount = users.length;
    const activeUsersCount = useMemo(() => users.filter(u => u.is_active).length, [users]);
    const inactiveUsersCount = useMemo(() => users.filter(u => !u.is_active).length, [users]);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filteredUsers = [...users];

        if (hasSearchFilter) {
            filteredUsers = filteredUsers.filter((user) =>
                (user.name || "").toLowerCase().includes(filterValue.toLowerCase()) ||
                (user.lastname || "").toLowerCase().includes(filterValue.toLowerCase()) ||
                (user.username || "").toLowerCase().includes(filterValue.toLowerCase()) ||
                (user.email || "").toLowerCase().includes(filterValue.toLowerCase())
            );
        }
        if (statusFilter !== "all") {
            filteredUsers = filteredUsers.filter((user) =>
                Array.from(statusFilter).includes(user.is_active ? 'active' : 'inactive')
            );
        }

        return filteredUsers;
    }, [users, filterValue, statusFilter, hasSearchFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: Usuario, b: Usuario) => {
            const first = (a[sortDescriptor.column as keyof Usuario] || "") as string;
            const second = (b[sortDescriptor.column as keyof Usuario] || "") as string;
            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const renderCell = useCallback((user: Usuario, columnKey: Key) => {
        switch (columnKey) {
            case "imagen":
                return (
                    <div className="flex items-center gap-3">
                        <User
                            avatarProps={{
                                radius: "lg",
                                src: user.image || '',
                                className: "w-9 h-9 border border-zinc-700 bg-zinc-800 shrink-0"
                            }}
                            name=""
                            description=""
                        />
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-zinc-100">
                                {user.name} {user.lastname}
                            </span>
                            <span className="text-[11px] text-zinc-500 font-mono">
                                @{user.username}
                            </span>
                        </div>
                    </div>
                );

            case "nombre":
                return (
                    <div className="flex flex-col">
                        <span className="text-xs font-semibold text-zinc-200">
                            {user.name} {user.lastname}
                        </span>
                        <span className="text-[11px] text-zinc-500">
                            ID: {user.id ? `${user.id.slice(0, 8)}...` : 'N/A'}
                        </span>
                    </div>
                );

            case "usuario":
                return (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-950/80 border border-zinc-800 text-zinc-300 text-xs font-mono">
                        <AtSymbolIcon className="w-3.5 h-3.5 text-lime-400" />
                        <span>{user.username}</span>
                    </div>
                );

            case "email":
                return (
                    <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                        <EnvelopeIcon className="w-3.5 h-3.5 text-zinc-500" />
                        <span>{user.email}</span>
                    </div>
                );

            case "estado":
                return (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold"
                        style={{
                            backgroundColor: user.is_active ? 'rgba(132, 204, 22, 0.1)' : 'rgba(244, 63, 94, 0.1)',
                            border: `1px solid ${user.is_active ? 'rgba(132, 204, 22, 0.25)' : 'rgba(244, 63, 94, 0.25)'}`,
                            color: user.is_active ? '#a3e635' : '#fb7185'
                        }}
                    >
                        <span className="relative flex h-2 w-2">
                            {user.is_active && (
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75" />
                            )}
                            <span className={`relative inline-flex rounded-full h-2 w-2 ${user.is_active ? 'bg-lime-400' : 'bg-rose-500'}`} />
                        </span>
                        <span>{user.is_active ? 'Activo' : 'Inactivo'}</span>
                    </div>
                );

            case "actions":
                return (
                    <Dropdown
                        classNames={{
                            content: "bg-zinc-900 border border-zinc-800 text-zinc-100 min-w-[140px]"
                        }}
                    >
                        <DropdownTrigger>
                            <Button
                                isIconOnly
                                size="sm"
                                variant="light"
                                className="text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg cursor-pointer"
                            >
                                <EllipsisVerticalIcon className="w-5 h-5" />
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu aria-label="Acciones de usuario">
                            <DropdownItem
                                key="editar"
                                startContent={<PencilSquareIcon className="w-4 h-4 text-lime-400" />}
                                className="text-zinc-200 data-[hover=true]:bg-zinc-800 cursor-pointer"
                                onPress={() => {
                                    router.push(`/dashboard/administracion/usuarios/${user.id}`);
                                }}
                            >
                                Editar Datos
                            </DropdownItem>
                            {user.is_active ? (
                                <DropdownItem
                                    key="desactivar"
                                    startContent={<UserMinusIcon className="w-4 h-4 text-rose-400" />}
                                    className="text-rose-400 data-[hover=true]:bg-rose-500/10 cursor-pointer"
                                    onPress={() => {
                                        setcurrentUserId(user.id);
                                        setOpen(true);
                                    }}
                                >
                                    Desactivar Cuenta
                                </DropdownItem>
                            ) : (
                                <DropdownItem
                                    key="activar"
                                    startContent={<UserPlusIcon className="w-4 h-4 text-lime-400" />}
                                    className="text-lime-400 data-[hover=true]:bg-lime-500/10 cursor-pointer"
                                    onPress={() => {
                                        setcurrentUserId(user.id);
                                        setOpenActivar(true);
                                    }}
                                >
                                    Activar Cuenta
                                </DropdownItem>
                            )}
                        </DropdownMenu>
                    </Dropdown>
                );
            default:
                return user[columnKey as keyof Usuario] as React.ReactNode;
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

    const topContent = useMemo(() => {
        return (
            <div className="flex flex-col gap-6">
                {/* Metrics Bento Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-lg flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Total Usuarios</p>
                            <p className="text-2xl font-extrabold text-zinc-100 mt-1">{totalUsersCount}</p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-zinc-800/80 border border-zinc-700/50 text-zinc-300">
                            <UserGroupIcon className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-lg flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-lime-400 uppercase tracking-wider">Usuarios Activos</p>
                            <p className="text-2xl font-extrabold text-white mt-1">{activeUsersCount}</p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-lime-500/10 border border-lime-500/20 text-lime-400">
                            <CheckCircleIcon className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-lg flex items-center justify-between">
                        <div>
                            <p className="text-xs font-semibold text-rose-400 uppercase tracking-wider">Usuarios Inactivos</p>
                            <p className="text-2xl font-extrabold text-white mt-1">{inactiveUsersCount}</p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
                            <XCircleIcon className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                {/* Filter and Action Controls */}
                <div className="flex flex-col sm:flex-row justify-between gap-4 items-stretch sm:items-center bg-zinc-900/60 p-4 rounded-2xl border border-zinc-800/80 backdrop-blur-xl">
                    <Input
                        isClearable
                        className="w-full sm:max-w-md"
                        placeholder="Buscar por nombre, usuario o email..."
                        startContent={<MagnifyingGlassIcon className="w-4 h-4 text-zinc-500" />}
                        value={filterValue}
                        onClear={() => onClear()}
                        onValueChange={onSearchChange}
                        classNames={{
                            inputWrapper: "bg-zinc-950/80 border-zinc-800 group-data-[focus=true]:border-lime-500 rounded-xl h-11",
                            input: "text-zinc-100 placeholder:text-zinc-500 text-sm",
                            clearButton: "text-red-400 hover:text-red-500"
                        }}
                    />

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => router.push('/dashboard/administracion/usuarios/new')}
                            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-linear-to-r from-lime-500 to-lime-400 text-zinc-950 font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-lime-500/20 hover:from-lime-400 hover:to-lime-300 transition-all cursor-pointer flex items-center justify-center gap-2"
                        >
                            <PlusIcon className="w-4 h-4 stroke-3" />
                            <span>Agregar Usuario</span>
                        </button>
                    </div>
                </div>

                {/* Table Info Bar */}
                <div className="flex justify-between items-center text-xs text-zinc-400 px-1">
                    <span>Mostrando <strong className="text-zinc-200">{filteredItems.length}</strong> usuarios registrados</span>
                    <div className="flex items-center gap-2">
                        <span>Filas por página:</span>
                        <select
                            value={rowsPerPage}
                            className="bg-zinc-950 border border-zinc-800 text-zinc-200 rounded-lg px-2 py-1 text-xs outline-none focus:border-lime-500 cursor-pointer"
                            onChange={onRowsPerPageChange}
                        >
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="15">15</option>
                            <option value="20">20</option>
                        </select>
                    </div>
                </div>
            </div>
        );
    }, [
        filterValue,
        onSearchChange,
        onRowsPerPageChange,
        onClear,
        router,
        totalUsersCount,
        activeUsersCount,
        inactiveUsersCount,
        filteredItems.length,
        rowsPerPage
    ]);

    const bottomContent = React.useMemo(() => {
        return (
            <div className="py-4 px-2 flex flex-col sm:flex-row justify-between items-center gap-4 bg-zinc-900/60 rounded-2xl border border-zinc-800/80 p-4 mt-4">
                <span className="text-xs text-zinc-400">
                    Página <strong className="text-zinc-200">{page}</strong> de <strong className="text-zinc-200">{pages}</strong>
                </span>

                <Pagination
                    isCompact
                    showControls
                    color="success"
                    page={page}
                    total={pages}
                    onChange={setPage}
                    classNames={{
                        wrapper: "gap-1",
                        item: "bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white rounded-xl text-xs",
                        cursor: "bg-lime-400 text-zinc-950 font-bold rounded-xl",
                        prev: "bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl",
                        next: "bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white rounded-xl",
                    }}
                />

                <div className="flex items-center gap-2">
                    <Button
                        isDisabled={page === 1}
                        size="sm"
                        variant="flat"
                        onPress={onPreviousPage}
                        className="bg-zinc-950 border border-zinc-800 text-zinc-300 hover:bg-zinc-800 text-xs rounded-xl cursor-pointer disabled:opacity-40"
                    >
                        Anterior
                    </Button>
                    <Button
                        isDisabled={page === pages}
                        size="sm"
                        variant="flat"
                        onPress={onNextPage}
                        className="bg-zinc-950 border border-zinc-800 text-zinc-300 hover:bg-zinc-800 text-xs rounded-xl cursor-pointer disabled:opacity-40"
                    >
                        Siguiente
                    </Button>
                </div>
            </div>
        );
    }, [page, pages, onPreviousPage, onNextPage]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-4"
        >
            <ModalActivarUsuario open={openActivar} setOpen={setOpenActivar} id={currentUserId} setcurrentUserId={setcurrentUserId} />
            <ModalDesactivarUsuario open={open} setOpen={setOpen} id={currentUserId} setcurrentUserId={setcurrentUserId} />

            <Table
                isHeaderSticky
                aria-label="Tabla de gestión de usuarios"
                bottomContent={bottomContent}
                bottomContentPlacement="outside"
                classNames={{
                    wrapper: "max-h-[500px] bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl rounded-2xl shadow-2xl p-4 overflow-x-auto custom-scrollbar",
                    th: "bg-zinc-950/80 text-zinc-400 font-bold uppercase tracking-wider text-[11px] border-b border-zinc-800 py-3.5",
                    td: "border-b border-zinc-800/40 py-3 text-xs text-zinc-200",
                    tr: "hover:bg-zinc-800/40 transition-colors group",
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
                <TableBody emptyContent={"No se encontraron usuarios registrados"} items={sortedItems}>
                    {(item) => (
                        <TableRow key={item.id}>
                            {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </motion.div>
    );
};

export default TablaUsuarios;
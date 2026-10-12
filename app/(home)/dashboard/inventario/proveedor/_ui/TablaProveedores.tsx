'use client';

import React, { useRef, useState, useMemo, useCallback } from "react";
import type { SVGProps } from "react";
import type { Selection, SortDescriptor } from "@heroui/react";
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
    Tooltip,
} from "@heroui/react";
// import { useGSAP } from "@gsap/react";
// import gsap from "gsap";
import { Icon } from "@iconify/react";
import { Proveedores, TipoDocumento } from "@/interfaces";
import ModalNewProveedorForm from "./ModalNewProveedorForm";
import ModalDeleteProveedor from "./ModalDeleteProveedor";
import { proveedorStore } from "@/store/proveedorStore";
import { useRouter } from "next/navigation";

export type IconSvgProps = SVGProps<SVGSVGElement> & {
    size?: number;
};

export function capitalize(s: string) {
    return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "";
}

export const columns = [
    { name: "PROVEEDOR", uid: "nombre", sortable: true },
    { name: "ESTADO", uid: "estado", sortable: true },
    { name: "DOCUMENTO", uid: "numeroDocumento" },
    { name: "TELÉFONO", uid: "telefono" },
    { name: "DIRECCIÓN", uid: "direccion" },
    { name: "ACCIONES", uid: "acciones" },
];

export const statusOptions = [
    { name: "Todos", uid: "all" },
    { name: "Activos", uid: "active" },
    { name: "Inactivos", uid: "inactive" },
];

const INITIAL_VISIBLE_COLUMNS = [
    "nombre",
    "estado",
    "numeroDocumento",
    "telefono",
    "direccion",
    "acciones",
];

const TableProveedores = ({
    proveedores,
    tipoDocumentos,
}: {
    proveedores: Proveedores[];
    tipoDocumentos: TipoDocumento[];
}) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const { handleProveedorId, handleOpen } = proveedorStore();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns] = useState<Selection>(new Set(INITIAL_VISIBLE_COLUMNS));
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [rowsPerPage, setRowsPerPage] = useState(6);
    const [viewMode, setViewMode] = useState<"table" | "grid">("table");
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "nombre",
        direction: "ascending",
    });

    const [page, setPage] = useState(1);

    // GSAP Entrance Animations
    // useGSAP(() => {
    //     if (!containerRef.current) return;
    //     const ctx = gsap.context(() => {
    //         gsap.fromTo(
    //             ".gsap-hero",
    //             { opacity: 0, y: -20 },
    //             { opacity: 1, y: 0, duration: 0.7, ease: "power3.out" }
    //         );
    //         gsap.fromTo(
    //             ".gsap-bento-card",
    //             { opacity: 0, y: 25, scale: 0.96 },
    //             {
    //                 opacity: 1,
    //                 y: 0,
    //                 scale: 1,
    //                 duration: 0.5,
    //                 stagger: 0.1,
    //                 ease: "back.out(1.2)",
    //                 delay: 0.15,
    //             }
    //         );
    //         gsap.fromTo(
    //             ".gsap-toolbar",
    //             { opacity: 0, y: 15 },
    //             { opacity: 1, y: 0, duration: 0.5, ease: "power2.out", delay: 0.3 }
    //         );
    //         gsap.fromTo(
    //             ".gsap-content",
    //             { opacity: 0, y: 20 },
    //             { opacity: 1, y: 0, duration: 0.6, ease: "power2.out", delay: 0.4 }
    //         );
    //     }, containerRef);
    //     return () => ctx.revert();
    // }, []);

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const filteredItems = useMemo(() => {
        let filtered = [...proveedores];

        if (hasSearchFilter) {
            const query = filterValue.toLowerCase();
            filtered = filtered.filter(
                (p) =>
                    p.nombre.toLowerCase().includes(query) ||
                    (p.numeroDocumento && p.numeroDocumento.toLowerCase().includes(query)) ||
                    (p.telefono && p.telefono.toLowerCase().includes(query)) ||
                    (p.direccion && p.direccion.toLowerCase().includes(query))
            );
        }

        if (statusFilter === "active") {
            filtered = filtered.filter((p) => p.activo);
        } else if (statusFilter === "inactive") {
            filtered = filtered.filter((p) => !p.activo);
        }

        return filtered;
    }, [proveedores, filterValue, statusFilter, hasSearchFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: Proveedores, b: Proveedores) => {
            const first = (a[sortDescriptor.column as keyof Proveedores] as string) || "";
            const second = (b[sortDescriptor.column as keyof Proveedores] as string) || "";
            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    // Metrics calculations
    const totalProveedores = proveedores.length;
    const activosCount = useMemo(() => proveedores.filter((p) => p.activo).length, [proveedores]);
    const inactivosCount = totalProveedores - activosCount;
    const conTelefonoCount = useMemo(() => proveedores.filter((p) => p.telefono).length, [proveedores]);
    const porcentajeActivos = totalProveedores > 0 ? Math.round((activosCount / totalProveedores) * 100) : 0;

    const handleCreateNew = () => {
        onOpen();
    };

    const renderCell = useCallback(
        (prov: Proveedores, columnKey: React.Key) => {
            switch (columnKey) {
                case "nombre":
                    return (
                        <div className="flex items-center gap-3 py-1">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-lime-500/20 to-teal-600/10 border border-lime-500/30 text-lime-400 font-bold">
                                {prov.nombre.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex flex-col">
                                <span className="font-bold text-white text-sm leading-tight">
                                    {prov.nombre}
                                </span>
                                <span className="font-mono text-xs text-zinc-400">ID: #{prov.id}</span>
                            </div>
                        </div>
                    );
                case "estado":
                    return prov.activo ? (
                        <Chip
                            classNames={{
                                base: "bg-lime-500/15 border border-lime-500/30 py-1 px-2.5",
                                content: "text-lime-300 font-medium text-xs flex items-center gap-1.5",
                            }}
                            variant="flat"
                        >
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500"></span>
                            </span>
                            Activo
                        </Chip>
                    ) : (
                        <Chip
                            classNames={{
                                base: "bg-rose-500/15 border border-rose-500/30 py-1 px-2.5",
                                content: "text-rose-300 font-medium text-xs flex items-center gap-1.5",
                            }}
                            variant="flat"
                        >
                            <span className="h-2 w-2 rounded-full bg-rose-500 inline-block"></span>
                            Inactivo
                        </Chip>
                    );
                case "numeroDocumento":
                    return (
                        <div className="flex items-center gap-1.5 font-mono text-xs text-zinc-300">
                            <Icon icon="solar:document-text-bold-duotone" className="text-zinc-500" width={16} />
                            <span>{prov.numeroDocumento || "Sin registrar"}</span>
                        </div>
                    );
                case "telefono":
                    return prov.telefono ? (
                        <a
                            href={`tel:${prov.telefono}`}
                            className="flex items-center gap-1.5 text-xs text-teal-400 hover:underline font-mono"
                        >
                            <Icon icon="solar:phone-calling-bold-duotone" width={15} />
                            <span>{prov.telefono}</span>
                        </a>
                    ) : (
                        <span className="text-xs text-zinc-500 font-mono">Sin teléfono</span>
                    );
                case "direccion":
                    return (
                        <div className="flex items-center gap-1.5 text-xs text-zinc-300 max-w-xs truncate">
                            <Icon icon="solar:map-point-bold-duotone" className="text-zinc-500 shrink-0" width={15} />
                            <span className="truncate">{prov.direccion || "Sin dirección registrada"}</span>
                        </div>
                    );
                case "acciones":
                    return (
                        <div className="flex items-center justify-end gap-1">
                            <Dropdown
                                classNames={{
                                    content: "bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 shadow-2xl min-w-[150px] rounded-xl",
                                }}
                            >
                                <DropdownTrigger>
                                    <Button
                                        isIconOnly
                                        size="sm"
                                        variant="flat"
                                        className="bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 rounded-lg border border-zinc-700/60"
                                    >
                                        <Icon icon="solar:menu-dots-bold" width={18} />
                                    </Button>
                                </DropdownTrigger>
                                <DropdownMenu
                                    aria-label="Acciones de proveedor"
                                    classNames={{ base: "p-1.5" }}
                                    itemClasses={{
                                        base: "text-zinc-300 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 rounded-lg gap-2 px-3 py-2 text-xs font-medium",
                                    }}
                                >
                                    <DropdownItem
                                        key="edit"
                                        startContent={<Icon icon="solar:pen-bold-duotone" width={18} className="text-lime-400" />}
                                        onPress={() => {
                                            router.push(`/dashboard/inventario/proveedor?id=${prov.id}`);
                                            onOpenChange();
                                        }}
                                    >
                                        Editar
                                    </DropdownItem>
                                    <DropdownItem
                                        key="delete"
                                        startContent={<Icon icon="solar:trash-bin-trash-bold-duotone" width={18} className="text-rose-400" />}
                                        onPress={() => {
                                            handleProveedorId(prov.id);
                                            handleOpen(true);
                                        }}
                                    >
                                        Eliminar
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        </div>
                    );
                default:
                    return null;
            }
        },
        [router, handleProveedorId, handleOpen, onOpenChange]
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

    const onRowsPerPageChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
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
        <div ref={containerRef} className="w-full space-y-6">
            <ModalDeleteProveedor />
            <ModalNewProveedorForm
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                tipoDocumentos={tipoDocumentos}
            />

            {/* HERO HEADER SECTION - Compact & Refined Header */}
            <header className="gsap-hero relative overflow-hidden rounded-2xl bg-linear-to-b from-zinc-900 via-zinc-900/90 to-zinc-950 p-5 sm:p-6 border border-zinc-800/80 shadow-xl">
                {/* Ambient Radial Glow */}
                <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-lime-500/10 blur-3xl"></div>
                <div className="pointer-events-none absolute -left-20 -bottom-20 h-56 w-56 rounded-full bg-teal-500/10 blur-3xl"></div>

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="max-w-3xl space-y-2.5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-lime-500/10 px-2.5 py-0.5 border border-lime-500/20 text-xs font-semibold text-lime-400">
                            <Icon icon="solar:users-group-two-rounded-bold-duotone" width={15} />
                            Gestión de Proveedores &amp; Abastecimiento
                        </div>

                        <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
                            Red de Proveedores <span className="bg-linear-to-r from-lime-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">&amp; Gestión de Insumos</span>
                        </h1>

                        <p className="text-zinc-400 text-xs sm:text-sm max-w-xl font-normal leading-relaxed">
                            Administración centralizada de aliados comerciales, documentación fiscal, contactos y canales de compra.
                        </p>
                    </div>

                    <div className="shrink-0 pt-1 md:pt-0">
                        <Button
                            size="md"
                            className="bg-linear-to-r from-lime-500 to-teal-600 text-zinc-950 font-bold shadow-md shadow-lime-950/40 hover:brightness-110 transition-all rounded-xl text-xs"
                            startContent={<Icon icon="solar:add-circle-bold-duotone" width={18} className="text-zinc-950" />}
                            onPress={handleCreateNew}
                        >
                            Agregar Proveedor
                        </Button>
                    </div>
                </div>
            </header>

            {/* GAPLESS BENTO METRICS GRID (grid-flow-dense) */}
            <section className="gsap-bento-grid grid grid-cols-12 grid-flow-dense gap-4 sm:gap-6">
                {/* Bento Card 1: Total Registrados */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-lime-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Total Registrados</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:users-group-two-rounded-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{totalProveedores}</div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:check-read-bold-duotone" className="text-lime-400" width={16} />
                            <span>Empresas en catálogo</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 2: Proveedores Activos */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-lime-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-lime-400">Proveedores Activos</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/20 text-lime-300 border border-lime-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:verified-check-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="flex items-baseline gap-3">
                            <span className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{activosCount}</span>
                            <span className="text-xs font-bold text-lime-400 bg-lime-500/15 px-2 py-0.5 rounded-full border border-lime-500/20">
                                {porcentajeActivos}% Operativo
                            </span>
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500"></span>
                            </span>
                            <span>Habilitados para pedidos</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 3: Proveedores Inactivos */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-rose-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-rose-400">Inactivos</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:user-block-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{inactivosCount}</div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <span>Pausados temporalmente</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 4: Contactos Verificados */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-teal-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-teal-400">Contactos Directos</span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:phone-calling-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{conTelefonoCount}</div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:check-circle-bold-duotone" className="text-teal-400" width={16} />
                            <span>Con teléfono registrado</span>
                        </p>
                    </div>
                </div>
            </section>

            {/* FILTER TOOLBAR & VIEW CONTROLS */}
            <div className="gsap-toolbar bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-4 sm:p-5 rounded-2xl shadow-xl space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    {/* Search Input */}
                    <div className="flex-1 w-full lg:max-w-md">
                        <Input
                            isClearable
                            className="w-full"
                            classNames={{
                                inputWrapper: "bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/60 focus-within:border-lime-500 text-white rounded-xl h-11",
                                input: "text-white text-sm placeholder:text-zinc-500",
                                clearButton: "text-zinc-400 hover:text-rose-400",
                            }}
                            placeholder="Buscar por nombre, RUC/Documento, teléfono..."
                            startContent={
                                <Icon icon="solar:magnifer-linear" className="text-zinc-400 text-lg" />
                            }
                            value={filterValue}
                            onClear={() => onClear()}
                            onValueChange={onSearchChange}
                        />
                    </div>

                    {/* Status Filter Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 bg-zinc-950/60 p-1.5 rounded-xl border border-zinc-800">
                        {statusOptions.map((opt) => (
                            <button
                                key={opt.uid}
                                onClick={() => {
                                    setStatusFilter(opt.uid);
                                    setPage(1);
                                }}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${statusFilter === opt.uid
                                    ? "bg-lime-500 text-zinc-950 shadow-md shadow-lime-950/30"
                                    : "text-zinc-400 hover:text-white"
                                    }`}
                            >
                                {opt.name}
                            </button>
                        ))}
                    </div>

                    {/* View Mode Toggle & Rows Per Page */}
                    <div className="flex items-center gap-3 self-end lg:self-auto">
                        <div className="flex items-center bg-zinc-950/60 p-1 rounded-xl border border-zinc-800">
                            <Tooltip content="Vista de Tabla">
                                <button
                                    onClick={() => setViewMode("table")}
                                    className={`p-2 rounded-lg transition-all ${viewMode === "table"
                                        ? "bg-zinc-800 text-lime-400 shadow-inner"
                                        : "text-zinc-400 hover:text-white"
                                        }`}
                                >
                                    <Icon icon="solar:list-bold-duotone" width={18} />
                                </button>
                            </Tooltip>
                            <Tooltip content="Vista de Tarjetas">
                                <button
                                    onClick={() => setViewMode("grid")}
                                    className={`p-2 rounded-lg transition-all ${viewMode === "grid"
                                        ? "bg-zinc-800 text-lime-400 shadow-inner"
                                        : "text-zinc-400 hover:text-white"
                                        }`}
                                >
                                    <Icon icon="solar:widget-5-bold-duotone" width={18} />
                                </button>
                            </Tooltip>
                        </div>
                    </div>
                </div>
            </div>

            {/* DYNAMIC CONTENT AREA: TABLE OR GRID CARDS */}
            <div className="gsap-content space-y-4">
                {viewMode === "table" ? (
                    <div className="bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-4 sm:p-6 rounded-2xl shadow-xl overflow-hidden">
                        <Table
                            aria-label="Tabla de proveedores"
                            classNames={{
                                wrapper: "bg-transparent shadow-none p-0 overflow-x-auto",
                                table: "min-w-full",
                                th: "bg-zinc-800/60 text-zinc-400 font-bold text-xs uppercase tracking-wider py-3.5 px-4 border-b border-zinc-700/50",
                                td: "py-3.5 px-4 border-b border-zinc-800/60",
                                tr: "hover:bg-zinc-800/30 transition-colors duration-150",
                            }}
                            selectedKeys={selectedKeys}
                            selectionMode="multiple"
                            sortDescriptor={sortDescriptor}
                            onSelectionChange={setSelectedKeys}
                            onSortChange={setSortDescriptor}
                        >
                            <TableHeader columns={headerColumns}>
                                {(column) => (
                                    <TableColumn
                                        key={column.uid}
                                        align={column.uid === "acciones" ? "end" : "start"}
                                        allowsSorting={column.sortable}
                                    >
                                        {column.name}
                                    </TableColumn>
                                )}
                            </TableHeader>
                            <TableBody
                                emptyContent={
                                    <div className="flex flex-col items-center justify-center py-16 gap-3">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800 text-zinc-500 border border-zinc-700">
                                            <Icon icon="solar:user-block-bold-duotone" width={28} />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-semibold text-zinc-300">No se encontraron proveedores</p>
                                            <p className="text-xs text-zinc-500 mt-1">Agrega un nuevo proveedor o ajusta el término de búsqueda</p>
                                        </div>
                                    </div>
                                }
                                items={sortedItems}
                            >
                                {(item) => (
                                    <TableRow key={item.id}>
                                        {(columnKey) => (
                                            <TableCell>{renderCell(item, columnKey) as React.ReactNode}</TableCell>
                                        )}
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                ) : (
                    /* GRID CARDS VIEW */
                    <div>
                        {sortedItems.length === 0 ? (
                            <div className="bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-12 rounded-2xl text-center space-y-3">
                                <div className="flex h-14 w-14 mx-auto items-center justify-center rounded-2xl bg-zinc-800 text-zinc-500 border border-zinc-700">
                                    <Icon icon="solar:user-block-bold-duotone" width={28} />
                                </div>
                                <h3 className="text-base font-bold text-white">Sin proveedores que mostrar</h3>
                                <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                                    No hay empresas proveedoras registradas que coincidan con la búsqueda.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-12 gap-4 sm:gap-6">
                                {sortedItems.map((prov) => (
                                    <div
                                        key={prov.id}
                                        className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-5 rounded-2xl shadow-xl flex flex-col justify-between hover:border-lime-500/40 hover:scale-[1.01] transition-all duration-300 group"
                                    >
                                        {/* Top Card Header */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-lime-500/20 to-teal-600/10 border border-lime-500/30 text-lime-400 font-bold text-lg">
                                                    {prov.nombre.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex flex-col min-w-0">
                                                    <h3 className="font-bold text-white text-base group-hover:text-lime-300 transition-colors truncate">
                                                        {prov.nombre}
                                                    </h3>
                                                    <span className="font-mono text-xs text-zinc-400 truncate">
                                                        ID: #{prov.id}
                                                    </span>
                                                </div>
                                            </div>

                                            <Dropdown
                                                classNames={{
                                                    content: "bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 shadow-2xl min-w-[150px] rounded-xl",
                                                }}
                                            >
                                                <DropdownTrigger>
                                                    <Button
                                                        isIconOnly
                                                        size="sm"
                                                        variant="flat"
                                                        className="bg-zinc-800/80 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg border border-zinc-700/60"
                                                    >
                                                        <Icon icon="solar:menu-dots-bold" width={18} />
                                                    </Button>
                                                </DropdownTrigger>
                                                <DropdownMenu
                                                    aria-label="Acciones de tarjeta"
                                                    classNames={{ base: "p-1.5" }}
                                                    itemClasses={{
                                                        base: "text-zinc-300 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 rounded-lg gap-2 px-3 py-2 text-xs font-medium",
                                                    }}
                                                >
                                                    <DropdownItem
                                                        key="edit"
                                                        startContent={<Icon icon="solar:pen-bold-duotone" width={18} className="text-lime-400" />}
                                                        onPress={() => {
                                                            router.push(`/dashboard/inventario/proveedor?id=${prov.id}`);
                                                            onOpenChange();
                                                        }}
                                                    >
                                                        Editar
                                                    </DropdownItem>
                                                    <DropdownItem
                                                        key="delete"
                                                        startContent={<Icon icon="solar:trash-bin-trash-bold-duotone" width={18} className="text-rose-400" />}
                                                        onPress={() => {
                                                            handleProveedorId(prov.id);
                                                            handleOpen(true);
                                                        }}
                                                    >
                                                        Eliminar
                                                    </DropdownItem>
                                                </DropdownMenu>
                                            </Dropdown>
                                        </div>

                                        {/* Status Badge */}
                                        <div className="my-4">
                                            {prov.activo ? (
                                                <span className="inline-flex items-center gap-1.5 bg-lime-500/15 border border-lime-500/30 px-2.5 py-1 rounded-full text-lime-300 font-medium text-xs">
                                                    <span className="relative flex h-2 w-2">
                                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-lime-400 opacity-75"></span>
                                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-lime-500"></span>
                                                    </span>
                                                    Proveedor Activo
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center gap-1.5 bg-rose-500/15 border border-rose-500/30 px-2.5 py-1 rounded-full text-rose-300 font-medium text-xs">
                                                    <span className="h-2 w-2 rounded-full bg-rose-500 inline-block"></span>
                                                    Inactivo
                                                </span>
                                            )}
                                        </div>

                                        {/* Card Middle: Contact & Document Info */}
                                        <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80 space-y-2 text-xs">
                                            <div className="flex items-center justify-between">
                                                <span className="text-zinc-400">Documento:</span>
                                                <span className="font-mono text-zinc-200">{prov.numeroDocumento || "N/A"}</span>
                                            </div>
                                            <div className="flex items-center justify-between border-t border-zinc-800/60 pt-1">
                                                <span className="text-zinc-400">Teléfono:</span>
                                                {prov.telefono ? (
                                                    <a href={`tel:${prov.telefono}`} className="text-teal-400 hover:underline font-mono">
                                                        {prov.telefono}
                                                    </a>
                                                ) : (
                                                    <span className="text-zinc-500 font-mono">N/A</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Card Footer: Address */}
                                        <div className="pt-3 mt-3 border-t border-zinc-800/60 text-xs text-zinc-400 flex items-center gap-1.5 truncate">
                                            <Icon icon="solar:map-point-bold-duotone" className="text-zinc-500 shrink-0" width={15} />
                                            <span className="truncate">{prov.direccion || "Sin dirección registrada"}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* PAGINATION FOOTER */}
                <div className="bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl px-5 py-4 rounded-2xl shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3 text-xs text-zinc-400">
                        <span>
                            Mostrando <strong className="text-white">{items.length}</strong> de <strong className="text-white">{filteredItems.length}</strong> proveedores
                        </span>
                        <label className="hidden sm:flex items-center gap-1 text-zinc-400">
                            Filas:
                            <select
                                className="bg-zinc-800 border border-zinc-700 text-white rounded-lg px-2 py-1 text-xs outline-none focus:border-lime-500 cursor-pointer"
                                value={rowsPerPage}
                                onChange={onRowsPerPageChange}
                            >
                                <option value="6">6</option>
                                <option value="8">8</option>
                                <option value="12">12</option>
                                <option value="24">24</option>
                            </select>
                        </label>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            isDisabled={pages === 1 || page === 1}
                            size="sm"
                            variant="flat"
                            className="bg-zinc-800 text-zinc-300 hover:bg-zinc-700 rounded-lg text-xs font-semibold"
                            onPress={onPreviousPage}
                            startContent={<Icon icon="solar:alt-arrow-left-bold" width={14} />}
                        >
                            Anterior
                        </Button>

                        <Pagination
                            isCompact
                            showControls={false}
                            color="success"
                            page={page}
                            total={pages}
                            onChange={setPage}
                            classNames={{
                                wrapper: "gap-1",
                                item: "bg-zinc-800/80 text-zinc-300 hover:bg-zinc-700 rounded-lg text-xs font-semibold",
                                cursor: "bg-lime-500 text-zinc-950 font-bold rounded-lg shadow-md shadow-lime-950/40",
                            }}
                        />

                        <Button
                            isDisabled={pages === 1 || page === pages}
                            size="sm"
                            variant="flat"
                            className="bg-zinc-800 text-zinc-300 hover:bg-zinc-700 rounded-lg text-xs font-semibold"
                            onPress={onNextPage}
                            endContent={<Icon icon="solar:alt-arrow-right-bold" width={14} />}
                        >
                            Siguiente
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TableProveedores;
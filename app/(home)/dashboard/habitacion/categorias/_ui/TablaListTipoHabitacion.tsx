'use client';

import React, { useCallback, useMemo, useRef, useState } from "react";
import type { SVGProps } from "react";
import type { Selection, SortDescriptor } from "@heroui/react";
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
    Pagination,
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    useDisclosure,
    addToast,
    Tooltip,
} from "@heroui/react";
import { TipoHabitacion } from "@/interfaces";
import { useRouter } from "next/navigation";
import { useAction } from "next-safe-action/hooks";
import { deleteTipoHabitacionAction } from "@/server/actions/delete-tipo-habitacion-action";
import { Icon } from "@iconify/react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

gsap.registerPlugin(useGSAP);

export type IconSvgProps = SVGProps<SVGSVGElement> & {
    size?: number;
};

export const columns = [
    { name: "IMAGEN", uid: "imagen" },
    { name: "TIPO DE HABITACIÓN", uid: "nombre", sortable: true },
    { name: "CÓDIGO", uid: "id" },
    { name: "ACCIONES", uid: "actions" },
];

const INITIAL_VISIBLE_COLUMNS = ["imagen", "nombre", "id", "actions"];

const TablaListTipoHabitacion = ({ tipoHabitacion }: { tipoHabitacion: TipoHabitacion[] }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const hasAnimatedRef = useRef(false);
    const router = useRouter();
    const { isOpen, onOpen, onClose } = useDisclosure();
    const [idToDelete, setIdToDelete] = useState<string | undefined>(undefined);

    const [filterValue, setFilterValue] = useState("");
    const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set([]));
    const [visibleColumns] = useState<Selection>(new Set(INITIAL_VISIBLE_COLUMNS));
    const [rowsPerPage, setRowsPerPage] = useState(8);
    const [viewMode, setViewMode] = useState<"table" | "grid">("table");
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: "nombre",
        direction: "ascending",
    });

    const [page, setPage] = useState(1);

    // Single-Execution Guarded GSAP Entrance Timeline
    useGSAP(
        () => {
            if (hasAnimatedRef.current) return;
            hasAnimatedRef.current = true;

            const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

            tl.fromTo(
                ".gsap-hero",
                { opacity: 0, y: -15 },
                { opacity: 1, y: 0, duration: 0.5 }
            )
                .fromTo(
                    ".gsap-bento-card",
                    { opacity: 0, y: 20, scale: 0.97 },
                    {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        duration: 0.45,
                        stagger: 0.05,
                        ease: "back.out(1.2)",
                    },
                    "-=0.3"
                )
                .fromTo(
                    ".gsap-toolbar",
                    { opacity: 0, y: 15 },
                    { opacity: 1, y: 0, duration: 0.4 },
                    "-=0.25"
                )
                .fromTo(
                    ".gsap-content",
                    { opacity: 0, y: 15 },
                    { opacity: 1, y: 0, duration: 0.4 },
                    "-=0.2"
                );
        },
        { scope: containerRef }
    );

    const hasSearchFilter = Boolean(filterValue);

    const headerColumns = useMemo(() => {
        if (visibleColumns === "all") return columns;
        return columns.filter((column) => Array.from(visibleColumns).includes(column.uid));
    }, [visibleColumns]);

    const withImageCount = useMemo(() => {
        return tipoHabitacion.filter((t) => Boolean(t.imagen)).length;
    }, [tipoHabitacion]);

    const filteredItems = useMemo(() => {
        let filtered = [...tipoHabitacion];

        if (hasSearchFilter) {
            const query = filterValue.toLowerCase();
            filtered = filtered.filter(
                (item) =>
                    item.nombre.toLowerCase().includes(query) ||
                    item.id.toLowerCase().includes(query)
            );
        }

        return filtered;
    }, [tipoHabitacion, filterValue, hasSearchFilter]);

    const pages = Math.ceil(filteredItems.length / rowsPerPage) || 1;

    const items = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredItems.slice(start, end);
    }, [page, filteredItems, rowsPerPage]);

    const sortedItems = useMemo(() => {
        return [...items].sort((a: TipoHabitacion, b: TipoHabitacion) => {
            const first = a[sortDescriptor.column as keyof TipoHabitacion] as string;
            const second = b[sortDescriptor.column as keyof TipoHabitacion] as string;
            const cmp = (first || "").localeCompare(second || "");

            return sortDescriptor.direction === "descending" ? -cmp : cmp;
        });
    }, [sortDescriptor, items]);

    const { execute, status } = useAction(deleteTipoHabitacionAction, {
        onSuccess: ({ data }) => {
            if (data.ok) {
                addToast({
                    title: "Éxito",
                    description: data.msg,
                    timeout: 2000,
                    color: "success",
                });
                setIdToDelete(undefined);
                onClose();
            } else {
                addToast({
                    title: "Error",
                    description: data.msg,
                    timeout: 2000,
                    color: "danger",
                });
            }
        },
        onError: () => {
            addToast({
                title: "Error",
                description: "Error de conexión con el servidor",
                timeout: 2000,
                color: "danger",
            });
        },
    });

    const handleDelete = async () => {
        if (!idToDelete) return;
        execute({ id: idToDelete });
    };

    const renderCell = useCallback(
        (categoria: TipoHabitacion, columnKey: React.Key) => {
            switch (columnKey) {
                case "imagen":
                    return (
                        <div className="flex items-center py-1">
                            {categoria.imagen ? (
                                <div className="h-12 w-16 overflow-hidden rounded-xl border border-zinc-700/60 shadow-md">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                        src={categoria.imagen}
                                        alt={categoria.nombre}
                                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-110"
                                    />
                                </div>
                            ) : (
                                <div className="flex h-12 w-16 items-center justify-center rounded-xl bg-zinc-800 border border-zinc-700 text-zinc-500">
                                    <Icon icon="solar:bed-bold-duotone" width={22} />
                                </div>
                            )}
                        </div>
                    );
                case "nombre":
                    return (
                        <div className="flex flex-col py-1">
                            <span className="font-semibold text-white text-sm capitalize">
                                {categoria.nombre}
                            </span>
                            <span className="font-mono text-xs text-zinc-500">
                                Catálogo de Habitaciones
                            </span>
                        </div>
                    );
                case "id":
                    return (
                        <span className="font-mono text-xs text-zinc-400">
                            #{String(categoria.id).slice(-8)}
                        </span>
                    );
                case "actions":
                    return (
                        <div className="flex items-center justify-end gap-1">
                            <Dropdown
                                classNames={{
                                    content:
                                        "bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 shadow-2xl min-w-[170px] rounded-xl",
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
                                    aria-label="Acciones de categoría de habitación"
                                    classNames={{ base: "p-1.5" }}
                                    itemClasses={{
                                        base: "text-zinc-300 data-[hover=true]:text-white data-[hover=true]:bg-zinc-800 rounded-lg gap-2 px-3 py-2 text-xs font-medium",
                                    }}
                                >
                                    <DropdownItem
                                        key="edit"
                                        startContent={
                                            <Icon
                                                icon="solar:pen-bold-duotone"
                                                width={18}
                                                className="text-lime-400"
                                            />
                                        }
                                        onPress={() =>
                                            router.push(
                                                `/dashboard/habitacion/categorias/new?id=${categoria.id}`
                                            )
                                        }
                                    >
                                        Editar categoría
                                    </DropdownItem>
                                    <DropdownItem
                                        key="delete"
                                        className="text-red-400 hover:text-red-300"
                                        startContent={
                                            <Icon
                                                icon="solar:trash-bin-trash-bold-duotone"
                                                width={18}
                                                className="text-red-400"
                                            />
                                        }
                                        onPress={() => {
                                            setIdToDelete(categoria.id);
                                            onOpen();
                                        }}
                                    >
                                        Eliminar categoría
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        </div>
                    );
                default:
                    return null;
            }
        },
        [router, onOpen]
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
            {/* MODAL DE CONFIRMACIÓN DE ELIMINACIÓN */}
            <Modal
                backdrop="blur"
                isOpen={isOpen}
                onClose={() => {
                    onClose();
                    setIdToDelete(undefined);
                }}
                classNames={{
                    base: "bg-zinc-900/95 border border-zinc-800 text-white rounded-2xl shadow-2xl backdrop-blur-2xl max-w-md",
                    header: "border-b border-zinc-800/80 pb-3",
                    footer: "border-t border-zinc-800/80 pt-3",
                }}
            >
                <ModalContent>
                    {(onModalClose) => (
                        <>
                            <ModalHeader className="flex items-center gap-2 text-rose-400 font-bold text-base">
                                <Icon icon="solar:danger-triangle-bold-duotone" width={22} />
                                Eliminar Categoría de Habitación
                            </ModalHeader>
                            <ModalBody className="py-6 space-y-3 text-center">
                                <div className="flex h-16 w-16 mx-auto items-center justify-center rounded-2xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                                    <Icon icon="solar:trash-bin-trash-bold-duotone" width={32} />
                                </div>
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold text-white">
                                        ¿Estás seguro de eliminar esta categoría?
                                    </p>
                                    <p className="text-xs text-zinc-400">
                                        Esta acción no se puede deshacer. Las habitaciones asociadas podrían requerir reasignación.
                                    </p>
                                </div>
                            </ModalBody>
                            <ModalFooter className="flex items-center justify-end gap-2">
                                <Button
                                    size="sm"
                                    variant="flat"
                                    className="bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white rounded-xl text-xs font-semibold"
                                    onPress={() => {
                                        onModalClose();
                                        setIdToDelete(undefined);
                                    }}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    size="sm"
                                    isLoading={status === "executing"}
                                    className="bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-md shadow-rose-950/40"
                                    onPress={handleDelete}
                                >
                                    Eliminar
                                </Button>
                            </ModalFooter>
                        </>
                    )}
                </ModalContent>
            </Modal>

            {/* HERO HEADER SECTION */}
            <header className="gsap-hero relative overflow-hidden rounded-2xl bg-linear-to-b from-zinc-900 via-zinc-900/90 to-zinc-950 p-5 sm:p-6 border border-zinc-800/80 shadow-xl">
                {/* Ambient Radial Glow */}
                <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-lime-500/10 blur-3xl"></div>
                <div className="pointer-events-none absolute -left-20 -bottom-20 h-56 w-56 rounded-full bg-teal-500/10 blur-3xl"></div>

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="max-w-3xl space-y-2.5">
                        <div className="inline-flex items-center gap-2 rounded-full bg-lime-500/10 px-2.5 py-0.5 border border-lime-500/20 text-xs font-semibold text-lime-400">
                            <Icon icon="solar:bed-bold-duotone" width={15} />
                            Gestión &amp; Catálogo de Habitaciones
                        </div>

                        <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
                            Categorías &amp; Tipos de{" "}
                            <span className="bg-linear-to-r from-lime-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                                Habitaciones
                            </span>
                        </h1>

                        <p className="text-zinc-400 text-xs sm:text-sm max-w-xl font-normal leading-relaxed">
                            Organiza y gestiona las distintas tipologías de hospedaje. Configura imágenes, tarifas y disponibilidad estratégica.
                        </p>
                    </div>

                    <div className="shrink-0 pt-1 md:pt-0">
                        <Button
                            size="md"
                            className="bg-linear-to-r from-lime-500 to-teal-600 text-zinc-950 font-bold shadow-md shadow-lime-950/40 hover:brightness-110 transition-all rounded-xl text-xs"
                            startContent={
                                <Icon
                                    icon="solar:add-circle-bold-duotone"
                                    width={18}
                                    className="text-zinc-950"
                                />
                            }
                            onPress={() => router.push("/dashboard/habitacion/categorias/new")}
                        >
                            Nueva Categoría
                        </Button>
                    </div>
                </div>
            </header>

            {/* GAPLESS BENTO METRICS GRID (grid-flow-dense) */}
            <section className="gsap-bento-grid grid grid-cols-12 grid-flow-dense gap-4 sm:gap-6">
                {/* Bento Card 1: Total Categorías */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-lime-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                            Total Categorías
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-500/10 text-lime-400 border border-lime-500/20 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:bed-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                            {tipoHabitacion.length}
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:check-read-bold-duotone" className="text-lime-400" width={16} />
                            <span>Tipos de habitación activos</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 2: Con Imagen Registrada */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-teal-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-teal-400">
                            Con Foto Registrada
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 text-teal-300 border border-teal-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:gallery-wide-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                            {withImageCount}
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:chart-2-bold-duotone" className="text-teal-400" width={16} />
                            <span>
                                {tipoHabitacion.length
                                    ? Math.round((withImageCount / tipoHabitacion.length) * 100)
                                    : 0}
                                % Cobertura visual
                            </span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 3: Estado del Catálogo */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-cyan-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                            Estado Catálogo
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:shield-check-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-sm font-bold text-white tracking-tight">
                            Optimizadas para Recepción
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:info-circle-bold-duotone" className="text-cyan-400" width={16} />
                            <span>Listas para reservas en sistema</span>
                        </p>
                    </div>
                </div>

                {/* Bento Card 4: Gestión de Tarifas */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 md:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl flex flex-col justify-between hover:border-emerald-500/30 transition-all duration-300 group">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                            Organización
                        </span>
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 group-hover:scale-110 transition-transform">
                            <Icon icon="solar:box-minimalistic-bold-duotone" width={22} />
                        </div>
                    </div>
                    <div className="mt-4 space-y-1">
                        <div className="text-sm font-bold text-white tracking-tight">
                            Asignación Dinámica
                        </div>
                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                            <Icon icon="solar:check-circle-bold-duotone" className="text-emerald-400" width={16} />
                            <span>Estructura de habitaciones lista</span>
                        </p>
                    </div>
                </div>
            </section>

            {/* FILTER TOOLBAR & VIEW CONTROLS SECTION */}
            <div className="gsap-toolbar bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl p-4 sm:p-5 rounded-2xl shadow-xl space-y-4">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                    {/* Search Input */}
                    <div className="flex-1 w-full sm:max-w-md">
                        <Input
                            isClearable
                            className="w-full"
                            classNames={{
                                inputWrapper:
                                    "bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/60 focus-within:!border-lime-500 text-white rounded-xl h-11",
                                input: "text-white text-sm placeholder:text-zinc-500",
                                clearButton: "text-zinc-400 hover:text-rose-400",
                            }}
                            placeholder="Buscar categoría de habitación por nombre..."
                            startContent={
                                <Icon icon="solar:magnifer-linear" className="text-zinc-400 text-lg" />
                            }
                            value={filterValue}
                            onClear={() => onClear()}
                            onValueChange={onSearchChange}
                        />
                    </div>

                    {/* View Mode Toggle Switcher */}
                    <div className="flex items-center gap-3 self-end sm:self-auto">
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
                            aria-label="Tabla de tipos de habitación"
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
                                        align={column.uid === "actions" ? "end" : "start"}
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
                                            <Icon icon="solar:bed-bold-duotone" width={28} />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-semibold text-zinc-300">
                                                No se encontraron tipos de habitación
                                            </p>
                                            <p className="text-xs text-zinc-500 mt-1">
                                                Intenta modificar los términos de búsqueda
                                            </p>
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
                                    <Icon icon="solar:bed-bold-duotone" width={28} />
                                </div>
                                <h3 className="text-base font-bold text-white">Sin categorías de habitación</h3>
                                <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                                    No hay categorías en el catálogo que coincidan con la búsqueda.
                                </p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-12 gap-4 sm:gap-6">
                                {sortedItems.map((categoria) => (
                                    <div
                                        key={categoria.id}
                                        className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3 bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl rounded-2xl shadow-xl flex flex-col justify-between overflow-hidden hover:border-lime-500/40 hover:scale-[1.01] transition-all duration-300 group"
                                    >
                                        {/* Card Photo Header */}
                                        <div className="relative h-44 w-full bg-zinc-950 overflow-hidden">
                                            {categoria.imagen ? (
                                                /* eslint-disable-next-line @next/next/no-img-element */
                                                <img
                                                    src={categoria.imagen}
                                                    alt={categoria.nombre}
                                                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                />
                                            ) : (
                                                <div className="flex h-full w-full items-center justify-center bg-zinc-950 text-zinc-600">
                                                    <Icon icon="solar:bed-bold-duotone" width={48} />
                                                </div>
                                            )}
                                            <div className="absolute inset-0 bg-linear-to-t from-zinc-900 via-zinc-900/30 to-transparent"></div>

                                            {/* Dropdown Action Trigger */}
                                            <div className="absolute top-3 right-3 z-10">
                                                <Dropdown
                                                    classNames={{
                                                        content:
                                                            "bg-zinc-900/95 backdrop-blur-xl border border-zinc-800 shadow-2xl min-w-[160px] rounded-xl",
                                                    }}
                                                >
                                                    <DropdownTrigger>
                                                        <Button
                                                            isIconOnly
                                                            size="sm"
                                                            variant="flat"
                                                            className="bg-zinc-950/70 hover:bg-zinc-900 text-zinc-300 hover:text-white rounded-lg border border-zinc-700/60 backdrop-blur-md"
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
                                                            startContent={
                                                                <Icon
                                                                    icon="solar:pen-bold-duotone"
                                                                    width={18}
                                                                    className="text-lime-400"
                                                                />
                                                            }
                                                            onPress={() =>
                                                                router.push(
                                                                    `/dashboard/habitacion/categorias/new?id=${categoria.id}`
                                                                )
                                                            }
                                                        >
                                                            Editar categoría
                                                        </DropdownItem>
                                                        <DropdownItem
                                                            key="delete"
                                                            className="text-red-400 hover:text-red-300"
                                                            startContent={
                                                                <Icon
                                                                    icon="solar:trash-bin-trash-bold-duotone"
                                                                    width={18}
                                                                    className="text-red-400"
                                                                />
                                                            }
                                                            onPress={() => {
                                                                setIdToDelete(categoria.id);
                                                                onOpen();
                                                            }}
                                                        >
                                                            Eliminar categoría
                                                        </DropdownItem>
                                                    </DropdownMenu>
                                                </Dropdown>
                                            </div>
                                        </div>

                                        {/* Card Body */}
                                        <div className="p-5 space-y-3">
                                            <div className="space-y-1">
                                                <h3 className="font-bold text-white text-base group-hover:text-lime-300 transition-colors truncate capitalize">
                                                    {categoria.nombre}
                                                </h3>
                                                <span className="font-mono text-xs text-zinc-400 truncate block">
                                                    ID: #{String(categoria.id).slice(-8)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Card Footer */}
                                        <div className="px-5 py-3 bg-zinc-950/60 border-t border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
                                            <div className="flex items-center gap-1.5">
                                                <Icon icon="solar:tag-bold-duotone" width={14} className="text-zinc-500" />
                                                <span>Categoría</span>
                                            </div>
                                            <span className="font-semibold text-lime-400">Activo</span>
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
                            Mostrando <strong className="text-white">{items.length}</strong> de{" "}
                            <strong className="text-white">{filteredItems.length}</strong> categorías de habitación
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
                            className="bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white rounded-xl text-xs font-semibold disabled:opacity-30"
                            onPress={onPreviousPage}
                        >
                            Anterior
                        </Button>
                        <Pagination
                            isCompact
                            showControls
                            color="success"
                            page={page}
                            total={pages}
                            onChange={setPage}
                            classNames={{
                                wrapper: "bg-zinc-950/80 border border-zinc-800 rounded-xl p-1",
                                item: "text-zinc-400 hover:text-white bg-transparent rounded-lg text-xs font-mono",
                                cursor: "bg-lime-500 text-zinc-950 font-bold rounded-lg",
                            }}
                        />
                        <Button
                            isDisabled={pages === 1 || page === pages}
                            size="sm"
                            variant="flat"
                            className="bg-zinc-800 border border-zinc-700 text-zinc-300 hover:text-white rounded-xl text-xs font-semibold disabled:opacity-30"
                            onPress={onNextPage}
                        >
                            Siguiente
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TablaListTipoHabitacion;
'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { cn, useDisclosure } from '@heroui/react';
import {
    Dialog,
    DialogBackdrop,
    DialogPanel,
    DialogTitle,
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import {
    BuildingStorefrontIcon,
    PhoneIcon,
    EnvelopeIcon,
    MapPinIcon,
    EyeIcon,
    PencilSquareIcon,
    TrashIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
    ChevronDownIcon,
    ChevronUpIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    PlusIcon,
    CheckIcon,
    DocumentDuplicateIcon,
    ListBulletIcon,
    Squares2X2Icon,
    ChatBubbleLeftRightIcon,
    EllipsisVerticalIcon,
} from '@heroicons/react/24/outline';
import { Proveedores, TipoDocumento } from '@/interfaces';
import ModalNewProveedorForm from './ModalNewProveedorForm';
import ModalDeleteProveedor from './ModalDeleteProveedor';
import { proveedorStore } from '@/store/proveedorStore';

interface TableProveedoresProps {
    proveedores: Proveedores[];
    tipoDocumentos: TipoDocumento[];
}

type StatusFilter = 'all' | 'active' | 'inactive';
type SortColumn = 'nombre' | 'documento' | 'estado';
type SortDirection = 'asc' | 'desc';
type ViewMode = 'table' | 'grid';

const AVATAR_TINTS = [
    'bg-sky-50 text-sky-900 border-sky-200',
    'bg-emerald-50 text-emerald-900 border-emerald-200',
    'bg-amber-50 text-amber-900 border-amber-200',
    'bg-rose-50 text-rose-900 border-rose-200',
    'bg-teal-50 text-teal-900 border-teal-200',
    'bg-zinc-100 text-zinc-800 border-zinc-200',
];

function getInitials(nombre?: string | null): string {
    const words = (nombre || 'P').trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
        return `${words[0].charAt(0)}${words[1].charAt(0)}`.toUpperCase();
    }
    return (words[0] || 'P').slice(0, 2).toUpperCase();
}

function getAvatarTint(seed: string): string {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
        hash = (hash * 31 + seed.charCodeAt(i)) | 0;
    }
    return AVATAR_TINTS[Math.abs(hash) % AVATAR_TINTS.length];
}

export default function TableProveedores({
    proveedores,
    tipoDocumentos,
}: TableProveedoresProps) {
    const router = useRouter();
    const { handleProveedorId, handleOpen } = proveedorStore();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [sortColumn, setSortColumn] = useState<SortColumn>('nombre');
    const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [viewMode, setViewMode] = useState<ViewMode>('table');

    const [isInspectionOpen, setIsInspectionOpen] = useState(false);
    const [inspectedProveedor, setInspectedProveedor] = useState<Proveedores | null>(null);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    const tipoDocsMap = new Map<string, string>();
    for (const td of tipoDocumentos) {
        tipoDocsMap.set(String(td.id), td.nombre);
    }

    const getDocTypeName = (tipoId: string | null | undefined) => {
        if (!tipoId) return 'Doc';
        return tipoDocsMap.get(String(tipoId)) || 'Doc';
    };

    // Derived operational stats
    const totalCount = proveedores.length;
    const activeCount = proveedores.filter((p) => Boolean(p.activo)).length;
    const inactiveCount = totalCount - activeCount;
    const withPhoneCount = proveedores.filter((p) => Boolean(p.telefono?.trim())).length;
    const withEmailCount = proveedores.filter((p) => Boolean(p.email?.trim())).length;
    const activeRate = totalCount > 0 ? Math.round((activeCount / totalCount) * 100) : 0;

    // Filter & sort
    const q = searchQuery.toLowerCase().trim();
    const filteredAndSortedItems = proveedores
        .filter((p) => {
            if (statusFilter === 'active' && !p.activo) return false;
            if (statusFilter === 'inactive' && p.activo) return false;
            if (!q) return true;

            const nombre = (p.nombre || '').toLowerCase();
            const razon = (p.razonSocial || '').toLowerCase();
            const doc = (p.numeroDocumento || '').toLowerCase();
            const tel = (p.telefono || '').toLowerCase();
            const email = (p.email || '').toLowerCase();
            const dir = (p.direccion || '').toLowerCase();

            return (
                nombre.includes(q) ||
                razon.includes(q) ||
                doc.includes(q) ||
                tel.includes(q) ||
                email.includes(q) ||
                dir.includes(q)
            );
        })
        .sort((a, b) => {
            let cmp = 0;
            if (sortColumn === 'nombre') {
                cmp = (a.nombre || '').localeCompare(b.nombre || '', 'es', { sensitivity: 'base' });
            } else if (sortColumn === 'documento') {
                cmp = (a.numeroDocumento || '').localeCompare(b.numeroDocumento || '', 'es', {
                    sensitivity: 'base',
                });
            } else if (sortColumn === 'estado') {
                cmp = Number(Boolean(b.activo)) - Number(Boolean(a.activo));
            }
            return sortDirection === 'asc' ? cmp : -cmp;
        });

    const totalPages = Math.ceil(filteredAndSortedItems.length / rowsPerPage) || 1;
    const safePage = Math.max(1, Math.min(page, totalPages));
    const startIndex = (safePage - 1) * rowsPerPage;
    const paginatedItems = filteredAndSortedItems.slice(startIndex, startIndex + rowsPerPage);

    const hasActiveFilters = searchQuery.trim() !== '' || statusFilter !== 'all';

    const handleSort = (col: SortColumn) => {
        if (sortColumn === col) {
            setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortColumn(col);
            setSortDirection('asc');
        }
        setPage(1);
    };

    const handleCopy = useCallback((text: string, key: string) => {
        navigator.clipboard?.writeText(text).catch(() => {});
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 1800);
    }, []);

    const handleCreateNew = () => {
        router.replace('/dashboard/inventario/proveedor');
        onOpen();
    };

    const handleEdit = (prov: Proveedores) => {
        router.push(`/dashboard/inventario/proveedor?id=${prov.id}`);
        onOpen();
    };

    const handleDelete = (prov: Proveedores) => {
        handleProveedorId(prov.id);
        handleOpen(true);
    };

    const handleInspect = (prov: Proveedores) => {
        setInspectedProveedor(prov);
        setIsInspectionOpen(true);
    };

    const handleResetFilters = () => {
        setSearchQuery('');
        setStatusFilter('all');
        setSortColumn('nombre');
        setSortDirection('asc');
        setPage(1);
    };

    const renderSortIndicator = (col: SortColumn) => {
        if (sortColumn !== col) return null;
        return sortDirection === 'asc' ? (
            <ChevronUpIcon className="size-3.5 text-zinc-900 shrink-0" aria-hidden="true" />
        ) : (
            <ChevronDownIcon className="size-3.5 text-zinc-900 shrink-0" aria-hidden="true" />
        );
    };

    const paginationBar = (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-zinc-200 bg-white text-xs text-zinc-600">
            <div className="flex items-center gap-2">
                <label htmlFor="prov-rows-per-page">Mostrar</label>
                <select
                    id="prov-rows-per-page"
                    value={rowsPerPage}
                    onChange={(e) => {
                        setRowsPerPage(Number(e.target.value));
                        setPage(1);
                    }}
                    className="h-8 rounded-md border border-zinc-300 bg-white px-2 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none cursor-pointer"
                >
                    <option value={6}>6</option>
                    <option value={10}>10</option>
                    <option value={20}>20</option>
                    <option value={50}>50</option>
                </select>
                <span className="tabular-nums ml-1">
                    {filteredAndSortedItems.length > 0
                        ? `${startIndex + 1}–${Math.min(
                              startIndex + rowsPerPage,
                              filteredAndSortedItems.length
                          )} de ${filteredAndSortedItems.length}`
                        : '0 de 0'}
                </span>
            </div>

            {totalPages > 1 && (
                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        disabled={safePage === 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        aria-label="Página anterior"
                        className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <ChevronLeftIcon className="size-4" aria-hidden="true" />
                    </button>
                    <span className="px-2 text-xs tabular-nums text-zinc-800">
                        {safePage} / {totalPages}
                    </span>
                    <button
                        type="button"
                        disabled={safePage === totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        aria-label="Página siguiente"
                        className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                        <ChevronRightIcon className="size-4" aria-hidden="true" />
                    </button>
                </div>
            )}
        </div>
    );

    return (
        <div className="light-form space-y-6">
            <ModalDeleteProveedor />
            <ModalNewProveedorForm
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                tipoDocumentos={tipoDocumentos}
                theme="light"
            />

            {/* 1. Header Row */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-zinc-200">
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                        Proveedores
                    </h1>
                    <p className="mt-1 text-sm text-zinc-600">
                        Directorio de proveedores, documentación fiscal y canales directos para órdenes de compra.
                    </p>
                </div>

                <div className="shrink-0 self-start sm:self-end">
                    <button
                        type="button"
                        onClick={handleCreateNew}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 px-3.5 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                    >
                        <PlusIcon className="size-4 text-white" aria-hidden="true" />
                        <span>Nuevo proveedor</span>
                    </button>
                </div>
            </header>

            {/* 2. Divided Summary Strip (Interactive Status Filter Tabs) */}
            <div className="grid grid-cols-3 gap-px bg-zinc-200 border border-zinc-200 rounded-lg overflow-hidden">
                <button
                    type="button"
                    aria-pressed={statusFilter === 'all'}
                    onClick={() => {
                        setStatusFilter('all');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        statusFilter === 'all'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium block',
                            statusFilter === 'all' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Total en catálogo
                    </span>
                    <span className="mt-1.5 text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                        {totalCount}
                    </span>
                    <span className="mt-1 text-xs text-zinc-600 tabular-nums block">
                        {withPhoneCount} con teléfono · {withEmailCount} con correo
                    </span>
                </button>

                <button
                    type="button"
                    aria-pressed={statusFilter === 'active'}
                    onClick={() => {
                        setStatusFilter(statusFilter === 'active' ? 'all' : 'active');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        statusFilter === 'active'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium block',
                            statusFilter === 'active' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Activos
                    </span>
                    <span className="mt-1.5 text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                        {activeCount}
                    </span>
                    <span className="mt-1 text-xs text-zinc-600 tabular-nums block">
                        {activeRate}% habilitados para compras
                    </span>
                </button>

                <button
                    type="button"
                    aria-pressed={statusFilter === 'inactive'}
                    onClick={() => {
                        setStatusFilter(statusFilter === 'inactive' ? 'all' : 'inactive');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        statusFilter === 'inactive'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium block',
                            statusFilter === 'inactive' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Inactivos
                    </span>
                    <span className="mt-1.5 text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                        {inactiveCount}
                    </span>
                    <span className="mt-1 text-xs text-zinc-600 block">
                        En pausa temporal
                    </span>
                </button>
            </div>

            {/* 3. Search & View Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                    <MagnifyingGlassIcon
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                        aria-hidden="true"
                    />
                    <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Buscar por nombre, RUC, teléfono o correo..."
                        aria-label="Buscar proveedores"
                        className="h-9 w-full rounded-md border border-zinc-300 bg-white pl-9 pr-8 text-sm text-zinc-950 placeholder:text-zinc-500 focus:border-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-900 transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setPage(1);
                            }}
                            aria-label="Limpiar búsqueda"
                            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded text-zinc-500 hover:text-zinc-900 cursor-pointer"
                        >
                            <XMarkIcon className="size-3.5" aria-hidden="true" />
                        </button>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                        >
                            Restablecer
                        </button>
                    )}

                    {/* View Toggle */}
                    <div
                        role="group"
                        aria-label="Cambiar vista"
                        className="inline-flex h-9 items-center p-0.5 rounded-md border border-zinc-300 bg-zinc-50"
                    >
                        <button
                            type="button"
                            onClick={() => setViewMode('table')}
                            aria-pressed={viewMode === 'table'}
                            aria-label="Vista de tabla"
                            title="Vista de tabla"
                            className={cn(
                                'h-7 px-2 rounded inline-flex items-center justify-center transition-colors cursor-pointer',
                                viewMode === 'table'
                                    ? 'bg-white text-zinc-950 border border-zinc-200'
                                    : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                            )}
                        >
                            <ListBulletIcon className="size-4" aria-hidden="true" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            aria-pressed={viewMode === 'grid'}
                            aria-label="Vista de tarjetas"
                            title="Vista de tarjetas"
                            className={cn(
                                'h-7 px-2 rounded inline-flex items-center justify-center transition-colors cursor-pointer',
                                viewMode === 'grid'
                                    ? 'bg-white text-zinc-950 border border-zinc-200'
                                    : 'text-zinc-600 hover:text-zinc-950 border border-transparent'
                            )}
                        >
                            <Squares2X2Icon className="size-4" aria-hidden="true" />
                        </button>
                    </div>

                    <span className="px-1 text-xs text-zinc-600 tabular-nums">
                        {filteredAndSortedItems.length} de {totalCount}
                    </span>
                </div>
            </div>

            {/* 4. Data Display: Table (with Mobile List) or Grid */}
            {viewMode === 'table' ? (
                <section className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
                    {paginatedItems.length === 0 ? (
                        <div className="py-14 px-6 text-center space-y-2">
                            <BuildingStorefrontIcon
                                className="size-6 text-zinc-400 mx-auto"
                                aria-hidden="true"
                            />
                            <p className="text-sm font-semibold text-zinc-950">
                                {totalCount === 0
                                    ? 'No hay proveedores registrados'
                                    : 'No se encontraron proveedores'}
                            </p>
                            <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                                {totalCount === 0
                                    ? 'Registra el primer proveedor comercial para comenzar a emitir órdenes de compra.'
                                    : 'Ningún proveedor coincide con la búsqueda o el estado seleccionado.'}
                            </p>
                            {hasActiveFilters && (
                                <button
                                    type="button"
                                    onClick={handleResetFilters}
                                    className="mt-2 inline-flex h-8 items-center px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 text-xs font-medium transition-colors cursor-pointer"
                                >
                                    Restablecer filtros
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* Mobile Compact List (< md) */}
                            <ul className="divide-y divide-zinc-200 md:hidden">
                                {paginatedItems.map((prov) => {
                                    const docType = getDocTypeName(prov.tipoDocumentoId);
                                    const initials = getInitials(prov.nombre);
                                    const tint = getAvatarTint(prov.id || prov.nombre);
                                    const isActive = Boolean(prov.activo);

                                    return (
                                        <li
                                            key={prov.id}
                                            className="p-4 flex items-start justify-between gap-3"
                                        >
                                            <div className="flex items-start gap-3 min-w-0">
                                                <span
                                                    aria-hidden="true"
                                                    className={cn(
                                                        'size-10 rounded-full border flex items-center justify-center text-xs font-semibold shrink-0 select-none',
                                                        tint
                                                    )}
                                                >
                                                    {initials}
                                                </span>
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleInspect(prov)}
                                                            className="text-sm font-medium text-zinc-950 hover:underline text-left truncate cursor-pointer"
                                                        >
                                                            {prov.nombre}
                                                        </button>
                                                        <span
                                                            className={cn(
                                                                'inline-flex flex-none whitespace-nowrap items-center px-2 py-0.5 rounded text-xs font-medium border',
                                                                isActive
                                                                    ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                                                    : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                                                            )}
                                                        >
                                                            {isActive ? 'Activo' : 'Inactivo'}
                                                        </span>
                                                    </div>
                                                    <p className="text-xs text-zinc-600 tabular-nums mt-0.5 truncate">
                                                        {prov.numeroDocumento
                                                            ? `${docType} ${prov.numeroDocumento}`
                                                            : 'Sin documento'}
                                                        {prov.telefono ? ` · ${prov.telefono}` : ''}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-1.5 shrink-0">
                                                <button
                                                    type="button"
                                                    onClick={() => handleInspect(prov)}
                                                    className="inline-flex h-8 items-center px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-medium text-zinc-900 transition-colors cursor-pointer"
                                                >
                                                    Ver
                                                </button>
                                                <Menu as="div" className="relative">
                                                    <MenuButton
                                                        aria-label={`Más opciones para ${prov.nombre}`}
                                                        className="size-8 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-950 inline-flex items-center justify-center cursor-pointer"
                                                    >
                                                        <EllipsisVerticalIcon className="size-4" aria-hidden="true" />
                                                    </MenuButton>
                                                    <MenuItems
                                                        transition
                                                        anchor={{ to: 'bottom end', gap: 4 }}
                                                        className="z-50 min-w-[160px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg focus:outline-none" // taste-skill-ignore
                                                    >
                                                        <MenuItem>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleEdit(prov)}
                                                                className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-zinc-800 data-focus:bg-zinc-100 cursor-pointer"
                                                            >
                                                                <PencilSquareIcon className="size-4 text-zinc-500" aria-hidden="true" />
                                                                Editar proveedor
                                                            </button>
                                                        </MenuItem>
                                                        <MenuItem>
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDelete(prov)}
                                                                className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-rose-700 data-focus:bg-rose-50 cursor-pointer"
                                                            >
                                                                <TrashIcon className="size-4" aria-hidden="true" />
                                                                Eliminar
                                                            </button>
                                                        </MenuItem>
                                                    </MenuItems>
                                                </Menu>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ul>

                            {/* Desktop Table (>= md) */}
                            <div className="hidden md:block overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-zinc-200 text-xs font-medium text-zinc-600">
                                            <th className="py-3 px-4 font-medium">
                                                <button
                                                    type="button"
                                                    onClick={() => handleSort('nombre')}
                                                    className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                                >
                                                    <span>Proveedor</span>
                                                    {renderSortIndicator('nombre')}
                                                </button>
                                            </th>
                                            <th className="py-3 px-4 font-medium">
                                                <button
                                                    type="button"
                                                    onClick={() => handleSort('documento')}
                                                    className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                                >
                                                    <span>Documento</span>
                                                    {renderSortIndicator('documento')}
                                                </button>
                                            </th>
                                            <th className="py-3 px-4 font-medium">Contacto</th>
                                            <th className="py-3 px-4 font-medium">Dirección</th>
                                            <th className="py-3 px-4 font-medium">
                                                <button
                                                    type="button"
                                                    onClick={() => handleSort('estado')}
                                                    className="inline-flex items-center gap-1 hover:text-zinc-950 transition-colors cursor-pointer"
                                                >
                                                    <span>Estado</span>
                                                    {renderSortIndicator('estado')}
                                                </button>
                                            </th>
                                            <th className="py-3 px-4 font-medium text-right">Acciones</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-zinc-100 text-sm">
                                        {paginatedItems.map((prov) => {
                                            const docType = getDocTypeName(prov.tipoDocumentoId);
                                            const initials = getInitials(prov.nombre);
                                            const tint = getAvatarTint(prov.id || prov.nombre);
                                            const isActive = Boolean(prov.activo);
                                            const isCopiedDoc = copiedKey === `doc-${prov.id}`;

                                            return (
                                                <tr key={prov.id} className="hover:bg-zinc-50/70 transition-colors">
                                                    {/* Proveedor */}
                                                    <td className="py-3.5 px-4">
                                                        <div className="flex items-center gap-3 min-w-0">
                                                            <span
                                                                aria-hidden="true"
                                                                className={cn(
                                                                    'size-9 rounded-full border flex items-center justify-center text-xs font-semibold shrink-0 select-none',
                                                                    tint
                                                                )}
                                                            >
                                                                {initials}
                                                            </span>
                                                            <div className="min-w-0">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleInspect(prov)}
                                                                    className="block text-sm font-medium text-zinc-950 hover:underline text-left truncate max-w-[240px] cursor-pointer"
                                                                >
                                                                    {prov.nombre}
                                                                </button>
                                                                {prov.razonSocial && prov.razonSocial !== prov.nombre && (
                                                                    <span className="block text-xs text-zinc-600 truncate max-w-[240px]">
                                                                        {prov.razonSocial}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>

                                                    {/* Documento */}
                                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                                        {prov.numeroDocumento ? (
                                                            <div className="inline-flex items-center gap-1.5">
                                                                <span className="text-xs text-zinc-600">
                                                                    {docType}
                                                                </span>
                                                                <span className="text-sm text-zinc-900 tabular-nums">
                                                                    {prov.numeroDocumento}
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleCopy(prov.numeroDocumento!, `doc-${prov.id}`)
                                                                    }
                                                                    title="Copiar documento"
                                                                    aria-label={`Copiar documento de ${prov.nombre}`}
                                                                    className="p-1 rounded text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors cursor-pointer"
                                                                >
                                                                    {isCopiedDoc ? (
                                                                        <CheckIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                                                                    ) : (
                                                                        <DocumentDuplicateIcon className="size-3.5" aria-hidden="true" />
                                                                    )}
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <span className="text-zinc-500">-</span>
                                                        )}
                                                    </td>

                                                    {/* Contacto */}
                                                    <td className="py-3.5 px-4">
                                                        {prov.telefono || prov.email ? (
                                                            <div className="space-y-0.5 text-xs">
                                                                {prov.telefono && (
                                                                    <a
                                                                        href={`tel:${prov.telefono}`}
                                                                        className="block text-zinc-900 hover:underline tabular-nums"
                                                                    >
                                                                        {prov.telefono}
                                                                    </a>
                                                                )}
                                                                {prov.email && (
                                                                    <a
                                                                        href={`mailto:${prov.email}`}
                                                                        className="block text-zinc-600 hover:text-zinc-950 hover:underline truncate max-w-[200px]"
                                                                    >
                                                                        {prov.email}
                                                                    </a>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-zinc-500">-</span>
                                                        )}
                                                    </td>

                                                    {/* Dirección */}
                                                    <td className="py-3.5 px-4">
                                                        {prov.direccion ? (
                                                            <span
                                                                title={prov.direccion}
                                                                className="block text-xs text-zinc-600 truncate max-w-[200px]"
                                                            >
                                                                {prov.direccion}
                                                            </span>
                                                        ) : (
                                                            <span className="text-zinc-500">-</span>
                                                        )}
                                                    </td>

                                                    {/* Estado */}
                                                    <td className="py-3.5 px-4 whitespace-nowrap">
                                                        <span
                                                            className={cn(
                                                                'inline-flex flex-none whitespace-nowrap items-center px-2 py-0.5 rounded text-xs font-medium border',
                                                                isActive
                                                                    ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                                                    : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                                                            )}
                                                        >
                                                            {isActive ? 'Activo' : 'Inactivo'}
                                                        </span>
                                                    </td>

                                                    {/* Acciones */}
                                                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                                        <div className="inline-flex items-center gap-1.5 justify-end">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleInspect(prov)}
                                                                className="inline-flex h-8 items-center px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-xs font-medium text-zinc-900 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                                            >
                                                                Ver
                                                            </button>

                                                            <Menu as="div" className="relative">
                                                                <MenuButton
                                                                    aria-label={`Más opciones para ${prov.nombre}`}
                                                                    className="size-8 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-600 hover:text-zinc-950 inline-flex items-center justify-center focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                                                >
                                                                    <EllipsisVerticalIcon className="size-4" aria-hidden="true" />
                                                                </MenuButton>
                                                                <MenuItems
                                                                    transition
                                                                    anchor={{ to: 'bottom end', gap: 4 }}
                                                                    className="z-50 min-w-[165px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg focus:outline-none" // taste-skill-ignore
                                                                >
                                                                    <MenuItem>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleEdit(prov)}
                                                                            className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-zinc-800 data-focus:bg-zinc-100 cursor-pointer"
                                                                        >
                                                                            <PencilSquareIcon className="size-4 text-zinc-500" aria-hidden="true" />
                                                                            Editar proveedor
                                                                        </button>
                                                                    </MenuItem>
                                                                    <MenuItem>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleDelete(prov)}
                                                                            className="w-full text-left flex items-center gap-2 px-2.5 py-2 rounded-md text-xs text-rose-700 data-focus:bg-rose-50 cursor-pointer"
                                                                        >
                                                                            <TrashIcon className="size-4" aria-hidden="true" />
                                                                            Eliminar proveedor
                                                                        </button>
                                                                    </MenuItem>
                                                                </MenuItems>
                                                            </Menu>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {paginationBar}
                        </>
                    )}
                </section>
            ) : (
                /* Grid View */
                <section className="space-y-4">
                    {paginatedItems.length === 0 ? (
                        <div className="rounded-lg border border-zinc-200 bg-white py-14 px-6 text-center space-y-2">
                            <BuildingStorefrontIcon
                                className="size-6 text-zinc-400 mx-auto"
                                aria-hidden="true"
                            />
                            <p className="text-sm font-semibold text-zinc-950">
                                No se encontraron proveedores
                            </p>
                            <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                                Ningún proveedor coincide con la búsqueda o el estado seleccionado.
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {paginatedItems.map((prov) => {
                                    const docType = getDocTypeName(prov.tipoDocumentoId);
                                    const initials = getInitials(prov.nombre);
                                    const tint = getAvatarTint(prov.id || prov.nombre);
                                    const isActive = Boolean(prov.activo);

                                    return (
                                        <article
                                            key={prov.id}
                                            className="rounded-lg border border-zinc-200 bg-white p-5 flex flex-col justify-between gap-4"
                                        >
                                            <div className="space-y-4">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <span
                                                            aria-hidden="true"
                                                            className={cn(
                                                                'size-9 rounded-full border flex items-center justify-center text-xs font-semibold shrink-0 select-none',
                                                                tint
                                                            )}
                                                        >
                                                            {initials}
                                                        </span>
                                                        <div className="min-w-0">
                                                            <h2 className="text-sm font-semibold text-zinc-950 truncate">
                                                                {prov.nombre}
                                                            </h2>
                                                            {prov.razonSocial && prov.razonSocial !== prov.nombre && (
                                                                <p className="text-xs text-zinc-600 truncate">
                                                                    {prov.razonSocial}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <span
                                                        className={cn(
                                                            'inline-flex flex-none whitespace-nowrap items-center px-2 py-0.5 rounded text-xs font-medium border',
                                                            isActive
                                                                ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                                                : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                                                        )}
                                                    >
                                                        {isActive ? 'Activo' : 'Inactivo'}
                                                    </span>
                                                </div>

                                                <dl className="divide-y divide-zinc-100 border-t border-zinc-100 text-xs">
                                                    <div className="py-2 flex items-center justify-between gap-2">
                                                        <dt className="text-zinc-600">{docType}</dt>
                                                        <dd className="text-zinc-900 font-medium tabular-nums">
                                                            {prov.numeroDocumento || (
                                                                <span className="text-zinc-500 font-normal">-</span>
                                                            )}
                                                        </dd>
                                                    </div>
                                                    <div className="py-2 flex items-center justify-between gap-2">
                                                        <dt className="text-zinc-600">Teléfono</dt>
                                                        <dd className="text-zinc-900 tabular-nums">
                                                            {prov.telefono ? (
                                                                <a href={`tel:${prov.telefono}`} className="hover:underline">
                                                                    {prov.telefono}
                                                                </a>
                                                            ) : (
                                                                <span className="text-zinc-500">-</span>
                                                            )}
                                                        </dd>
                                                    </div>
                                                    <div className="py-2 flex items-center justify-between gap-2">
                                                        <dt className="text-zinc-600 shrink-0">Correo</dt>
                                                        <dd className="text-zinc-900 truncate">
                                                            {prov.email ? (
                                                                <a href={`mailto:${prov.email}`} className="hover:underline">
                                                                    {prov.email}
                                                                </a>
                                                            ) : (
                                                                <span className="text-zinc-500">-</span>
                                                            )}
                                                        </dd>
                                                    </div>
                                                </dl>
                                            </div>

                                            <div className="pt-3 border-t border-zinc-200 flex items-center justify-between gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleInspect(prov)}
                                                    className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-800 hover:text-zinc-950 hover:underline cursor-pointer"
                                                >
                                                    <EyeIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                    <span>Ver expediente</span>
                                                </button>

                                                <div className="flex items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEdit(prov)}
                                                        aria-label={`Editar ${prov.nombre}`}
                                                        title="Editar proveedor"
                                                        className="size-8 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 hover:text-zinc-950 inline-flex items-center justify-center transition-colors cursor-pointer"
                                                    >
                                                        <PencilSquareIcon className="size-3.5" aria-hidden="true" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(prov)}
                                                        aria-label={`Eliminar ${prov.nombre}`}
                                                        title="Eliminar proveedor"
                                                        className="size-8 rounded-md border border-zinc-300 bg-white hover:bg-rose-50 hover:border-rose-300 text-zinc-600 hover:text-rose-700 inline-flex items-center justify-center transition-colors cursor-pointer"
                                                    >
                                                        <TrashIcon className="size-3.5" aria-hidden="true" />
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>

                            <div className="rounded-lg border border-zinc-200 overflow-hidden">
                                {paginationBar}
                            </div>
                        </>
                    )}
                </section>
            )}

            {/* 5. Supplier Dossier Modal (Expediente del proveedor) */}
            <Dialog
                open={isInspectionOpen}
                onClose={() => setIsInspectionOpen(false)}
                className="relative z-50"
            >
                <DialogBackdrop
                    transition
                    className="fixed inset-0 bg-zinc-950/40 transition-opacity duration-200 ease-out data-closed:opacity-0"
                />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel
                        transition
                        className="w-full max-w-lg transform overflow-hidden rounded-lg border border-zinc-200 bg-white text-left text-zinc-950 shadow-lg transition-[opacity,transform] duration-200 ease-out data-closed:scale-95 data-closed:opacity-0" // taste-skill-ignore
                    >
                        {inspectedProveedor &&
                            (() => {
                                const p = inspectedProveedor;
                                const docType = getDocTypeName(p.tipoDocumentoId);
                                const cleanPhone = (p.telefono || '').replace(/\D/g, '');
                                const isActive = Boolean(p.activo);

                                return (
                                    <div>
                                        {/* Header */}
                                        <div className="px-6 py-4 border-b border-zinc-200 flex items-start justify-between gap-4">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-2">
                                                    <DialogTitle
                                                        as="h2"
                                                        className="text-lg font-semibold text-zinc-950 tracking-tight truncate"
                                                    >
                                                        {p.nombre}
                                                    </DialogTitle>
                                                    <span
                                                        className={cn(
                                                            'inline-flex flex-none whitespace-nowrap items-center px-2 py-0.5 rounded text-xs font-medium border',
                                                            isActive
                                                                ? 'bg-emerald-50 text-emerald-950 border-emerald-200'
                                                                : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                                                        )}
                                                    >
                                                        {isActive ? 'Activo' : 'Inactivo'}
                                                    </span>
                                                </div>
                                                {p.razonSocial && p.razonSocial !== p.nombre && (
                                                    <p className="text-xs text-zinc-600 mt-0.5 truncate">
                                                        {p.razonSocial}
                                                    </p>
                                                )}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => setIsInspectionOpen(false)}
                                                aria-label="Cerrar expediente"
                                                className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer shrink-0"
                                            >
                                                <XMarkIcon className="size-4" aria-hidden="true" />
                                            </button>
                                        </div>

                                        {/* Commercial Details */}
                                        <div className="px-6 py-5">
                                            <dl className="divide-y divide-zinc-100 text-sm">
                                                <div className="py-3 flex items-center justify-between gap-3">
                                                    <dt className="text-xs font-medium text-zinc-600 shrink-0">
                                                        {docType}
                                                    </dt>
                                                    <dd className="flex items-center gap-1.5 min-w-0">
                                                        <span className="font-medium text-zinc-950 tabular-nums">
                                                            {p.numeroDocumento || (
                                                                <span className="text-zinc-500 font-normal">—</span>
                                                            )}
                                                        </span>
                                                        {p.numeroDocumento && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleCopy(p.numeroDocumento!, 'dossier-doc')
                                                                }
                                                                aria-label="Copiar documento"
                                                                title="Copiar documento"
                                                                className="p-1 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                                            >
                                                                {copiedKey === 'dossier-doc' ? (
                                                                    <CheckIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                                                                ) : (
                                                                    <DocumentDuplicateIcon className="size-3.5" aria-hidden="true" />
                                                                )}
                                                            </button>
                                                        )}
                                                    </dd>
                                                </div>

                                                <div className="py-3 flex items-center justify-between gap-3">
                                                    <dt className="text-xs font-medium text-zinc-600 flex items-center gap-1.5 shrink-0">
                                                        <PhoneIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                        <span>Teléfono</span>
                                                    </dt>
                                                    <dd className="flex flex-wrap items-center justify-end gap-2">
                                                        {p.telefono ? (
                                                            <>
                                                                <a
                                                                    href={`tel:${p.telefono}`}
                                                                    className="font-medium text-zinc-950 hover:underline tabular-nums"
                                                                >
                                                                    {p.telefono}
                                                                </a>
                                                                {cleanPhone.length >= 7 && (
                                                                    <a
                                                                        href={`https://wa.me/${
                                                                            cleanPhone.startsWith('51')
                                                                                ? cleanPhone
                                                                                : `51${cleanPhone}`
                                                                        }`}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-200 bg-emerald-50 text-emerald-950 hover:bg-emerald-100 text-xs font-medium transition-colors"
                                                                    >
                                                                        <ChatBubbleLeftRightIcon
                                                                            className="size-3"
                                                                            aria-hidden="true"
                                                                        />
                                                                        <span>WhatsApp</span>
                                                                    </a>
                                                                )}
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleCopy(p.telefono!, 'dossier-tel')
                                                                    }
                                                                    aria-label="Copiar teléfono"
                                                                    title="Copiar teléfono"
                                                                    className="p-1 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                                                >
                                                                    {copiedKey === 'dossier-tel' ? (
                                                                        <CheckIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                                                                    ) : (
                                                                        <DocumentDuplicateIcon className="size-3.5" aria-hidden="true" />
                                                                    )}
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <span className="text-zinc-500">-</span>
                                                        )}
                                                    </dd>
                                                </div>

                                                <div className="py-3 flex items-center justify-between gap-3">
                                                    <dt className="text-xs font-medium text-zinc-600 flex items-center gap-1.5 shrink-0">
                                                        <EnvelopeIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                        <span>Correo</span>
                                                    </dt>
                                                    <dd className="flex items-center gap-1.5 min-w-0">
                                                        {p.email ? (
                                                            <>
                                                                <a
                                                                    href={`mailto:${p.email}`}
                                                                    className="font-medium text-zinc-950 hover:underline truncate max-w-[240px]"
                                                                >
                                                                    {p.email}
                                                                </a>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleCopy(p.email!, 'dossier-email')
                                                                    }
                                                                    aria-label="Copiar correo"
                                                                    title="Copiar correo"
                                                                    className="p-1 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer shrink-0"
                                                                >
                                                                    {copiedKey === 'dossier-email' ? (
                                                                        <CheckIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                                                                    ) : (
                                                                        <DocumentDuplicateIcon className="size-3.5" aria-hidden="true" />
                                                                    )}
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <span className="text-zinc-500">-</span>
                                                        )}
                                                    </dd>
                                                </div>

                                                <div className="py-3 space-y-1.5">
                                                    <dt className="text-xs font-medium text-zinc-600 flex items-center gap-1.5">
                                                        <MapPinIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                        <span>Dirección fiscal / almacén</span>
                                                    </dt>
                                                    <dd className="flex items-start justify-between gap-2 text-xs text-zinc-800 leading-relaxed">
                                                        <span>{p.direccion || '-'}</span>
                                                        {p.direccion && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleCopy(p.direccion!, 'dossier-dir')
                                                                }
                                                                aria-label="Copiar dirección"
                                                                title="Copiar dirección"
                                                                className="p-1 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer shrink-0"
                                                            >
                                                                {copiedKey === 'dossier-dir' ? (
                                                                    <CheckIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                                                                ) : (
                                                                    <DocumentDuplicateIcon className="size-3.5" aria-hidden="true" />
                                                                )}
                                                            </button>
                                                        )}
                                                    </dd>
                                                </div>
                                            </dl>
                                        </div>

                                        {/* Footer */}
                                        <div className="px-6 py-4 border-t border-zinc-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 bg-zinc-50/60">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setIsInspectionOpen(false);
                                                    handleEdit(p);
                                                }}
                                                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 px-3.5 text-sm font-medium text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                            >
                                                <PencilSquareIcon className="size-4 text-zinc-600" aria-hidden="true" />
                                                <span>Editar proveedor</span>
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setIsInspectionOpen(false)}
                                                className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 hover:bg-zinc-800 px-4 text-sm font-medium text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors cursor-pointer"
                                            >
                                                Cerrar
                                            </button>
                                        </div>
                                    </div>
                                );
                            })()}
                    </DialogPanel>
                </div>
            </Dialog>
        </div>
    );
}

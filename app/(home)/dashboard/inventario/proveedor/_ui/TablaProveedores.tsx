'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { cn, useDisclosure } from '@heroui/react';
import {
    Dialog,
    DialogPanel,
    DialogTitle,
    Menu,
    MenuButton,
    MenuItem,
    MenuItems,
} from '@headlessui/react';
import {
    BuildingStorefrontIcon,
    IdentificationIcon,
    PhoneIcon,
    EnvelopeIcon,
    MapPinIcon,
    EyeIcon,
    PencilSquareIcon,
    TrashIcon,
    MagnifyingGlassIcon,
    XMarkIcon,
    ChevronDownIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    PlusIcon,
    FunnelIcon,
    CheckCircleIcon,
    CheckIcon,
    ArrowPathIcon,
    DocumentDuplicateIcon,
    ListBulletIcon,
    Squares2X2Icon,
    ChatBubbleLeftRightIcon,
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
type SortKey = 'nombre-asc' | 'nombre-desc' | 'documento-asc' | 'estado-active';
type ViewMode = 'table' | 'grid';

export default function TableProveedores({
    proveedores,
    tipoDocumentos,
}: TableProveedoresProps) {
    const router = useRouter();
    const { handleProveedorId, handleOpen } = proveedorStore();
    const { isOpen, onOpen, onOpenChange } = useDisclosure();

    // Search and filter state
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
    const [sortKey, setSortKey] = useState<SortKey>('nombre-asc');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [viewMode, setViewMode] = useState<ViewMode>('table');

    // Details inspection modal state
    const [isInspectionOpen, setIsInspectionOpen] = useState(false);
    const [inspectedProveedor, setInspectedProveedor] = useState<Proveedores | null>(null);

    // Copy to clipboard state
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    // Map tipoDocumentos for fast ID lookup
    const tipoDocsMap = useMemo(() => {
        const map = new Map<string, string>();
        tipoDocumentos.forEach((td) => {
            map.set(td.id, td.nombre);
        });
        return map;
    }, [tipoDocumentos]);

    const getDocTypeName = useCallback(
        (tipoId: string | null | undefined) => {
            if (!tipoId) return 'DOC';
            return tipoDocsMap.get(tipoId) || 'DOC';
        },
        [tipoDocsMap]
    );

    // Operational metrics calculations
    const stats = useMemo(() => {
        const total = proveedores.length;
        const activos = proveedores.filter((p) => p.activo).length;
        const inactivos = total - activos;
        const conTelefono = proveedores.filter((p) => p.telefono && p.telefono.trim()).length;
        const conEmail = proveedores.filter((p) => p.email && p.email.trim()).length;
        const conContacto = proveedores.filter(
            (p) => (p.telefono && p.telefono.trim()) || (p.email && p.email.trim())
        ).length;
        const porcentajeActivos = total > 0 ? Math.round((activos / total) * 100) : 0;

        return {
            total,
            activos,
            inactivos,
            conTelefono,
            conEmail,
            conContacto,
            porcentajeActivos,
        };
    }, [proveedores]);

    // Filtering and sorting
    const filteredAndSortedItems = useMemo(() => {
        let result = [...proveedores];

        // Search query filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((p) => {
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
            });
        }

        // Status filter
        if (statusFilter === 'active') {
            result = result.filter((p) => p.activo);
        } else if (statusFilter === 'inactive') {
            result = result.filter((p) => !p.activo);
        }

        // Sorting
        result.sort((a, b) => {
            if (sortKey === 'nombre-asc') {
                return (a.nombre || '').localeCompare(b.nombre || '');
            }
            if (sortKey === 'nombre-desc') {
                return (b.nombre || '').localeCompare(a.nombre || '');
            }
            if (sortKey === 'documento-asc') {
                return (a.numeroDocumento || '').localeCompare(b.numeroDocumento || '');
            }
            if (sortKey === 'estado-active') {
                const aVal = a.activo ? 1 : 0;
                const bVal = b.activo ? 1 : 0;
                return bVal - aVal;
            }
            return 0;
        });

        return result;
    }, [proveedores, searchQuery, statusFilter, sortKey]);

    // Pagination calculations (clamped dynamically without effect setState)
    const totalPages = Math.ceil(filteredAndSortedItems.length / rowsPerPage) || 1;
    const safePage = Math.max(1, Math.min(page, totalPages));

    const paginatedItems = useMemo(() => {
        const start = (safePage - 1) * rowsPerPage;
        return filteredAndSortedItems.slice(start, start + rowsPerPage);
    }, [filteredAndSortedItems, safePage, rowsPerPage]);

    // Actions
    const handleCopy = useCallback((text: string, key: string) => {
        navigator.clipboard.writeText(text);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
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
        setSortKey('nombre-asc');
        setPage(1);
    };

    const hasActiveFilters =
        searchQuery.trim() !== '' || statusFilter !== 'all' || sortKey !== 'nombre-asc';

    return (
        <div className="w-full space-y-6 pb-12 font-sans">
            {/* Form Modals */}
            <ModalDeleteProveedor />
            <ModalNewProveedorForm
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                tipoDocumentos={tipoDocumentos}
            />

            {/* 1. Page Header: Clear Title, Scope & Primary Actions */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Proveedores y Catálogo de Abastecimiento
                    </h1>
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        Directorio de aliados comerciales, documentación fiscal, canales de contacto y abastecimiento de insumos.
                    </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-auto">
                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={handleResetFilters}
                            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                        >
                            <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                            <span>Restablecer filtros</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={handleCreateNew}
                        className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-stone-100 hover:bg-white text-stone-950 text-xs font-semibold shadow-xs transition-colors cursor-pointer"
                    >
                        <PlusIcon className="w-4 h-4 stroke-2" />
                        <span>Nuevo proveedor</span>
                    </button>
                </div>
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Answer Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Total Proveedores */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Total en catálogo
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {stats.total}
                        </span>
                        <span className="text-xs text-stone-400">
                            {stats.total === 1 ? 'empresa' : 'empresas'}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.activos}</span> habilitados para compras
                        </p>
                    </div>
                </div>

                {/* Metric 2: Proveedores Activos */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Proveedores activos
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-emerald-400 tracking-tight tabular-nums font-mono">
                            {stats.activos}
                        </span>
                        <span className="text-[11px] font-mono text-emerald-500/90 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-800/60 font-medium">
                            {stats.porcentajeActivos}% operativo
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            disponibles para órdenes de compra
                        </p>
                    </div>
                </div>

                {/* Metric 3: Inactivos / Pausados */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Inactivos o en pausa
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className={cn(
                            'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums font-mono',
                            stats.inactivos > 0 ? 'text-stone-300' : 'text-stone-500'
                        )}>
                            {stats.inactivos}
                        </span>
                        <span className="text-xs text-stone-400">
                            {stats.inactivos === 1 ? 'proveedor' : 'proveedores'}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            sin transacciones vigentes
                        </p>
                    </div>
                </div>

                {/* Metric 4: Contacto Directo */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">
                        Contacto directo
                    </span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-stone-100 tracking-tight tabular-nums font-mono">
                            {stats.conTelefono}
                        </span>
                        <span className="text-xs text-stone-400">con teléfono</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.conEmail}</span> con correo corporativo
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Search & Compound Filters Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Search Bar */}
                <div className="relative flex-1 min-w-60 max-w-md">
                    <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Buscar por proveedor, RUC, teléfono o contacto..."
                        className="w-full h-9 pl-9 pr-8 bg-stone-900 border border-stone-800 hover:border-stone-700 focus:border-stone-600 rounded-lg text-xs text-stone-100 placeholder:text-stone-500 focus:outline-hidden transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setPage(1);
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                            aria-label="Limpiar búsqueda"
                        >
                            <XMarkIcon className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                {/* Filter & View Controls */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Status Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por estado"
                        >
                            <FunnelIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>
                                {statusFilter === 'all'
                                    ? 'Todos los estados'
                                    : statusFilter === 'active'
                                        ? 'Solo activos'
                                        : 'Solo inactivos'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[190px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            {[
                                { id: 'all', label: `Todos los estados (${stats.total})` },
                                { id: 'active', label: `Solo activos (${stats.activos})` },
                                { id: 'inactive', label: `Solo inactivos (${stats.inactivos})` },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setStatusFilter(opt.id as StatusFilter);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                statusFilter === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {statusFilter === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Sorting Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Criterio de ordenación"
                        >
                            <span>
                                {sortKey === 'nombre-asc'
                                    ? 'Nombre (A - Z)'
                                    : sortKey === 'nombre-desc'
                                        ? 'Nombre (Z - A)'
                                        : sortKey === 'documento-asc'
                                            ? 'Por N° Documento'
                                            : 'Activos primero'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[190px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            {[
                                { id: 'nombre-asc', label: 'Nombre (A - Z)' },
                                { id: 'nombre-desc', label: 'Nombre (Z - A)' },
                                { id: 'documento-asc', label: 'Por N° Documento' },
                                { id: 'estado-active', label: 'Activos primero' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSortKey(opt.id as SortKey);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                sortKey === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {sortKey === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* View Mode Toggle */}
                    <div className="flex items-center bg-stone-900 p-0.5 rounded-lg border border-stone-800">
                        <button
                            type="button"
                            onClick={() => setViewMode('table')}
                            className={cn(
                                'p-1.5 rounded-md transition-colors cursor-pointer',
                                viewMode === 'table'
                                    ? 'bg-stone-800 text-stone-100'
                                    : 'text-stone-400 hover:text-stone-200'
                            )}
                            title="Vista de tabla"
                            aria-label="Vista de tabla"
                        >
                            <ListBulletIcon className="w-4 h-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode('grid')}
                            className={cn(
                                'p-1.5 rounded-md transition-colors cursor-pointer',
                                viewMode === 'grid'
                                    ? 'bg-stone-800 text-stone-100'
                                    : 'text-stone-400 hover:text-stone-200'
                            )}
                            title="Vista de cuadrícula"
                            aria-label="Vista de cuadrícula"
                        >
                            <Squares2X2Icon className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Results Count Tag */}
                    <div className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900/60 text-stone-400 text-xs font-medium inline-flex items-center tabular-nums">
                        {filteredAndSortedItems.length} {filteredAndSortedItems.length === 1 ? 'proveedor' : 'proveedores'}
                    </div>
                </div>
            </div>

            {/* 4. Main Operational Data Display: Table or Grid */}
            {viewMode === 'table' ? (
                <div className="rounded-xl border border-stone-800 bg-stone-900/60 overflow-hidden shadow-xs">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-xs">
                            <thead>
                                <tr className="border-b border-stone-800 bg-stone-950/90 text-stone-400 text-[11px] font-semibold uppercase tracking-wider">
                                    <th className="py-3 px-4">Proveedor / Razón Social</th>
                                    <th className="py-3 px-4">Documento Fiscal</th>
                                    <th className="py-3 px-4">Contacto Directo</th>
                                    <th className="py-3 px-4">Dirección Fiscal / Almacén</th>
                                    <th className="py-3 px-4">Estado</th>
                                    <th className="py-3 px-4 text-right">Acciones</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-stone-800/60">
                                {paginatedItems.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="py-16 text-center text-stone-400 space-y-2">
                                            <BuildingStorefrontIcon className="w-9 h-9 mx-auto text-stone-600 stroke-1" />
                                            <p className="text-sm font-semibold text-stone-200">
                                                No se encontraron proveedores
                                            </p>
                                            <p className="text-xs text-stone-500 max-w-sm mx-auto">
                                                {hasActiveFilters
                                                    ? 'No hay registros que coincidan con los filtros aplicados. Intente restablecer la búsqueda.'
                                                    : 'No hay proveedores registrados aún en el catálogo. Agregue el primer proveedor comercial.'}
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedItems.map((prov) => {
                                        const docType = getDocTypeName(prov.tipoDocumentoId);
                                        const isCopiedDoc = copiedKey === `doc-${prov.id}`;
                                        const isCopiedTel = copiedKey === `tel-${prov.id}`;
                                        const isCopiedMail = copiedKey === `mail-${prov.id}`;

                                        return (
                                            <tr key={prov.id} className="hover:bg-stone-800/30 transition-colors">
                                                {/* 1. Proveedor */}
                                                <td className="py-3 px-4 align-top">
                                                    <div className="flex items-start gap-2.5">
                                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-800 border border-stone-700/80 text-stone-200 font-mono text-xs font-semibold">
                                                            {(prov.nombre || 'P').charAt(0).toUpperCase()}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <span className="block font-semibold text-stone-100 truncate text-xs sm:text-sm">
                                                                {prov.nombre}
                                                            </span>
                                                            {prov.razonSocial && prov.razonSocial !== prov.nombre ? (
                                                                <span className="block text-[11px] text-stone-400 truncate max-w-xs">
                                                                    {prov.razonSocial}
                                                                </span>
                                                            ) : null}
                                                            <span className="text-[10px] text-stone-500 font-mono">
                                                                ID: #{prov.id.slice(0, 8)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* 2. Documento */}
                                                <td className="py-3 px-4 align-top">
                                                    {prov.numeroDocumento ? (
                                                        <div className="space-y-1">
                                                            <div className="flex items-center gap-1.5">
                                                                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-stone-950 border border-stone-800 text-stone-400 uppercase">
                                                                    {docType}
                                                                </span>
                                                                <span className="font-mono text-xs text-stone-200 tabular-nums">
                                                                    {prov.numeroDocumento}
                                                                </span>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleCopy(prov.numeroDocumento!, `doc-${prov.id}`)}
                                                                    className="p-1 rounded text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
                                                                    title="Copiar documento"
                                                                    aria-label="Copiar documento"
                                                                >
                                                                    {isCopiedDoc ? (
                                                                        <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                                    ) : (
                                                                        <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                                    )}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <span className="text-stone-500 text-xs italic">
                                                            Sin documento
                                                        </span>
                                                    )}
                                                </td>

                                                {/* 3. Contacto Directo */}
                                                <td className="py-3 px-4 align-top">
                                                    <div className="space-y-1 min-w-[170px]">
                                                        {prov.telefono ? (
                                                            <div className="flex items-center gap-1.5 text-xs text-stone-300">
                                                                <PhoneIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                                                <a
                                                                    href={`tel:${prov.telefono}`}
                                                                    className="font-mono hover:text-white transition-colors"
                                                                >
                                                                    {prov.telefono}
                                                                </a>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleCopy(prov.telefono!, `tel-${prov.id}`)}
                                                                    className="p-0.5 rounded text-stone-500 hover:text-stone-300 transition-colors cursor-pointer"
                                                                    title="Copiar teléfono"
                                                                    aria-label="Copiar teléfono"
                                                                >
                                                                    {isCopiedTel ? (
                                                                        <CheckIcon className="w-3 h-3 text-emerald-400" />
                                                                    ) : (
                                                                        <DocumentDuplicateIcon className="w-3 h-3" />
                                                                    )}
                                                                </button>
                                                            </div>
                                                        ) : null}

                                                        {prov.email ? (
                                                            <div className="flex items-center gap-1.5 text-xs text-stone-400">
                                                                <EnvelopeIcon className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                                                                <a
                                                                    href={`mailto:${prov.email}`}
                                                                    className="hover:text-stone-200 transition-colors truncate max-w-[180px]"
                                                                >
                                                                    {prov.email}
                                                                </a>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleCopy(prov.email!, `mail-${prov.id}`)}
                                                                    className="p-0.5 rounded text-stone-500 hover:text-stone-300 transition-colors cursor-pointer shrink-0"
                                                                    title="Copiar correo"
                                                                    aria-label="Copiar correo"
                                                                >
                                                                    {isCopiedMail ? (
                                                                        <CheckIcon className="w-3 h-3 text-emerald-400" />
                                                                    ) : (
                                                                        <DocumentDuplicateIcon className="w-3 h-3" />
                                                                    )}
                                                                </button>
                                                            </div>
                                                        ) : null}

                                                        {!prov.telefono && !prov.email && (
                                                            <span className="text-stone-500 text-xs italic">
                                                                Sin contacto
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* 4. Dirección */}
                                                <td className="py-3 px-4 align-top">
                                                    {prov.direccion ? (
                                                        <div className="flex items-start gap-1.5 text-stone-300 max-w-xs">
                                                            <MapPinIcon className="w-3.5 h-3.5 text-stone-500 shrink-0 mt-0.5" />
                                                            <span className="text-xs truncate" title={prov.direccion}>
                                                                {prov.direccion}
                                                            </span>
                                                        </div>
                                                    ) : (
                                                        <span className="text-stone-500 text-xs italic">
                                                            Sin dirección
                                                        </span>
                                                    )}
                                                </td>

                                                {/* 5. Estado */}
                                                <td className="py-3 px-4 align-top">
                                                    {prov.activo ? (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/60">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                                            Activo
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium bg-stone-900 text-stone-400 border border-stone-800">
                                                            <span className="w-1.5 h-1.5 rounded-full bg-stone-500"></span>
                                                            Inactivo
                                                        </span>
                                                    )}
                                                </td>

                                                {/* 6. Acciones */}
                                                <td className="py-3 px-4 align-top text-right">
                                                    <div className="inline-flex items-center gap-1 justify-end">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleInspect(prov)}
                                                            className="p-1.5 rounded-md border border-stone-800 bg-stone-900 text-stone-300 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
                                                            title="Ver expediente"
                                                            aria-label="Ver expediente"
                                                        >
                                                            <EyeIcon className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleEdit(prov)}
                                                            className="p-1.5 rounded-md border border-stone-800 bg-stone-900 text-stone-300 hover:text-white hover:bg-stone-800 transition-colors cursor-pointer"
                                                            title="Editar proveedor"
                                                            aria-label="Editar proveedor"
                                                        >
                                                            <PencilSquareIcon className="w-4 h-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(prov)}
                                                            className="p-1.5 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-rose-400 hover:bg-stone-800 transition-colors cursor-pointer"
                                                            title="Eliminar proveedor"
                                                            aria-label="Eliminar proveedor"
                                                        >
                                                            <TrashIcon className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination Bar */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-stone-800 bg-stone-950/70 text-xs text-stone-400">
                        <div className="flex items-center gap-2">
                            <span>Filas por página:</span>
                            <select
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="bg-stone-900 border border-stone-800 rounded px-2 py-1 text-stone-200 text-xs focus:outline-hidden cursor-pointer"
                            >
                                <option value={6}>6</option>
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                            <span className="tabular-nums ml-2">
                                {filteredAndSortedItems.length > 0
                                    ? `${(safePage - 1) * rowsPerPage + 1} - ${Math.min(
                                          safePage * rowsPerPage,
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
                                    className="p-1 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeftIcon className="w-4 h-4" />
                                </button>

                                <div className="flex items-center gap-1 px-1 text-xs tabular-nums font-mono text-stone-300">
                                    <span>{safePage}</span>
                                    <span className="text-stone-600">/</span>
                                    <span>{totalPages}</span>
                                </div>

                                <button
                                    type="button"
                                    disabled={safePage === totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="p-1 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    aria-label="Página siguiente"
                                >
                                    <ChevronRightIcon className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                /* Grid / Cards Alternative View */
                <div className="space-y-4">
                    {paginatedItems.length === 0 ? (
                        <div className="rounded-xl border border-stone-800 bg-stone-900/60 p-12 text-center text-stone-400 space-y-2">
                            <BuildingStorefrontIcon className="w-9 h-9 mx-auto text-stone-600 stroke-1" />
                            <p className="text-sm font-semibold text-stone-200">
                                No se encontraron proveedores
                            </p>
                            <p className="text-xs text-stone-500 max-w-sm mx-auto">
                                No hay empresas proveedoras registradas que coincidan con la búsqueda.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {paginatedItems.map((prov) => {
                                const docType = getDocTypeName(prov.tipoDocumentoId);
                                return (
                                    <div
                                        key={prov.id}
                                        className="bg-stone-900/80 border border-stone-800 p-4 rounded-xl flex flex-col justify-between hover:border-stone-700 transition-colors space-y-3"
                                    >
                                        <div className="space-y-3">
                                            {/* Card Top */}
                                            <div className="flex items-start justify-between gap-2.5">
                                                <div className="flex items-center gap-2.5 min-w-0">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-stone-800 border border-stone-700 text-stone-200 font-mono text-sm font-semibold">
                                                        {(prov.nombre || 'P').charAt(0).toUpperCase()}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <h3 className="font-semibold text-stone-100 text-sm truncate">
                                                            {prov.nombre}
                                                        </h3>
                                                        <span className="font-mono text-[10px] text-stone-500">
                                                            ID: #{prov.id.slice(0, 8)}
                                                        </span>
                                                    </div>
                                                </div>

                                                {prov.activo ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 shrink-0">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                                        Activo
                                                    </span>
                                                ) : (
                                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-stone-950 text-stone-400 border border-stone-800 shrink-0">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-stone-500"></span>
                                                        Inactivo
                                                    </span>
                                                )}
                                            </div>

                                            {/* Card Details Box */}
                                            <div className="p-2.5 rounded-lg bg-stone-950/70 border border-stone-800/80 space-y-2 text-xs">
                                                {prov.numeroDocumento ? (
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-[11px] text-stone-400 font-mono uppercase">
                                                            {docType}:
                                                        </span>
                                                        <span className="font-mono text-stone-200 tabular-nums">
                                                            {prov.numeroDocumento}
                                                        </span>
                                                    </div>
                                                ) : null}

                                                {prov.telefono ? (
                                                    <div className="flex items-center justify-between border-t border-stone-800/50 pt-1.5">
                                                        <span className="text-[11px] text-stone-400">Teléfono:</span>
                                                        <a
                                                            href={`tel:${prov.telefono}`}
                                                            className="text-stone-300 hover:text-white font-mono"
                                                        >
                                                            {prov.telefono}
                                                        </a>
                                                    </div>
                                                ) : null}

                                                {prov.email ? (
                                                    <div className="flex items-center justify-between border-t border-stone-800/50 pt-1.5">
                                                        <span className="text-[11px] text-stone-400">Correo:</span>
                                                        <a
                                                            href={`mailto:${prov.email}`}
                                                            className="text-stone-300 hover:text-white truncate max-w-[150px]"
                                                        >
                                                            {prov.email}
                                                        </a>
                                                    </div>
                                                ) : null}

                                                {prov.direccion ? (
                                                    <div className="border-t border-stone-800/50 pt-1.5 text-stone-400 flex items-start gap-1 text-[11px] truncate">
                                                        <MapPinIcon className="w-3 h-3 text-stone-500 shrink-0 mt-0.5" />
                                                        <span className="truncate">{prov.direccion}</span>
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>

                                        {/* Card Actions Bottom */}
                                        <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleInspect(prov)}
                                                className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                                            >
                                                <EyeIcon className="w-3.5 h-3.5" />
                                                <span>Expediente</span>
                                            </button>

                                            <div className="flex items-center gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => handleEdit(prov)}
                                                    className="p-1 rounded border border-stone-800 bg-stone-900 text-stone-300 hover:text-white transition-colors cursor-pointer"
                                                    title="Editar"
                                                    aria-label="Editar proveedor"
                                                >
                                                    <PencilSquareIcon className="w-3.5 h-3.5" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDelete(prov)}
                                                    className="p-1 rounded border border-stone-800 bg-stone-900 text-stone-400 hover:text-rose-400 transition-colors cursor-pointer"
                                                    title="Eliminar"
                                                    aria-label="Eliminar proveedor"
                                                >
                                                    <TrashIcon className="w-3.5 h-3.5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Pagination Bar for Grid */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 rounded-xl border border-stone-800 bg-stone-900/60 text-xs text-stone-400">
                        <div className="flex items-center gap-2">
                            <span>Filas por página:</span>
                            <select
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="bg-stone-900 border border-stone-800 rounded px-2 py-1 text-stone-200 text-xs focus:outline-hidden cursor-pointer"
                            >
                                <option value={6}>6</option>
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                            <span className="tabular-nums ml-2">
                                {filteredAndSortedItems.length > 0
                                    ? `${(safePage - 1) * rowsPerPage + 1} - ${Math.min(
                                          safePage * rowsPerPage,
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
                                    className="p-1 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeftIcon className="w-4 h-4" />
                                </button>

                                <div className="flex items-center gap-1 px-1 text-xs tabular-nums font-mono text-stone-300">
                                    <span>{safePage}</span>
                                    <span className="text-stone-600">/</span>
                                    <span>{totalPages}</span>
                                </div>

                                <button
                                    type="button"
                                    disabled={safePage === totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="p-1 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
                                    aria-label="Página siguiente"
                                >
                                    <ChevronRightIcon className="w-4 h-4" />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* 5. Detailed Supplier Dossier Modal (Expediente del Proveedor) */}
            <Dialog
                open={isInspectionOpen}
                onClose={() => setIsInspectionOpen(false)}
                className="relative z-50"
            >
                <div className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity" />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel className="w-full max-w-xl transform overflow-hidden rounded-xl bg-stone-950 border border-stone-800 p-5 sm:p-6 text-left align-middle shadow-2xl transition-all">
                        {inspectedProveedor && (() => {
                            const p = inspectedProveedor;
                            const docType = getDocTypeName(p.tipoDocumentoId);
                            const cleanPhone = (p.telefono || '').replace(/\D/g, '');

                            return (
                                <div className="space-y-5">
                                    {/* Dialog Header */}
                                    <div className="flex items-start justify-between pb-4 border-b border-stone-800">
                                        <div className="min-w-0 pr-4">
                                            <div className="flex items-center gap-2 text-xs mb-1.5">
                                                <span
                                                    className={cn(
                                                        'px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border',
                                                        p.activo
                                                            ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800/80'
                                                            : 'bg-stone-900 text-stone-400 border-stone-800'
                                                    )}
                                                >
                                                    {p.activo ? 'Proveedor Activo' : 'Inactivo en Catálogo'}
                                                </span>
                                                <span className="font-mono text-stone-500 text-[11px]">
                                                    ID: #{p.id.slice(0, 8)}
                                                </span>
                                            </div>

                                            <DialogTitle as="h2" className="text-xl font-bold text-stone-100 tracking-tight truncate">
                                                {p.nombre}
                                            </DialogTitle>
                                            {p.razonSocial && p.razonSocial !== p.nombre ? (
                                                <p className="text-xs text-stone-400 mt-0.5 truncate">
                                                    {p.razonSocial}
                                                </p>
                                            ) : null}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setIsInspectionOpen(false)}
                                            className="p-1 rounded-md text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
                                            aria-label="Cerrar modal"
                                        >
                                            <XMarkIcon className="w-5 h-5" />
                                        </button>
                                    </div>

                                    {/* 3 Hairline Columns Summary */}
                                    <div className="grid grid-cols-3 gap-px bg-white/10 rounded-lg overflow-hidden border border-white/10 text-xs">
                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                                                Operatividad
                                            </span>
                                            <span className={cn(
                                                'text-sm sm:text-base font-bold mt-1',
                                                p.activo ? 'text-emerald-400' : 'text-stone-400'
                                            )}>
                                                {p.activo ? 'Habilitado' : 'En pausa'}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1">
                                                Órdenes de compra
                                            </span>
                                        </div>

                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                                                Identificación
                                            </span>
                                            <span className="text-sm sm:text-base font-bold text-white mt-1 font-mono">
                                                {docType}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1">
                                                Documento fiscal
                                            </span>
                                        </div>

                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                                                Canales
                                            </span>
                                            <span className="text-sm sm:text-base font-bold text-stone-100 mt-1">
                                                {p.telefono && p.email
                                                    ? 'Tel. y Correo'
                                                    : p.telefono
                                                        ? 'Solo Teléfono'
                                                        : p.email
                                                            ? 'Solo Correo'
                                                            : 'Sin registrar'}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1">
                                                Contacto directo
                                            </span>
                                        </div>
                                    </div>

                                    {/* Detailed Contact Breakdown */}
                                    <div className="rounded-lg border border-stone-800 bg-stone-900/60 p-4 space-y-3.5 text-xs">
                                        <h3 className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                                            Ficha de información comercial
                                        </h3>

                                        {/* Fiscal Document */}
                                        <div className="flex items-center justify-between pb-2.5 border-b border-stone-800/60">
                                            <div className="flex items-center gap-2 text-stone-400">
                                                <IdentificationIcon className="w-4 h-4 text-stone-500 shrink-0" />
                                                <span>Número de {docType}:</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono text-stone-100 font-semibold tabular-nums">
                                                    {p.numeroDocumento || 'No especificado'}
                                                </span>
                                                {p.numeroDocumento && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(p.numeroDocumento!, 'dossier-doc')}
                                                        className="p-1 rounded text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                                                        title="Copiar documento"
                                                    >
                                                        {copiedKey === 'dossier-doc' ? (
                                                            <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        {/* Phone & WhatsApp */}
                                        <div className="flex items-center justify-between pb-2.5 border-b border-stone-800/60">
                                            <div className="flex items-center gap-2 text-stone-400">
                                                <PhoneIcon className="w-4 h-4 text-stone-500 shrink-0" />
                                                <span>Teléfono / WhatsApp:</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {p.telefono ? (
                                                    <>
                                                        <a
                                                            href={`tel:${p.telefono}`}
                                                            className="font-mono text-stone-100 font-semibold hover:underline"
                                                        >
                                                            {p.telefono}
                                                        </a>
                                                        {cleanPhone.length >= 7 && (
                                                            <a
                                                                href={`https://wa.me/${cleanPhone.startsWith('51') ? cleanPhone : '51' + cleanPhone}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/70 border border-emerald-800/60 text-emerald-400 hover:text-emerald-300 text-[10px] font-semibold transition-colors"
                                                            >
                                                                <ChatBubbleLeftRightIcon className="w-3 h-3" />
                                                                <span>WhatsApp</span>
                                                            </a>
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopy(p.telefono!, 'dossier-tel')}
                                                            className="p-1 rounded text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                                                            title="Copiar teléfono"
                                                        >
                                                            {copiedKey === 'dossier-tel' ? (
                                                                <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                            ) : (
                                                                <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                            )}
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="text-stone-500 italic">No registrado</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Email */}
                                        <div className="flex items-center justify-between pb-2.5 border-b border-stone-800/60">
                                            <div className="flex items-center gap-2 text-stone-400">
                                                <EnvelopeIcon className="w-4 h-4 text-stone-500 shrink-0" />
                                                <span>Correo de compras:</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {p.email ? (
                                                    <>
                                                        <a
                                                            href={`mailto:${p.email}`}
                                                            className="text-stone-100 font-medium hover:underline truncate max-w-[220px]"
                                                        >
                                                            {p.email}
                                                        </a>
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopy(p.email!, 'dossier-email')}
                                                            className="p-1 rounded text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
                                                            title="Copiar correo"
                                                        >
                                                            {copiedKey === 'dossier-email' ? (
                                                                <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                            ) : (
                                                                <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                            )}
                                                        </button>
                                                    </>
                                                ) : (
                                                    <span className="text-stone-500 italic">No registrado</span>
                                                )}
                                            </div>
                                        </div>

                                        {/* Address */}
                                        <div className="space-y-1">
                                            <div className="flex items-center gap-2 text-stone-400">
                                                <MapPinIcon className="w-4 h-4 text-stone-500 shrink-0" />
                                                <span>Dirección fiscal / Almacén:</span>
                                            </div>
                                            <div className="p-2 rounded bg-stone-950 border border-stone-800/80 text-stone-200 flex items-start justify-between gap-2">
                                                <span className="leading-relaxed">
                                                    {p.direccion || 'Sin dirección física registrada en la ficha del proveedor.'}
                                                </span>
                                                {p.direccion && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(p.direccion!, 'dossier-dir')}
                                                        className="p-1 rounded text-stone-400 hover:text-stone-200 transition-colors cursor-pointer shrink-0"
                                                        title="Copiar dirección"
                                                    >
                                                        {copiedKey === 'dossier-dir' ? (
                                                            <CheckIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Modal Footer Actions */}
                                    <div className="pt-2 flex items-center justify-between gap-3">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setIsInspectionOpen(false);
                                                handleEdit(p);
                                            }}
                                            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-200 hover:text-white text-xs font-medium transition-colors cursor-pointer"
                                        >
                                            <PencilSquareIcon className="w-3.5 h-3.5" />
                                            <span>Editar este proveedor</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setIsInspectionOpen(false)}
                                            className="inline-flex items-center justify-center h-9 px-4 rounded-lg bg-stone-100 hover:bg-white text-stone-950 text-xs font-semibold transition-colors cursor-pointer"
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

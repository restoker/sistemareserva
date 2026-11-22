'use client';

import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { cn } from '@heroui/react';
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
    ChevronDownIcon,
    ClipboardDocumentCheckIcon,
    DocumentDuplicateIcon,
    EyeIcon,
    FunnelIcon,
    MagnifyingGlassIcon,
    PhoneIcon,
    UserIcon,
    XMarkIcon,
    CheckCircleIcon,
    ShoppingBagIcon,
    ArrowPathIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import formatPrice from '@/lib/format-price';

export interface HuespedEstadia {
    nombreCompleto: string;
    numeroDocumento: string;
    email: string | null;
    telefono?: string | null;
}

export interface HabitacionEstadia {
    id: string;
    numero: number;
    nombre?: string | null;
    precio?: number;
    tipoHabitacion?: {
        nombre: string;
    } | null;
}

export interface AdicionalEstadia {
    id: string;
    observacion: string;
    cantidad: number;
    precio: number;
    total: number | null;
    isPaid?: boolean | null;
    createdAt?: Date | string | null;
    producto?: {
        nombre: string;
    } | null;
}

export interface AlquilerPorCobrarItem {
    id: string;
    fechaEntrada: Date | string;
    fechaSalida: Date | string;
    adelanto: number | null;
    pago: number;
    precioAcordado: number;
    estadoPago: string;
    checkOut: boolean | null;
    numeroPersonas?: number | null;
    observation?: string | null;
    huespedes?: HuespedEstadia[];
    habitacion?: HabitacionEstadia | null;
    adicionales?: AdicionalEstadia[];
}

interface TablaEstadiasProps {
    alquileresPorCobrar?: AlquilerPorCobrarItem[];
    alquileres?: AlquilerPorCobrarItem[];
}

type PrioridadFilter = 'all' | 'critica' | 'moderada' | 'menor';
type OrdenamientoKey = 'saldo-desc' | 'saldo-asc' | 'fecha-desc' | 'fecha-asc';

// Monto de un adicional: prioriza total persistido, fallback a cantidad x precio
const getAdicionalTotal = (a: AdicionalEstadia) =>
    Number(a.total ?? Number(a.cantidad || 0) * Number(a.precio || 0)) || 0;

const getAdicionalNombre = (a: AdicionalEstadia) =>
    a.producto?.nombre || a.observacion || 'Consumo adicional';

// Centraliza cálculo contable
function calcularMontos(item: AlquilerPorCobrarItem) {
    const costoHospedaje = Number(item.pago || item.precioAcordado || 0);
    const adelanto = Number(item.adelanto || 0);
    const adicionales = (item.adicionales ?? []).filter((a) => !a.isPaid);
    const totalAdicionales = adicionales.reduce((acc, a) => acc + getAdicionalTotal(a), 0);
    const saldoHospedaje = Math.max(0, costoHospedaje - adelanto);
    const saldo = saldoHospedaje + totalAdicionales;

    return {
        costoHospedaje,
        adelanto,
        adicionales,
        totalAdicionales,
        saldoHospedaje,
        saldo,
        totalGeneral: costoHospedaje + totalAdicionales,
    };
}

export default function TablaEstadias({
    alquileresPorCobrar,
    alquileres,
}: TablaEstadiasProps) {
    const rawData = useMemo(() => {
        return alquileresPorCobrar ?? alquileres ?? [];
    }, [alquileresPorCobrar, alquileres]);

    // Filters and search state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPrioridad, setSelectedPrioridad] = useState<PrioridadFilter>('all');
    const [selectedOrden, setSelectedOrden] = useState<OrdenamientoKey>('saldo-desc');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);

    // Modal inspection state
    const [isOpen, setIsOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<AlquilerPorCobrarItem | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    // Format helpers
    const formatDate = useCallback((date: Date | string | null | undefined) => {
        if (!date) return '-';
        try {
            const d = new Date(date);
            return format(d, "dd MMM yyyy, HH:mm", { locale: es });
        } catch {
            return String(date);
        }
    }, []);

    const formatNoches = useCallback((entrada: Date | string, salida: Date | string) => {
        try {
            const d1 = new Date(entrada);
            const d2 = new Date(salida);
            const diffDays = Math.round(Math.abs(d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24));
            return Math.max(1, diffDays);
        } catch {
            return 1;
        }
    }, []);

    // Operational Metrics
    const stats = useMemo(() => {
        const totalCasos = rawData.length;
        let totalDeudaAcumulada = 0;
        let totalAdelantosRegistrados = 0;
        let casosCriticos = 0; // Deuda >= 200
        let casosModerados = 0; // Deuda 50 - 200
        let casosMenores = 0; // Deuda < 50
        let totalAdicionalesPendientes = 0;
        let cantidadAdicionales = 0;

        rawData.forEach((item) => {
            const { adelanto, saldo, totalAdicionales, adicionales } = calcularMontos(item);
            totalDeudaAcumulada += saldo;
            totalAdelantosRegistrados += adelanto;
            totalAdicionalesPendientes += totalAdicionales;
            cantidadAdicionales += adicionales.length;

            if (saldo >= 200) casosCriticos += 1;
            else if (saldo >= 50) casosModerados += 1;
            else casosMenores += 1;
        });

        const promedioDeuda = totalCasos > 0 ? totalDeudaAcumulada / totalCasos : 0;

        return {
            totalCasos,
            totalDeudaAcumulada,
            totalAdelantosRegistrados,
            promedioDeuda,
            casosCriticos,
            casosModerados,
            casosMenores,
            totalAdicionalesPendientes,
            cantidadAdicionales,
        };
    }, [rawData]);

    // Filtering and sorting logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...rawData];

        // Search query filter
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            result = result.filter((item) => {
                const huesped = item.huespedes?.[0];
                const nombre = (huesped?.nombreCompleto || '').toLowerCase();
                const doc = (huesped?.numeroDocumento || '').toLowerCase();
                const roomNum = item.habitacion?.numero ? String(item.habitacion.numero) : '';
                const stayId = item.id.toLowerCase();
                const adicionalesTxt = (item.adicionales ?? [])
                    .map((a) => getAdicionalNombre(a).toLowerCase())
                    .join(' ');

                return (
                    nombre.includes(q) ||
                    doc.includes(q) ||
                    roomNum.includes(q) ||
                    stayId.includes(q) ||
                    adicionalesTxt.includes(q)
                );
            });
        }

        // Priority filter
        if (selectedPrioridad !== 'all') {
            result = result.filter((item) => {
                const { saldo } = calcularMontos(item);
                if (selectedPrioridad === 'critica') return saldo >= 200;
                if (selectedPrioridad === 'moderada') return saldo >= 50 && saldo < 200;
                if (selectedPrioridad === 'menor') return saldo < 50;
                return true;
            });
        }

        // Sorting
        result.sort((a, b) => {
            const saldoA = calcularMontos(a).saldo;
            const saldoB = calcularMontos(b).saldo;
            const fechaA = new Date(a.fechaSalida).getTime();
            const fechaB = new Date(b.fechaSalida).getTime();

            if (selectedOrden === 'saldo-desc') return saldoB - saldoA;
            if (selectedOrden === 'saldo-asc') return saldoA - saldoB;
            if (selectedOrden === 'fecha-desc') return fechaB - fechaA;
            if (selectedOrden === 'fecha-asc') return fechaA - fechaB;
            return 0;
        });

        return result;
    }, [rawData, searchQuery, selectedPrioridad, selectedOrden]);

    // Pagination calculations
    const totalPages = Math.ceil(filteredAndSortedItems.length / rowsPerPage) || 1;

    useEffect(() => {
        if (page > totalPages) {
            setPage(1);
        }
    }, [page, totalPages]);

    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filteredAndSortedItems.slice(start, start + rowsPerPage);
    }, [filteredAndSortedItems, page, rowsPerPage]);

    // Modal inspection handler
    const handleInspect = useCallback((item: AlquilerPorCobrarItem) => {
        setSelectedItem(item);
        setIsOpen(true);
    }, []);

    // Copy to clipboard helper
    const handleCopy = useCallback((text: string, fieldKey: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(fieldKey);
        setTimeout(() => setCopiedField(null), 2000);
    }, []);

    // Generate polite WhatsApp reminder text
    const handleCopyWhatsAppMessage = useCallback((item: AlquilerPorCobrarItem) => {
        const huesped = item.huespedes?.[0]?.nombreCompleto || 'Estimado(a) huésped';
        const hab = item.habitacion?.numero ? `Habitación ${item.habitacion.numero}` : 'su habitación';
        const { saldo, adicionales, totalAdicionales } = calcularMontos(item);

        const detalleAdicionales = adicionales.length
            ? ` Este saldo incluye consumos adicionales por ${formatPrice(totalAdicionales)} (${adicionales
                .map((a) => `${a.cantidad}x ${getAdicionalNombre(a)}`)
                .join(', ')}).`
            : '';

        const mensaje = `Estimado(a) ${huesped}, le saludamos cordialmente de Recepción del Hotel Sol del Oriente. Le recordamos que tras su checkout de ${hab}, mantiene un saldo pendiente de ${formatPrice(saldo)}.${detalleAdicionales} Por favor contáctenos para regularizar el comprobante de pago correspondiente. ¡Muchas gracias por su preferencia!`;

        navigator.clipboard.writeText(mensaje);
        setCopiedField('whatsapp-' + item.id);
        setTimeout(() => setCopiedField(null), 2500);
    }, []);

    const hasActiveFilters = searchQuery !== '' || selectedPrioridad !== 'all' || selectedOrden !== 'saldo-desc';

    const resetFilters = () => {
        setSearchQuery('');
        setSelectedPrioridad('all');
        setSelectedOrden('saldo-desc');
        setPage(1);
    };

    const filterMenuButtonClass = (isActive?: boolean) =>
        cn(
            'h-9 border bg-white hover:bg-zinc-50 font-medium text-xs rounded-md px-3 transition-colors inline-flex items-center gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 cursor-pointer',
            isActive
                ? 'border-zinc-900 text-zinc-950'
                : 'border-zinc-300 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950'
        );

    return (
        <div className="light-form w-full space-y-6 pb-8">
            {/* 1. Header: Page Title and Scope */}
            <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 pb-5">
                <div className="min-w-0">
                    <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
                        Alquileres por Cobrar
                    </h1>
                    <p className="mt-1 text-sm text-zinc-600 max-w-2xl">
                        Control y regularización de huéspedes con check-out completado que mantienen saldo o consumos adicionales pendientes.
                    </p>
                </div>

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 transition-colors shrink-0 self-start sm:self-end cursor-pointer"
                    >
                        <ArrowPathIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                        <span>Restablecer filtros</span>
                    </button>
                )}
            </header>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-zinc-200 rounded-lg overflow-hidden border border-zinc-200">
                {/* Metric 1: Lead Answer Figure (Deuda Total) */}
                <button
                    type="button"
                    aria-pressed={selectedPrioridad === 'all'}
                    onClick={() => {
                        setSelectedPrioridad('all');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left flex flex-col justify-between border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        selectedPrioridad === 'all'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium',
                            selectedPrioridad === 'all' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Total por cobrar
                    </span>
                    <div className="mt-2">
                        <span className="text-2xl sm:text-3xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                            {formatPrice(stats.totalDeudaAcumulada)}
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        <span className="font-medium text-zinc-950">{stats.totalCasos}</span>{' '}
                        {stats.totalCasos === 1 ? 'estadía pendiente' : 'estadías pendientes'}
                    </p>
                </button>

                {/* Metric 2: Consumos adicionales sin pagar */}
                <div className="bg-zinc-50/70 p-4 sm:p-5 flex flex-col justify-between border-b-2 border-b-transparent">
                    <span className="text-xs font-medium text-zinc-600">Consumos adicionales</span>
                    <div className="mt-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                            {formatPrice(stats.totalAdicionalesPendientes)}
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600 tabular-nums">
                        <span className="font-medium text-zinc-950">{stats.cantidadAdicionales}</span>{' '}
                        {stats.cantidadAdicionales === 1 ? 'ítem sin pagar' : 'ítems sin pagar'}
                    </p>
                </div>

                {/* Metric 3: Ticket Promedio */}
                <div className="bg-zinc-50/70 p-4 sm:p-5 flex flex-col justify-between border-b-2 border-b-transparent">
                    <span className="text-xs font-medium text-zinc-600">Saldo promedio</span>
                    <div className="mt-2">
                        <span className="text-xl sm:text-2xl font-semibold text-zinc-950 tracking-tight tabular-nums block">
                            {formatPrice(stats.promedioDeuda)}
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600">
                        Deuda media por cuenta de salida
                    </p>
                </div>

                {/* Metric 4: Casos Críticos (Interactive Quick Filter) */}
                <button
                    type="button"
                    aria-pressed={selectedPrioridad === 'critica'}
                    onClick={() => {
                        setSelectedPrioridad(selectedPrioridad === 'critica' ? 'all' : 'critica');
                        setPage(1);
                    }}
                    className={cn(
                        'p-4 sm:p-5 text-left flex flex-col justify-between border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-zinc-900',
                        selectedPrioridad === 'critica'
                            ? 'bg-white border-b-zinc-950'
                            : 'bg-zinc-50/70 hover:bg-white border-b-transparent'
                    )}
                >
                    <span
                        className={cn(
                            'text-xs font-medium',
                            selectedPrioridad === 'critica' ? 'text-zinc-950' : 'text-zinc-600'
                        )}
                    >
                        Alta prioridad (≥ S/200)
                    </span>
                    <div className="mt-2 flex items-baseline gap-1.5">
                        <span
                            className={cn(
                                'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums',
                                stats.casosCriticos > 0 ? 'text-rose-700' : 'text-zinc-950'
                            )}
                        >
                            {stats.casosCriticos}
                        </span>
                        <span className="text-xs text-zinc-600">
                            {stats.casosCriticos === 1 ? 'caso' : 'casos'}
                        </span>
                    </div>
                    <p className="mt-3 text-xs text-zinc-600">
                        {stats.casosCriticos > 0 ? 'Gestión de cobro prioritaria' : 'Sin deudas críticas'}
                    </p>
                </button>
            </div>

            {/* 3. Search & Compound Filters Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Search Bar */}
                <div className="relative flex-1 min-w-60 max-w-md">
                    <MagnifyingGlassIcon
                        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 size-4 text-zinc-500"
                        aria-hidden="true"
                    />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        aria-label="Buscar por huésped, documento, habitación o consumo"
                        placeholder="Buscar huésped, documento o habitación..."
                        className="w-full h-9 pl-9 pr-8 bg-white border border-zinc-300 hover:border-zinc-400 focus:border-zinc-900 focus:ring-1 focus:ring-zinc-900 rounded-md text-sm text-zinc-950 placeholder:text-zinc-500 focus:outline-none transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setPage(1);
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-zinc-500 hover:text-zinc-950 transition-colors cursor-pointer"
                            aria-label="Limpiar búsqueda"
                        >
                            <XMarkIcon className="size-4" aria-hidden="true" />
                        </button>
                    )}
                </div>

                {/* Filter Controls */}
                <div className="flex flex-wrap items-center gap-2">
                    {/* Priority Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className={filterMenuButtonClass(selectedPrioridad !== 'all')}
                            aria-label="Filtrar por prioridad"
                        >
                            <FunnelIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                            <span>
                                {selectedPrioridad === 'all'
                                    ? 'Todas las deudas'
                                    : selectedPrioridad === 'critica'
                                        ? 'Alta prioridad (≥ S/200)'
                                        : selectedPrioridad === 'moderada'
                                            ? 'Moderada (S/50 - S/200)'
                                            : 'Menor (< S/50)'}
                            </span>
                            <ChevronDownIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[220px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                        >
                            {[
                                { id: 'all', label: `Todas las deudas (${stats.totalCasos})` },
                                { id: 'critica', label: `Alta prioridad ≥ S/200 (${stats.casosCriticos})` },
                                { id: 'moderada', label: `Moderada S/50 - S/200 (${stats.casosModerados})` },
                                { id: 'menor', label: `Menor < S/50 (${stats.casosMenores})` },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedPrioridad(opt.id as PrioridadFilter);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer tabular-nums',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                selectedPrioridad === opt.id && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedPrioridad === opt.id && (
                                                <CheckCircleIcon className="size-4 text-zinc-950 shrink-0" aria-hidden="true" />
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
                            className={filterMenuButtonClass(selectedOrden !== 'saldo-desc')}
                            aria-label="Criterio de ordenación"
                        >
                            <span>
                                {selectedOrden === 'saldo-desc'
                                    ? 'Mayor saldo primero'
                                    : selectedOrden === 'saldo-asc'
                                        ? 'Menor saldo primero'
                                        : selectedOrden === 'fecha-desc'
                                            ? 'Check-out más reciente'
                                            : 'Check-out más antiguo'}
                            </span>
                            <ChevronDownIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[210px] rounded-lg bg-white border border-zinc-200 p-1 shadow-lg transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-none" // taste-skill-ignore
                        >
                            {[
                                { id: 'saldo-desc', label: 'Mayor saldo primero' },
                                { id: 'saldo-asc', label: 'Menor saldo primero' },
                                { id: 'fecha-desc', label: 'Check-out más reciente' },
                                { id: 'fecha-asc', label: 'Check-out más antiguo' },
                            ].map((opt) => (
                                <MenuItem key={opt.id}>
                                    {({ focus }) => (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedOrden(opt.id as OrdenamientoKey);
                                                setPage(1);
                                            }}
                                            className={cn(
                                                'w-full text-left flex items-center justify-between px-2.5 py-2 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-zinc-100 text-zinc-950' : 'text-zinc-700',
                                                selectedOrden === opt.id && 'font-semibold text-zinc-950'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedOrden === opt.id && (
                                                <CheckCircleIcon className="size-4 text-zinc-950 shrink-0" aria-hidden="true" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Count Readout */}
                    <span className="px-1.5 text-xs text-zinc-600 tabular-nums">
                        {filteredAndSortedItems.length} {filteredAndSortedItems.length === 1 ? 'registro' : 'registros'}
                    </span>
                </div>
            </div>

            {/* 4. Main Operational Data Table & Mobile List */}
            <section className="rounded-lg border border-zinc-200 bg-white overflow-hidden">
                {paginatedItems.length === 0 ? (
                    <div className="py-14 px-6 text-center space-y-2">
                        <ClipboardDocumentCheckIcon className="size-7 mx-auto text-zinc-400" aria-hidden="true" />
                        <p className="text-sm font-semibold text-zinc-950">
                            No hay liquidaciones pendientes
                        </p>
                        <p className="text-xs text-zinc-600 max-w-sm mx-auto">
                            Todos los huéspedes con check-out registrado están al día con sus pagos o no coinciden con los filtros aplicados.
                        </p>
                        {hasActiveFilters && (
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="mt-2 inline-flex h-8 items-center gap-1.5 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-900 text-xs font-medium transition-colors cursor-pointer"
                            >
                                <ArrowPathIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                <span>Restablecer filtros</span>
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Mobile Compact List (< lg) */}
                        <ul className="divide-y divide-zinc-200 lg:hidden">
                            {paginatedItems.map((item) => {
                                const huesped = item.huespedes?.[0];
                                const habitacion = item.habitacion;
                                const { adicionales, saldo } = calcularMontos(item);
                                const noches = formatNoches(item.fechaEntrada, item.fechaSalida);
                                const esCritico = saldo >= 200;

                                return (
                                    <li key={item.id} className="p-4 space-y-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-sm font-semibold text-zinc-950 tabular-nums">
                                                        Hab. {habitacion?.numero ?? 'N/D'}
                                                    </span>
                                                    <span
                                                        className={cn(
                                                            'inline-flex flex-none whitespace-nowrap items-center px-2 py-0.5 rounded text-xs font-medium border',
                                                            esCritico
                                                                ? 'bg-rose-50 text-rose-950 border-rose-200'
                                                                : 'bg-amber-50 text-amber-900 border-amber-200'
                                                        )}
                                                    >
                                                        {esCritico ? 'Alta prioridad' : 'Pendiente'}
                                                    </span>
                                                </div>
                                                <p className="text-sm font-medium text-zinc-900 truncate mt-1">
                                                    {huesped?.nombreCompleto || 'Sin registrar'}
                                                </p>
                                                <p className="text-xs text-zinc-600 tabular-nums mt-0.5">
                                                    {formatDate(item.fechaSalida)} · {noches} {noches === 1 ? 'noche' : 'noches'}
                                                    {adicionales.length > 0 ? ` · ${adicionales.length} extras` : ''}
                                                </p>
                                            </div>

                                            <div className="text-right shrink-0">
                                                <span
                                                    className={cn(
                                                        'text-base font-semibold tabular-nums block',
                                                        esCritico ? 'text-rose-800' : 'text-zinc-950'
                                                    )}
                                                >
                                                    {formatPrice(saldo)}
                                                </span>
                                                <span className="text-xs text-zinc-600">Saldo</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-end gap-1.5 pt-1">
                                            <button
                                                type="button"
                                                onClick={() => handleCopyWhatsAppMessage(item)}
                                                aria-label="Copiar mensaje de recordatorio para WhatsApp"
                                                className={cn(
                                                    'h-8 px-2.5 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer',
                                                    copiedField === 'whatsapp-' + item.id
                                                        ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                                                        : 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-50'
                                                )}
                                            >
                                                {copiedField === 'whatsapp-' + item.id ? (
                                                    <>
                                                        <ClipboardDocumentCheckIcon className="size-3.5 text-emerald-700" aria-hidden="true" />
                                                        <span>Copiado</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <DocumentDuplicateIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                        <span>Recordatorio</span>
                                                    </>
                                                )}
                                            </button>

                                            {huesped?.telefono ? (
                                                <a
                                                    href={`tel:${huesped.telefono}`}
                                                    aria-label={`Llamar a ${huesped.telefono}`}
                                                    className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 inline-flex items-center justify-center transition-colors"
                                                >
                                                    <PhoneIcon className="size-3.5" aria-hidden="true" />
                                                </a>
                                            ) : null}

                                            <button
                                                type="button"
                                                onClick={() => handleInspect(item)}
                                                className="h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-900 font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                            >
                                                <EyeIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                <span>Detalle</span>
                                            </button>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>

                        {/* Desktop Table (>= lg) */}
                        <div className="hidden lg:block overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-zinc-200 text-zinc-600 text-xs font-medium">
                                        <th className="py-3 px-4 font-medium">Habitación</th>
                                        <th className="py-3 px-4 font-medium">Huésped principal</th>
                                        <th className="py-3 px-4 font-medium">Salida / Estadía</th>
                                        <th className="py-3 px-4 font-medium">Consumos adicionales</th>
                                        <th className="py-3 px-4 font-medium">Desglose</th>
                                        <th className="py-3 px-4 font-medium text-right">Saldo deudor</th>
                                        <th className="py-3 px-4 font-medium text-right">Acciones</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-zinc-100 text-sm">
                                    {paginatedItems.map((item) => {
                                        const huesped = item.huespedes?.[0];
                                        const habitacion = item.habitacion;
                                        const {
                                            costoHospedaje,
                                            adelanto,
                                            adicionales,
                                            totalAdicionales,
                                            saldo,
                                        } = calcularMontos(item);
                                        const noches = formatNoches(item.fechaEntrada, item.fechaSalida);
                                        const esCritico = saldo >= 200;
                                        const adicionalesVisibles = adicionales.slice(0, 2);
                                        const adicionalesOcultos = adicionales.length - adicionalesVisibles.length;

                                        return (
                                            <tr key={item.id} className="hover:bg-zinc-50/80 transition-colors">
                                                {/* 1. Habitación */}
                                                <td className="py-3.5 px-4 align-top">
                                                    <div className="min-w-[120px]">
                                                        <span className="text-sm font-semibold text-zinc-950 tabular-nums block">
                                                            Hab. {habitacion?.numero ?? 'N/D'}
                                                        </span>
                                                        <span className="text-xs text-zinc-600 truncate block mt-0.5">
                                                            {habitacion?.nombre || habitacion?.tipoHabitacion?.nombre || 'Habitación'}
                                                        </span>
                                                        <span className="text-xs text-zinc-600 tabular-nums block mt-0.5">
                                                            Tarifa {formatPrice(habitacion?.precio || costoHospedaje)}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* 2. Huésped */}
                                                <td className="py-3.5 px-4 align-top">
                                                    <div className="space-y-0.5 min-w-[180px] max-w-60">
                                                        <div className="flex items-center gap-1.5 font-medium text-zinc-950">
                                                            <UserIcon className="size-3.5 text-zinc-500 shrink-0" aria-hidden="true" />
                                                            <span className="truncate">{huesped?.nombreCompleto || 'Sin registrar'}</span>
                                                        </div>
                                                        <div className="flex items-center gap-1.5 text-xs text-zinc-600 tabular-nums">
                                                            <span>
                                                                {huesped?.numeroDocumento ? `DOC ${huesped.numeroDocumento}` : 'Sin documento'}
                                                            </span>
                                                            {huesped?.telefono && (
                                                                <span>· {huesped.telefono}</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* 3. Salida / Estadía */}
                                                <td className="py-3.5 px-4 align-top">
                                                    <div className="space-y-0.5">
                                                        <span className="text-xs font-medium text-zinc-900 tabular-nums whitespace-nowrap block">
                                                            {formatDate(item.fechaSalida)}
                                                        </span>
                                                        <span className="text-xs text-zinc-600 tabular-nums block">
                                                            {noches} {noches === 1 ? 'noche' : 'noches'}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* 4. Consumos Adicionales */}
                                                <td className="py-3.5 px-4 align-top">
                                                    {adicionales.length === 0 ? (
                                                        <span className="text-zinc-500 text-xs">
                                                            Sin consumos
                                                        </span>
                                                    ) : (
                                                        <div className="space-y-1 min-w-[190px] max-w-60">
                                                            {adicionalesVisibles.map((a) => (
                                                                <div
                                                                    key={a.id}
                                                                    className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-zinc-50 border border-zinc-200 text-xs"
                                                                >
                                                                    <span className="truncate text-zinc-800">
                                                                        <span className="text-zinc-600 tabular-nums mr-1">{a.cantidad}x</span>
                                                                        {getAdicionalNombre(a)}
                                                                    </span>
                                                                    <span className="text-zinc-950 font-medium tabular-nums shrink-0">
                                                                        {formatPrice(getAdicionalTotal(a))}
                                                                    </span>
                                                                </div>
                                                            ))}

                                                            <div className="flex items-center justify-between text-xs px-0.5 pt-0.5">
                                                                {adicionalesOcultos > 0 ? (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleInspect(item)}
                                                                        className="text-zinc-800 hover:text-zinc-950 transition-colors underline underline-offset-2 cursor-pointer"
                                                                    >
                                                                        +{adicionalesOcultos} más
                                                                    </button>
                                                                ) : (
                                                                    <span className="text-zinc-600">
                                                                        {adicionales.length} {adicionales.length === 1 ? 'consumo' : 'consumos'}
                                                                    </span>
                                                                )}
                                                                <span className="font-medium text-zinc-900 tabular-nums">
                                                                    {formatPrice(totalAdicionales)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    )}
                                                </td>

                                                {/* 5. Desglose Liquidación */}
                                                <td className="py-3.5 px-4 align-top">
                                                    <div className="space-y-0.5 text-xs tabular-nums min-w-[150px]">
                                                        <div className="flex justify-between gap-3 text-zinc-600">
                                                            <span>Hospedaje</span>
                                                            <span className="text-zinc-900">{formatPrice(costoHospedaje)}</span>
                                                        </div>
                                                        {totalAdicionales > 0 && (
                                                            <div className="flex justify-between gap-3 text-zinc-600">
                                                                <span>Extras</span>
                                                                <span className="text-zinc-900">+{formatPrice(totalAdicionales)}</span>
                                                            </div>
                                                        )}
                                                        {adelanto > 0 && (
                                                            <div className="flex justify-between gap-3 text-emerald-800">
                                                                <span>Adelanto</span>
                                                                <span className="font-medium">-{formatPrice(adelanto)}</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>

                                                {/* 6. Saldo Deudor */}
                                                <td className="py-3.5 px-4 align-top text-right">
                                                    <div className="flex flex-col items-end gap-1">
                                                        <span
                                                            className={cn(
                                                                'text-sm font-semibold tabular-nums whitespace-nowrap',
                                                                esCritico ? 'text-rose-800' : 'text-zinc-950'
                                                            )}
                                                        >
                                                            {formatPrice(saldo)}
                                                        </span>
                                                        <span
                                                            className={cn(
                                                                'inline-flex flex-none whitespace-nowrap items-center px-2 py-0.5 rounded text-xs font-medium border',
                                                                esCritico
                                                                    ? 'bg-rose-50 text-rose-950 border-rose-200'
                                                                    : 'bg-amber-50 text-amber-900 border-amber-200'
                                                            )}
                                                        >
                                                            {esCritico ? 'Alta prioridad' : 'Pendiente'}
                                                        </span>
                                                    </div>
                                                </td>

                                                {/* 7. Acciones */}
                                                <td className="py-3.5 px-4 align-top text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleCopyWhatsAppMessage(item)}
                                                            title="Copiar mensaje de recordatorio para WhatsApp"
                                                            aria-label="Copiar mensaje de recordatorio para WhatsApp"
                                                            className={cn(
                                                                'size-8 rounded-md border inline-flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900',
                                                                copiedField === 'whatsapp-' + item.id
                                                                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                                                    : 'bg-white border-zinc-300 text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 hover:border-zinc-400'
                                                            )}
                                                        >
                                                            {copiedField === 'whatsapp-' + item.id ? (
                                                                <ClipboardDocumentCheckIcon className="size-4 text-emerald-700" aria-hidden="true" />
                                                            ) : (
                                                                <DocumentDuplicateIcon className="size-4" aria-hidden="true" />
                                                            )}
                                                        </button>

                                                        {huesped?.telefono ? (
                                                            <a
                                                                href={`tel:${huesped.telefono}`}
                                                                title={`Llamar a ${huesped.telefono}`}
                                                                aria-label={`Llamar a ${huesped.telefono}`}
                                                                className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-600 hover:text-zinc-950 hover:bg-zinc-50 hover:border-zinc-400 inline-flex items-center justify-center transition-colors"
                                                            >
                                                                <PhoneIcon className="size-3.5" aria-hidden="true" />
                                                            </a>
                                                        ) : null}

                                                        <button
                                                            type="button"
                                                            onClick={() => handleInspect(item)}
                                                            title="Ver estado de cuenta y liquidación completa"
                                                            className="h-8 px-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-900 font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                                                        >
                                                            <EyeIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                            <span>Detalle</span>
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* Table Footer with Pagination */}
                {filteredAndSortedItems.length > 0 && (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-zinc-50/70 border-t border-zinc-200 text-xs text-zinc-600">
                        <div className="flex items-center gap-2">
                            <label htmlFor="porcobrar-rows" className="text-zinc-600">
                                Mostrar
                            </label>
                            <select
                                id="porcobrar-rows"
                                value={rowsPerPage}
                                onChange={(e) => {
                                    setRowsPerPage(Number(e.target.value));
                                    setPage(1);
                                }}
                                className="h-8 bg-white border border-zinc-300 rounded-md px-2 text-zinc-900 text-xs focus:outline-none focus:border-zinc-900 cursor-pointer tabular-nums"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                            <span className="tabular-nums ml-2">
                                {(page - 1) * rowsPerPage + 1}-
                                {Math.min(page * rowsPerPage, filteredAndSortedItems.length)} de{' '}
                                {filteredAndSortedItems.length}
                            </span>
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    disabled={page === 1}
                                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                                    className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center cursor-pointer"
                                    aria-label="Página anterior"
                                >
                                    <ChevronLeftIcon className="size-4" aria-hidden="true" />
                                </button>

                                <span className="px-2 text-xs tabular-nums text-zinc-800 font-medium">
                                    {page} / {totalPages}
                                </span>

                                <button
                                    type="button"
                                    disabled={page === totalPages}
                                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                    className="size-8 rounded-md border border-zinc-300 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950 disabled:opacity-40 disabled:cursor-not-allowed transition-colors inline-flex items-center justify-center cursor-pointer"
                                    aria-label="Página siguiente"
                                >
                                    <ChevronRightIcon className="size-4" aria-hidden="true" />
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </section>

            {/* 5. Statement of Account / Liquidación Dialog */}
            <Dialog
                open={isOpen}
                onClose={() => setIsOpen(false)}
                className="relative z-50"
            >
                <div className="fixed inset-0 bg-zinc-950/40 transition-opacity" />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel
                        className="w-full max-w-2xl transform overflow-hidden rounded-lg bg-white border border-zinc-200 p-5 sm:p-6 text-left align-middle shadow-xl transition-all" // taste-skill-ignore
                    >
                        {selectedItem && (() => {
                            const huesped = selectedItem.huespedes?.[0];
                            const hab = selectedItem.habitacion;
                            const {
                                costoHospedaje,
                                adelanto,
                                adicionales,
                                totalAdicionales,
                                saldo,
                                totalGeneral: costoTotal,
                            } = calcularMontos(selectedItem);
                            const noches = formatNoches(selectedItem.fechaEntrada, selectedItem.fechaSalida);
                            const esCritico = saldo >= 200;

                            return (
                                <div className="space-y-5">
                                    {/* Dialog Header */}
                                    <div className="flex items-start justify-between gap-4 pb-4 border-b border-zinc-200">
                                        <div>
                                            <div className="flex items-center gap-2 text-xs mb-1.5">
                                                <span
                                                    className={cn(
                                                        'px-2 py-0.5 rounded text-xs font-medium border',
                                                        esCritico
                                                            ? 'bg-rose-50 text-rose-950 border-rose-200'
                                                            : 'bg-amber-50 text-amber-900 border-amber-200'
                                                    )}
                                                >
                                                    {esCritico ? 'Alta prioridad' : 'Saldo pendiente'}
                                                </span>
                                                <span className="text-zinc-600 text-xs tabular-nums">
                                                    Estadía {selectedItem.id.slice(0, 8)}
                                                </span>
                                            </div>
                                            <DialogTitle as="h2" className="text-xl font-semibold text-zinc-950 tracking-tight tabular-nums">
                                                Liquidación · Habitación {hab?.numero ?? 'N/D'}
                                            </DialogTitle>
                                            <p className="text-xs text-zinc-600 mt-1">
                                                {hab?.nombre || hab?.tipoHabitacion?.nombre || 'Habitación Hotel'} · Control de saldo y cobranza
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setIsOpen(false)}
                                            className="p-1.5 rounded-md text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                            aria-label="Cerrar modal"
                                        >
                                            <XMarkIcon className="size-5" aria-hidden="true" />
                                        </button>
                                    </div>

                                    {/* Financial Breakdown (3 Hairline Columns) */}
                                    <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 rounded-md border border-zinc-200 bg-zinc-50 text-xs">
                                        <div className="p-3.5 flex flex-col justify-between min-w-0">
                                            <span className="text-xs font-medium text-zinc-600">Costo total</span>
                                            <span className="text-lg font-semibold text-zinc-950 mt-1 tabular-nums">
                                                {formatPrice(costoTotal)}
                                            </span>
                                            <span className="text-xs text-zinc-600 mt-1 tabular-nums">
                                                Hosp. {formatPrice(costoHospedaje)}
                                                {totalAdicionales > 0 ? ` + Extras ${formatPrice(totalAdicionales)}` : ''}
                                            </span>
                                        </div>

                                        <div className="p-3.5 flex flex-col justify-between min-w-0">
                                            <span className="text-xs font-medium text-zinc-600">Adelanto abonado</span>
                                            <span className="text-lg font-semibold text-emerald-800 mt-1 tabular-nums">
                                                {formatPrice(adelanto)}
                                            </span>
                                            <span className="text-xs text-zinc-600 mt-1">
                                                Registrado en estadía
                                            </span>
                                        </div>

                                        <div className="p-3.5 flex flex-col justify-between min-w-0">
                                            <span className="text-xs font-medium text-zinc-600">Saldo pendiente</span>
                                            <span
                                                className={cn(
                                                    'text-lg font-semibold mt-1 tabular-nums',
                                                    esCritico ? 'text-rose-800' : 'text-zinc-950'
                                                )}
                                            >
                                                {formatPrice(saldo)}
                                            </span>
                                            <span className="text-xs text-zinc-600 mt-1">
                                                Pendiente de cobro
                                            </span>
                                        </div>
                                    </div>

                                    {/* Itemized Consumptions */}
                                    {adicionales.length > 0 && (
                                        <div className="rounded-md border border-zinc-200 bg-white overflow-hidden text-xs">
                                            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-zinc-200 bg-zinc-50/70">
                                                <div className="flex items-center gap-2">
                                                    <ShoppingBagIcon className="size-4 text-zinc-500" aria-hidden="true" />
                                                    <span className="text-xs font-semibold text-zinc-950">
                                                        Consumos y servicios adicionales
                                                    </span>
                                                </div>
                                                <span className="text-xs text-zinc-600 tabular-nums">
                                                    {adicionales.length} {adicionales.length === 1 ? 'ítem' : 'ítems'}
                                                </span>
                                            </div>

                                            <div className="divide-y divide-zinc-100 max-h-48 overflow-y-auto">
                                                {adicionales.map((a) => (
                                                    <div key={a.id} className="flex items-center justify-between px-3.5 py-2.5 hover:bg-zinc-50/80">
                                                        <div className="min-w-0 pr-3">
                                                            <div className="font-medium text-zinc-950 truncate">
                                                                {getAdicionalNombre(a)}
                                                            </div>
                                                            {a.producto?.nombre && a.observacion && a.observacion !== a.producto.nombre && (
                                                                <div className="text-xs text-zinc-600 truncate">
                                                                    {a.observacion}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="text-right shrink-0 tabular-nums">
                                                            <div className="font-semibold text-zinc-950">
                                                                {formatPrice(getAdicionalTotal(a))}
                                                            </div>
                                                            <div className="text-xs text-zinc-600">
                                                                {a.cantidad} x {formatPrice(Number(a.precio || 0))}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="flex items-center justify-between px-3.5 py-2.5 border-t border-zinc-200 bg-zinc-50/70">
                                                <span className="text-zinc-600 font-medium">Subtotal consumos</span>
                                                <span className="text-zinc-950 tabular-nums font-semibold">
                                                    {formatPrice(totalAdicionales)}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Guest & Stay Context Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                        {/* Guest Data */}
                                        <div className="p-4 rounded-md border border-zinc-200 bg-white space-y-2.5">
                                            <span className="text-xs font-semibold text-zinc-950 block border-b border-zinc-200 pb-2">
                                                Datos del huésped
                                            </span>
                                            <div>
                                                <span className="text-zinc-600 block">Nombre completo</span>
                                                <span className="text-sm text-zinc-950 font-medium block mt-0.5">
                                                    {huesped?.nombreCompleto || 'Sin registrar'}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-2">
                                                <div>
                                                    <span className="text-zinc-600 block">Documento</span>
                                                    <span className="text-sm text-zinc-900 tabular-nums block mt-0.5">
                                                        {huesped?.numeroDocumento || 'Sin documento'}
                                                    </span>
                                                </div>
                                                {huesped?.numeroDocumento && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(huesped.numeroDocumento, 'modal-doc')}
                                                        className="p-1.5 rounded text-zinc-500 hover:text-zinc-950 hover:bg-zinc-100 transition-colors cursor-pointer"
                                                        title="Copiar documento"
                                                        aria-label="Copiar documento"
                                                    >
                                                        {copiedField === 'modal-doc' ? (
                                                            <CheckCircleIcon className="size-4 text-emerald-700" aria-hidden="true" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="size-4" aria-hidden="true" />
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                            {huesped?.telefono && (
                                                <div>
                                                    <span className="text-zinc-600 block">Teléfono</span>
                                                    <span className="text-sm text-zinc-900 tabular-nums block mt-0.5">
                                                        {huesped.telefono}
                                                    </span>
                                                </div>
                                            )}
                                            {huesped?.email && (
                                                <div>
                                                    <span className="text-zinc-600 block">Correo</span>
                                                    <span className="text-sm text-zinc-900 truncate block mt-0.5">
                                                        {huesped.email}
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Stay Parameters */}
                                        <div className="p-4 rounded-md border border-zinc-200 bg-white space-y-2.5">
                                            <span className="text-xs font-semibold text-zinc-950 block border-b border-zinc-200 pb-2">
                                                Parámetros de la estadía
                                            </span>
                                            <div>
                                                <span className="text-zinc-600 block">Ingreso (Check-in)</span>
                                                <span className="text-sm text-zinc-900 tabular-nums block mt-0.5">
                                                    {formatDate(selectedItem.fechaEntrada)}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-zinc-600 block">Salida (Check-out)</span>
                                                <span className="text-sm text-zinc-900 tabular-nums block mt-0.5">
                                                    {formatDate(selectedItem.fechaSalida)}
                                                </span>
                                            </div>
                                            <div>
                                                <span className="text-zinc-600 block">Duración</span>
                                                <span className="text-sm text-zinc-900 tabular-nums block mt-0.5">
                                                    {noches} {noches === 1 ? 'noche' : 'noches'}
                                                </span>
                                            </div>
                                            {selectedItem.observation && (
                                                <div className="pt-2 border-t border-zinc-200">
                                                    <span className="text-zinc-600 block">Observaciones</span>
                                                    <span className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded px-2 py-1 block mt-1">
                                                        {selectedItem.observation}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Dialog Footer Actions */}
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-zinc-200">
                                        <button
                                            type="button"
                                            onClick={() => handleCopyWhatsAppMessage(selectedItem)}
                                            className={cn(
                                                'w-full sm:w-auto h-9 px-3.5 rounded-md text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer',
                                                copiedField === 'whatsapp-' + selectedItem.id
                                                    ? 'bg-emerald-50 border border-emerald-200 text-emerald-950'
                                                    : 'bg-zinc-900 hover:bg-zinc-800 text-white'
                                            )}
                                        >
                                            {copiedField === 'whatsapp-' + selectedItem.id ? (
                                                <>
                                                    <CheckCircleIcon className="size-4 text-emerald-700" aria-hidden="true" />
                                                    <span>Mensaje copiado al portapapeles</span>
                                                </>
                                            ) : (
                                                <>
                                                    <DocumentDuplicateIcon className="size-4 text-white" aria-hidden="true" />
                                                    <span>Copiar recordatorio WhatsApp</span>
                                                </>
                                            )}
                                        </button>

                                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                            {huesped?.telefono && (
                                                <a
                                                    href={`tel:${huesped.telefono}`}
                                                    className="h-9 px-3 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                                                >
                                                    <PhoneIcon className="size-3.5 text-zinc-500" aria-hidden="true" />
                                                    <span>Llamar</span>
                                                </a>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => setIsOpen(false)}
                                                className="h-9 px-3.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 hover:border-zinc-400 text-zinc-800 hover:text-zinc-950 text-xs font-medium transition-colors cursor-pointer"
                                            >
                                                Cerrar
                                            </button>
                                        </div>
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
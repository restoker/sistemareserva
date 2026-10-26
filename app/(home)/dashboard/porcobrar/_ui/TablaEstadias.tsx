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
    BanknotesIcon,
    CalendarDaysIcon,
    ChevronDownIcon,
    ClipboardDocumentCheckIcon,
    DocumentDuplicateIcon,
    ExclamationTriangleIcon,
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

    return (
        <div className="w-full space-y-6 pb-12 font-sans">
            {/* 1. Header: Page Title and Scope (Refined Typography Hierarchy) */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-800/80 pb-5">
                <div>
                    {/* Eyebrow Category */}
                    {/* <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1.5">
                        <BanknotesIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        <span>Control de Estadías</span>
                        <span className="text-stone-600">•</span>
                        <span>Cuentas por Cobrar</span>
                    </div> */}

                    {/* Main Page Title */}
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-stone-100">
                        Liquidaciones Pendientes - Estadias por cobrar
                    </h1>

                    {/* Explanatory Subtitle */}
                    <p className="mt-1.5 text-xs sm:text-sm text-stone-400 max-w-2xl leading-relaxed">
                        Control y regularización de huéspedes con checkout completado que mantienen balance deudor o consumos adicionales pendientes de pago.
                    </p>
                </div>

                {hasActiveFilters && (
                    <button
                        type="button"
                        onClick={() => {
                            setSearchQuery('');
                            setSelectedPrioridad('all');
                            setSelectedOrden('saldo-desc');
                            setPage(1);
                        }}
                        className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
                    >
                        <ArrowPathIcon className="w-3.5 h-3.5 text-stone-400" />
                        <span>Restablecer filtros</span>
                    </button>
                )}
            </div>

            {/* 2. Key Operational Metrics Strip (Divided Hairlines - Lead Figure First) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/10 rounded-xl overflow-hidden border border-white/10">
                {/* Metric 1: Lead Answer Figure (Deuda Total) */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Total por cobrar</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-2xl sm:text-3xl font-bold text-white tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.totalDeudaAcumulada)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.totalCasos}</span> {stats.totalCasos === 1 ? 'estadía deudora' : 'estadías deudoras'}
                        </p>
                    </div>
                </div>

                {/* Metric 2: Consumos adicionales sin pagar */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Consumos adicionales</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-stone-100 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.totalAdicionalesPendientes)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400 tabular-nums">
                            <span className="font-semibold text-stone-200">{stats.cantidadAdicionales}</span> {stats.cantidadAdicionales === 1 ? 'ítem consumido' : 'ítems consumidos'}
                        </p>
                    </div>
                </div>

                {/* Metric 3: Ticket Promedio */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Ticket promedio</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-xl sm:text-2xl font-semibold text-stone-100 tracking-tight tabular-nums font-mono">
                            {formatPrice(stats.promedioDeuda)}
                        </span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            deuda media por cuenta de salida
                        </p>
                    </div>
                </div>

                {/* Metric 4: Casos Críticos */}
                <div className="bg-stone-900/90 p-4 sm:p-5 flex flex-col justify-between">
                    <span className="text-[11px] font-semibold text-stone-400 uppercase tracking-wider">Alta prioridad (≥ S/ 200)</span>
                    <div className="mt-2 flex items-baseline gap-2">
                        <span className={cn(
                            'text-xl sm:text-2xl font-semibold tracking-tight tabular-nums font-mono',
                            stats.casosCriticos > 0 ? 'text-rose-400' : 'text-stone-300'
                        )}>
                            {stats.casosCriticos}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">casos</span>
                    </div>
                    <div className="mt-3">
                        <p className="text-xs text-stone-400">
                            gestión de cobro prioritaria
                        </p>
                    </div>
                </div>
            </div>

            {/* 3. Search & Compound Filters Toolbar */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                {/* Search Bar */}
                <div className="relative flex-1 min-w-[240px] max-w-md">
                    <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-500" />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Buscar por huésped, documento o habitación..."
                        className="w-full h-9 pl-9 pr-8 bg-stone-900 border border-stone-800 hover:border-stone-700 focus:border-stone-600 rounded-lg text-xs text-stone-100 placeholder:text-stone-500 focus:outline-hidden transition-colors"
                    />
                    {searchQuery && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearchQuery('');
                                setPage(1);
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-stone-400 hover:text-stone-200 transition-colors"
                            aria-label="Limpiar búsqueda"
                        >
                            <XMarkIcon className="w-3.5 h-3.5" />
                        </button>
                    )}
                </div>

                {/* Filter Controls */}
                <div className="flex flex-wrap items-center gap-2.5">
                    {/* Priority Filter Menu */}
                    <Menu as="div" className="relative inline-block text-left">
                        <MenuButton
                            className="h-9 border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs rounded-lg px-2.5 transition-colors inline-flex items-center gap-2 focus:outline-hidden cursor-pointer"
                            aria-label="Filtrar por prioridad"
                        >
                            <FunnelIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                            <span>
                                {selectedPrioridad === 'all'
                                    ? 'Todas las deudas'
                                    : selectedPrioridad === 'critica'
                                        ? 'Alta prioridad (≥ S/ 200)'
                                        : selectedPrioridad === 'moderada'
                                            ? 'Moderada (S/ 50 - 200)'
                                            : 'Menor (< S/ 50)'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[210px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            {[
                                { id: 'all', label: 'Todas las deudas' },
                                { id: 'critica', label: 'Alta prioridad (≥ S/ 200)' },
                                { id: 'moderada', label: 'Moderada (S/ 50 - S/ 200)' },
                                { id: 'menor', label: 'Menor (< S/ 50)' },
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
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedPrioridad === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedPrioridad === opt.id && (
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
                                {selectedOrden === 'saldo-desc'
                                    ? 'Mayor saldo primero'
                                    : selectedOrden === 'saldo-asc'
                                        ? 'Menor saldo primero'
                                        : selectedOrden === 'fecha-desc'
                                            ? 'Checkout más reciente'
                                            : 'Checkout más antiguo'}
                            </span>
                            <ChevronDownIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                        </MenuButton>

                        <MenuItems
                            transition
                            anchor={{ to: 'bottom start', gap: 4 }}
                            className="z-50 min-w-[200px] rounded-lg bg-stone-950 border border-stone-800 p-1 shadow-2xl transition duration-100 ease-out data-closed:scale-95 data-closed:opacity-0 focus:outline-hidden"
                        >
                            {[
                                { id: 'saldo-desc', label: 'Mayor saldo primero' },
                                { id: 'saldo-asc', label: 'Menor saldo primero' },
                                { id: 'fecha-desc', label: 'Checkout más reciente' },
                                { id: 'fecha-asc', label: 'Checkout más antiguo' },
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
                                                'w-full text-left flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer',
                                                focus ? 'bg-stone-900 text-stone-100' : 'text-stone-300',
                                                selectedOrden === opt.id && 'font-semibold text-white'
                                            )}
                                        >
                                            <span>{opt.label}</span>
                                            {selectedOrden === opt.id && (
                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                            )}
                                        </button>
                                    )}
                                </MenuItem>
                            ))}
                        </MenuItems>
                    </Menu>

                    {/* Count tag */}
                    <div className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900/60 text-stone-400 text-xs font-medium inline-flex items-center tabular-nums">
                        {filteredAndSortedItems.length} registros
                    </div>
                </div>
            </div>

            {/* 4. Main Operational Data Table */}
            <div className="rounded-xl border border-stone-800 bg-stone-900/60 overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                        <thead>
                            <tr className="border-b border-stone-800 bg-stone-950/90 text-stone-400 text-[11px] font-semibold uppercase tracking-wider">
                                <th className="py-3 px-4">Habitación</th>
                                <th className="py-3 px-4">Huésped principal</th>
                                <th className="py-3 px-4">Salida / Estadía</th>
                                <th className="py-3 px-4">Consumos adicionales</th>
                                <th className="py-3 px-4">Desglose liquidación</th>
                                <th className="py-3 px-4 text-right">Saldo deudor</th>
                                <th className="py-3 px-4 text-right">Acciones</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-stone-800/60">
                            {paginatedItems.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-stone-400 space-y-2">
                                        <ClipboardDocumentCheckIcon className="w-9 h-9 mx-auto text-stone-600 stroke-1" />
                                        <p className="text-sm font-semibold text-stone-200">
                                            No hay liquidaciones pendientes
                                        </p>
                                        <p className="text-xs text-stone-500 max-w-sm mx-auto">
                                            Todos los huéspedes con checkout registrado se encuentran al día con sus pagos o no coinciden con los filtros aplicados.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                paginatedItems.map((item) => {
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
                                        <tr key={item.id} className="hover:bg-stone-800/30 transition-colors">
                                            {/* 1. Habitación */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="flex items-center gap-2.5">
                                                    <span className="font-mono text-sm font-bold text-stone-100 bg-stone-950 px-2 py-0.5 rounded border border-stone-800 shrink-0">
                                                        N° {habitacion?.numero ?? 'N/D'}
                                                    </span>
                                                    <div className="min-w-0">
                                                        <span className="block font-medium text-stone-300 truncate">
                                                            {habitacion?.nombre || habitacion?.tipoHabitacion?.nombre || 'Habitación'}
                                                        </span>
                                                        <span className="text-[11px] text-stone-500 font-mono">
                                                            Tarifa S/ {(habitacion?.precio || costoHospedaje).toFixed(2)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 2. Huésped */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="space-y-0.5 min-w-[180px]">
                                                    <div className="flex items-center gap-1.5 font-medium text-stone-100">
                                                        <UserIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                                        <span className="truncate">{huesped?.nombreCompleto || 'Sin registrar'}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 text-[11px] text-stone-400">
                                                        <span className="font-mono">
                                                            DOC: {huesped?.numeroDocumento || 'S/N'}
                                                        </span>
                                                        {huesped?.telefono && (
                                                            <span className="text-stone-500 font-mono">
                                                                • {huesped.telefono}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 3. Salida / Estadía */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="space-y-0.5 text-stone-300">
                                                    <div className="flex items-center gap-1.5 text-xs tabular-nums font-mono">
                                                        <CalendarDaysIcon className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                                                        <span>{formatDate(item.fechaSalida)}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-[11px] text-stone-500">
                                                        <span>{noches} {noches === 1 ? 'noche' : 'noches'}</span>
                                                        <span>•</span>
                                                        <span className="text-stone-400">Checkout realizado</span>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* 4. Consumos Adicionales */}
                                            <td className="py-3.5 px-4 align-top">
                                                {adicionales.length === 0 ? (
                                                    <span className="text-stone-500 text-xs italic">
                                                        Sin consumos
                                                    </span>
                                                ) : (
                                                    <div className="space-y-1 min-w-[190px] max-w-[240px]">
                                                        {adicionalesVisibles.map((a) => (
                                                            <div
                                                                key={a.id}
                                                                className="flex items-center justify-between gap-2 px-2 py-0.5 rounded bg-stone-950/80 border border-stone-800/80 text-[11px]"
                                                            >
                                                                <span className="truncate text-stone-300">
                                                                    <span className="font-mono text-stone-400 mr-1">{a.cantidad}x</span>
                                                                    {getAdicionalNombre(a)}
                                                                </span>
                                                                <span className="font-mono text-stone-200 tabular-nums shrink-0">
                                                                    S/ {getAdicionalTotal(a).toFixed(2)}
                                                                </span>
                                                            </div>
                                                        ))}

                                                        <div className="flex items-center justify-between text-[11px] px-0.5 pt-0.5">
                                                            {adicionalesOcultos > 0 ? (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleInspect(item)}
                                                                    className="text-stone-400 hover:text-stone-200 transition-colors underline cursor-pointer"
                                                                >
                                                                    +{adicionalesOcultos} más
                                                                </button>
                                                            ) : (
                                                                <span className="text-stone-500">
                                                                    {adicionales.length} {adicionales.length === 1 ? 'consumo' : 'consumos'}
                                                                </span>
                                                            )}
                                                            <span className="font-mono font-medium text-stone-300 tabular-nums">
                                                                Total S/ {totalAdicionales.toFixed(2)}
                                                            </span>
                                                        </div>
                                                    </div>
                                                )}
                                            </td>

                                            {/* 5. Desglose Liquidación */}
                                            <td className="py-3.5 px-4 align-top">
                                                <div className="space-y-0.5 text-xs tabular-nums font-mono min-w-[140px]">
                                                    <div className="flex justify-between gap-3 text-stone-400">
                                                        <span className="font-sans text-[11px]">Hospedaje:</span>
                                                        <span>S/ {costoHospedaje.toFixed(2)}</span>
                                                    </div>
                                                    {totalAdicionales > 0 && (
                                                        <div className="flex justify-between gap-3 text-stone-300">
                                                            <span className="font-sans text-[11px]">Extras:</span>
                                                            <span>+S/ {totalAdicionales.toFixed(2)}</span>
                                                        </div>
                                                    )}
                                                    {adelanto > 0 && (
                                                        <div className="flex justify-between gap-3 text-emerald-400">
                                                            <span className="font-sans text-[11px]">Adelanto:</span>
                                                            <span>-S/ {adelanto.toFixed(2)}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>

                                            {/* 6. Saldo Deudor */}
                                            <td className="py-3.5 px-4 align-top text-right">
                                                <div className="flex flex-col items-end gap-1">
                                                    <span className={cn(
                                                        'text-base font-bold tabular-nums font-mono tracking-tight',
                                                        esCritico ? 'text-rose-400' : 'text-amber-400'
                                                    )}>
                                                        S/ {saldo.toFixed(2)}
                                                    </span>
                                                    <span className={cn(
                                                        'inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold border',
                                                        esCritico
                                                            ? 'bg-rose-950/70 text-rose-300 border-rose-800/80'
                                                            : 'bg-amber-950/70 text-amber-300 border-amber-800/80'
                                                    )}>
                                                        {esCritico ? 'Alta prioridad' : 'Pendiente'}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* 7. Acciones */}
                                            <td className="py-3.5 px-4 align-top text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    {/* WhatsApp Message Generator */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopyWhatsAppMessage(item)}
                                                        title="Copiar mensaje de recordatorio para WhatsApp"
                                                        className={cn(
                                                            'p-1.5 rounded-lg border transition-colors cursor-pointer',
                                                            copiedField === 'whatsapp-' + item.id
                                                                ? 'bg-emerald-950 border-emerald-700 text-emerald-400'
                                                                : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-100 hover:border-stone-700'
                                                        )}
                                                    >
                                                        {copiedField === 'whatsapp-' + item.id ? (
                                                            <ClipboardDocumentCheckIcon className="w-4 h-4 text-emerald-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-4 h-4" />
                                                        )}
                                                    </button>

                                                    {/* Call phone directly if available */}
                                                    {huesped?.telefono ? (
                                                        <a
                                                            href={`tel:${huesped.telefono}`}
                                                            title={`Llamar a ${huesped.telefono}`}
                                                            className="p-1.5 rounded-lg border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-100 hover:border-stone-700 transition-colors"
                                                        >
                                                            <PhoneIcon className="w-4 h-4" />
                                                        </a>
                                                    ) : null}

                                                    {/* Inspect Full Statement Modal */}
                                                    <button
                                                        type="button"
                                                        onClick={() => handleInspect(item)}
                                                        title="Ver estado de cuenta y liquidación completa"
                                                        className="px-2 py-1.5 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white font-medium text-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                                                    >
                                                        <EyeIcon className="w-3.5 h-3.5 text-stone-400" />
                                                        <span>Detalle</span>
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

                {/* Table Footer with Pagination */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-stone-950/80 border-t border-stone-800 text-xs text-stone-400">
                    <div className="flex items-center gap-2">
                        <span>Mostrar:</span>
                        <select
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                            className="bg-stone-900 border border-stone-800 rounded px-2 py-1 text-stone-200 text-xs focus:outline-hidden"
                        >
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                        </select>
                        <span className="tabular-nums ml-2">
                            {filteredAndSortedItems.length > 0
                                ? `${(page - 1) * rowsPerPage + 1} - ${Math.min(page * rowsPerPage, filteredAndSortedItems.length)} de ${filteredAndSortedItems.length}`
                                : '0 de 0'}
                        </span>
                    </div>

                    {totalPages > 1 && (
                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                disabled={page === 1}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="p-1 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                aria-label="Página anterior"
                            >
                                <ChevronLeftIcon className="w-4 h-4" />
                            </button>

                            <div className="flex items-center gap-1 px-1 text-xs tabular-nums font-mono text-stone-300">
                                <span>{page}</span>
                                <span className="text-stone-600">/</span>
                                <span>{totalPages}</span>
                            </div>

                            <button
                                type="button"
                                disabled={page === totalPages}
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                className="p-1 rounded-md border border-stone-800 bg-stone-900 text-stone-400 hover:text-stone-200 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                                aria-label="Página siguiente"
                            >
                                <ChevronRightIcon className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* 5. Statement of Account / Liquidación Dialog */}
            <Dialog
                open={isOpen}
                onClose={() => setIsOpen(false)}
                className="relative z-50"
            >
                <div className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity" />

                <div className="fixed inset-0 z-10 w-screen overflow-y-auto p-4 sm:p-6 flex items-center justify-center">
                    <DialogPanel className="w-full max-w-2xl transform overflow-hidden rounded-xl bg-stone-950 border border-stone-800 p-5 sm:p-6 text-left align-middle shadow-2xl transition-all">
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
                                    <div className="flex items-start justify-between pb-4 border-b border-stone-800">
                                        <div>
                                            <div className="flex items-center gap-2 text-xs mb-1.5">
                                                <span className={cn(
                                                    'px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider border',
                                                    esCritico
                                                        ? 'bg-rose-950/70 text-rose-300 border-rose-800/80'
                                                        : 'bg-amber-950/70 text-amber-300 border-amber-800/80'
                                                )}>
                                                    {esCritico ? 'Alta Prioridad' : 'Saldo Pendiente'}
                                                </span>
                                                <span className="font-mono text-stone-500 text-[11px]">
                                                    ID Estadía: {selectedItem.id.slice(0, 8)}
                                                </span>
                                            </div>
                                            <DialogTitle as="h2" className="text-xl font-bold text-stone-100 tracking-tight">
                                                Expediente de Liquidación • Habitación {hab?.numero ?? 'N/D'}
                                            </DialogTitle>
                                            <p className="text-xs text-stone-400 mt-1">
                                                {hab?.nombre || hab?.tipoHabitacion?.nombre || 'Habitación Hotel'} • Control de liquidación de salida y cobranza
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setIsOpen(false)}
                                            className="p-1 rounded-md text-stone-400 hover:text-stone-200 hover:bg-stone-800 transition-colors cursor-pointer"
                                            aria-label="Cerrar modal"
                                        >
                                            <XMarkIcon className="w-5 h-5" />
                                        </button>
                                    </div>

                                    {/* Financial Breakdown (3 Hairline Columns) */}
                                    <div className="grid grid-cols-3 gap-px bg-white/10 rounded-lg overflow-hidden border border-white/10 text-xs">
                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">Costo Total</span>
                                            <span className="text-base sm:text-lg font-bold text-white mt-1 tabular-nums font-mono">
                                                S/ {costoTotal.toFixed(2)}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1 tabular-nums">
                                                Hosp. S/ {costoHospedaje.toFixed(2)} {totalAdicionales > 0 && `+ Extras S/ ${totalAdicionales.toFixed(2)}`}
                                            </span>
                                        </div>

                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">Adelanto Abonado</span>
                                            <span className="text-base sm:text-lg font-bold text-emerald-400 mt-1 tabular-nums font-mono">
                                                S/ {adelanto.toFixed(2)}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1">
                                                Registrado en estadía
                                            </span>
                                        </div>

                                        <div className="bg-stone-900 p-3 sm:p-4 flex flex-col justify-between">
                                            <span className="text-[10px] font-semibold uppercase tracking-wider text-rose-400">Saldo Pendiente</span>
                                            <span className={cn(
                                                'text-base sm:text-lg font-bold mt-1 tabular-nums font-mono',
                                                esCritico ? 'text-rose-400' : 'text-amber-400'
                                            )}>
                                                S/ {saldo.toFixed(2)}
                                            </span>
                                            <span className="text-[10px] text-stone-500 mt-1">
                                                Pendiente de cobro
                                            </span>
                                        </div>
                                    </div>

                                    {/* Itemized Consumptions */}
                                    {adicionales.length > 0 && (
                                        <div className="rounded-lg border border-stone-800 bg-stone-900/60 overflow-hidden text-xs">
                                            <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-stone-800 bg-stone-950/80 font-medium text-stone-300">
                                                <div className="flex items-center gap-2">
                                                    <ShoppingBagIcon className="w-4 h-4 text-stone-400" />
                                                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-300">Consumos y servicios adicionales</span>
                                                </div>
                                                <span className="text-[11px] text-stone-400 font-mono">
                                                    {adicionales.length} {adicionales.length === 1 ? 'ítem' : 'ítems'}
                                                </span>
                                            </div>

                                            <div className="divide-y divide-stone-800/60 max-h-48 overflow-y-auto">
                                                {adicionales.map((a) => (
                                                    <div key={a.id} className="flex items-center justify-between px-3.5 py-2 hover:bg-stone-800/30">
                                                        <div className="min-w-0 pr-3">
                                                            <div className="font-medium text-stone-200 truncate">
                                                                {getAdicionalNombre(a)}
                                                            </div>
                                                            {a.producto?.nombre && a.observacion && a.observacion !== a.producto.nombre && (
                                                                <div className="text-[11px] text-stone-500 truncate">
                                                                    {a.observacion}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="text-right shrink-0 tabular-nums font-mono">
                                                            <div className="font-semibold text-stone-100">
                                                                S/ {getAdicionalTotal(a).toFixed(2)}
                                                            </div>
                                                            <div className="text-[10px] text-stone-500">
                                                                {a.cantidad} x S/ {Number(a.precio || 0).toFixed(2)}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="flex items-center justify-between px-3.5 py-2 border-t border-stone-800 bg-stone-950/80 font-medium">
                                                <span className="text-stone-400">Subtotal consumos:</span>
                                                <span className="text-stone-200 tabular-nums font-mono font-bold">
                                                    S/ {totalAdicionales.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Guest & Stay Context Grid */}
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                        {/* Guest Data */}
                                        <div className="p-3.5 rounded-lg border border-stone-800 bg-stone-900/60 space-y-2">
                                            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300 block border-b border-stone-800 pb-1.5">
                                                Datos del Huésped
                                            </span>
                                            <div>
                                                <span className="text-stone-500 block text-[10px]">Nombre completo</span>
                                                <span className="text-stone-200 font-medium">{huesped?.nombreCompleto || 'Sin registrar'}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <span className="text-stone-500 block text-[10px]">Documento</span>
                                                    <span className="text-stone-300 font-mono">{huesped?.numeroDocumento || 'S/N'}</span>
                                                </div>
                                                {huesped?.numeroDocumento && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(huesped.numeroDocumento, 'modal-doc')}
                                                        className="p-1 rounded text-stone-400 hover:text-stone-200 transition-colors"
                                                        title="Copiar documento"
                                                    >
                                                        {copiedField === 'modal-doc' ? (
                                                            <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                        )}
                                                    </button>
                                                )}
                                            </div>
                                            {huesped?.telefono && (
                                                <div>
                                                    <span className="text-stone-500 block text-[10px]">Teléfono</span>
                                                    <span className="text-stone-300 font-mono">{huesped.telefono}</span>
                                                </div>
                                            )}
                                            {huesped?.email && (
                                                <div>
                                                    <span className="text-stone-500 block text-[10px]">Correo</span>
                                                    <span className="text-stone-300 truncate block">{huesped.email}</span>
                                                </div>
                                            )}
                                        </div>

                                        {/* Stay Parameters */}
                                        <div className="p-3.5 rounded-lg border border-stone-800 bg-stone-900/60 space-y-2">
                                            <span className="text-xs font-semibold uppercase tracking-wider text-stone-300 block border-b border-stone-800 pb-1.5">
                                                Parámetros de la Estadía
                                            </span>
                                            <div>
                                                <span className="text-stone-500 block text-[10px]">Ingreso (Check-in)</span>
                                                <span className="text-stone-300 font-mono tabular-nums">{formatDate(selectedItem.fechaEntrada)}</span>
                                            </div>
                                            <div>
                                                <span className="text-stone-500 block text-[10px]">Salida (Check-out)</span>
                                                <span className="text-stone-300 font-mono tabular-nums">{formatDate(selectedItem.fechaSalida)}</span>
                                            </div>
                                            <div>
                                                <span className="text-stone-500 block text-[10px]">Duración</span>
                                                <span className="text-stone-300">{noches} {noches === 1 ? 'noche' : 'noches'}</span>
                                            </div>
                                            {selectedItem.observation && (
                                                <div className="pt-1 border-t border-stone-800">
                                                    <span className="text-stone-500 block text-[10px]">Observaciones</span>
                                                    <span className="text-amber-300 text-[11px] block">{selectedItem.observation}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Dialog Footer Actions */}
                                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-stone-800">
                                        <button
                                            type="button"
                                            onClick={() => handleCopyWhatsAppMessage(selectedItem)}
                                            className={cn(
                                                'w-full sm:w-auto h-9 px-3 rounded-lg border text-xs font-medium transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer',
                                                copiedField === 'whatsapp-' + selectedItem.id
                                                    ? 'bg-emerald-950 border-emerald-700 text-emerald-400'
                                                    : 'bg-stone-900 border-stone-800 text-stone-300 hover:text-white hover:bg-stone-800'
                                            )}
                                        >
                                            {copiedField === 'whatsapp-' + selectedItem.id ? (
                                                <>
                                                    <CheckCircleIcon className="w-4 h-4 text-emerald-400" />
                                                    <span>Mensaje copiado al portapapeles</span>
                                                </>
                                            ) : (
                                                <>
                                                    <DocumentDuplicateIcon className="w-4 h-4 text-stone-400" />
                                                    <span>Copiar recordatorio WhatsApp</span>
                                                </>
                                            )}
                                        </button>

                                        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                            {huesped?.telefono && (
                                                <a
                                                    href={`tel:${huesped.telefono}`}
                                                    className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-300 hover:text-white text-xs font-medium inline-flex items-center gap-1.5 transition-colors"
                                                >
                                                    <PhoneIcon className="w-3.5 h-3.5 text-stone-400" />
                                                    <span>Llamar</span>
                                                </a>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => setIsOpen(false)}
                                                className="h-9 px-3 rounded-lg border border-stone-800 bg-stone-900 hover:bg-stone-800 text-stone-400 hover:text-stone-200 text-xs font-medium transition-colors cursor-pointer"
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
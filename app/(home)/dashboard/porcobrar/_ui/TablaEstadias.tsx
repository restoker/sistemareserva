'use client';

import React, { useMemo, useRef, useState, useCallback } from 'react';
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
    Modal,
    ModalContent,
    ModalHeader,
    ModalBody,
    ModalFooter,
    useDisclosure,
    Tooltip,
} from '@heroui/react';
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
    ScaleIcon,
    SparklesIcon,
    UserIcon,
    XMarkIcon,
    ClockIcon,
    CheckCircleIcon,
    BuildingOffice2Icon,
    ShoppingBagIcon,
} from '@heroicons/react/24/outline';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import formatPrice from '@/lib/format-price';

gsap.registerPlugin(useGSAP);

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

// Monto de un adicional: prioriza el total persistido, si no existe calcula cantidad x precio
const getAdicionalTotal = (a: AdicionalEstadia) =>
    Number(a.total ?? Number(a.cantidad || 0) * Number(a.precio || 0)) || 0;

const getAdicionalNombre = (a: AdicionalEstadia) =>
    a.producto?.nombre || a.observacion || 'Consumo adicional';

// Centraliza el cálculo de montos: el adelanto se aplica al hospedaje y los adicionales impagos se suman al saldo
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

    const containerRef = useRef<HTMLDivElement>(null);

    // Filters and search state
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPrioridad, setSelectedPrioridad] = useState<PrioridadFilter>('all');
    const [selectedOrden, setSelectedOrden] = useState<OrdenamientoKey>('saldo-desc');
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [page, setPage] = useState(1);

    // Modal inspection state
    const { isOpen, onOpen, onOpenChange } = useDisclosure();
    const [selectedItem, setSelectedItem] = useState<AlquilerPorCobrarItem | null>(null);
    const [copiedField, setCopiedField] = useState<string | null>(null);

    // Format helpers
    const formatDate = useCallback((date: Date | string | null | undefined) => {
        if (!date) return '-';
        try {
            const d = new Date(date);
            return new Intl.DateTimeFormat('es-PE', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            }).format(d);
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

    // Telemetry and Bento Grid statistics
    const stats = useMemo(() => {
        const totalCasos = rawData.length;
        let totalDeudaAcumulada = 0;
        let totalAdelantosRegistrados = 0;
        let casosCriticos = 0; // Deuda > 200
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

            if (saldo >= 200) {
                casosCriticos += 1;
            } else if (saldo >= 50) {
                casosModerados += 1;
            } else {
                casosMenores += 1;
            }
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

    // GSAP Orchestrated Entrance
    // useGSAP(
    //     () => {
    //         if (!containerRef.current) return;

    //         const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    //         tl.fromTo(
    //             '.gsap-hero-section',
    //             { opacity: 0, y: -20 },
    //             { opacity: 1, y: 0, duration: 0.5 }
    //         )
    //             .fromTo(
    //                 '.gsap-bento-card',
    //                 { opacity: 0, y: 24, scale: 0.97 },
    //                 {
    //                     opacity: 1,
    //                     y: 0,
    //                     scale: 1,
    //                     duration: 0.45,
    //                     stagger: 0.07,
    //                     ease: 'back.out(1.15)',
    //                 },
    //                 '-=0.3'
    //             )
    //             .fromTo(
    //                 '.gsap-filter-bar',
    //                 { opacity: 0, y: 15 },
    //                 { opacity: 1, y: 0, duration: 0.35 },
    //                 '-=0.2'
    //             )
    //             .fromTo(
    //                 '.gsap-table-wrapper',
    //                 { opacity: 0, y: 20 },
    //                 { opacity: 1, y: 0, duration: 0.4 },
    //                 '-=0.15'
    //             );
    //     },
    //     { scope: containerRef }
    // );

    // Filtering and sorting logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...rawData];

        // Search filter: Guest name, document number, room number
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
    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return filteredAndSortedItems.slice(start, start + rowsPerPage);
    }, [filteredAndSortedItems, page, rowsPerPage]);

    // Modal handler
    const handleInspect = useCallback((item: AlquilerPorCobrarItem) => {
        setSelectedItem(item);
        onOpen();
    }, [onOpen]);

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
            ? ` Este monto incluye consumos adicionales por ${formatPrice(totalAdicionales)} (${adicionales
                .map((a) => `${a.cantidad}x ${getAdicionalNombre(a)}`)
                .join(', ')}).`
            : '';

        const mensaje = `Estimado(a) ${huesped}, le saludamos cordialmente de Recepción del Hotel Sol del Oriente. Le recordamos que tras su checkout de ${hab}, mantiene un saldo pendiente de ${formatPrice(saldo)}.${detalleAdicionales} Por favor contáctenos a la brevedad para regularizar el comprobante correspondiente. ¡Muchas gracias por su preferencia!`;

        navigator.clipboard.writeText(mensaje);
        setCopiedField('whatsapp-' + item.id);
        setTimeout(() => setCopiedField(null), 2000);
    }, []);

    return (
        <div ref={containerRef} className="w-full space-y-8 pb-16 font-sans">
            {/* Attention: Cinematic Wide Hero Header */}
            <header className="gsap-hero-section relative overflow-hidden rounded-3xl bg-zinc-900/90 border border-zinc-800/80 p-8 sm:p-10 backdrop-blur-2xl shadow-2xl">
                <div className="absolute -top-24 -right-24 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 max-w-6xl w-full">
                    <div className="space-y-3">
                        <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold tracking-wide uppercase">
                            <BanknotesIcon className="w-4 h-4 text-rose-400" />
                            <span>Cuentas por Cobrar &middot; Liquidaciones Pendientes</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight">
                            Alquileres con Checkout y Saldo Pendiente
                        </h1>

                        <p className="text-zinc-400 text-sm sm:text-base max-w-3xl leading-relaxed">
                            Control exhaustivo de huéspedes que completaron su salida del establecimiento registrando pendientes de pago. Gestione recordatorios, verifique adelantos y regularice estados contables.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <Button
                            onPress={() => {
                                setSearchQuery('');
                                setSelectedPrioridad('all');
                                setSelectedOrden('saldo-desc');
                            }}
                            variant="flat"
                            color="default"
                            className="bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 text-xs font-medium px-4 py-2 rounded-xl transition-all"
                        >
                            Restablecer Filtros
                        </Button>
                    </div>
                </div>
            </header>

            {/* Interest: Gapless Bento Grid */}
            <section className="grid grid-cols-12 grid-flow-dense gap-4 sm:gap-5 w-full">
                {/* Bento Card 1: Total Deuda Acumulada */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 lg:col-span-3 rounded-2xl bg-zinc-900/80 border border-rose-500/20 p-5 sm:p-6 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-rose-500/40 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-500" />
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
                            Deuda Total Acumulada
                        </span>
                        <div className="p-2.5 rounded-xl bg-rose-500/15 text-rose-400">
                            <BanknotesIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                        {formatPrice(stats.totalDeudaAcumulada)}
                    </div>
                    <p className="text-xs text-rose-400/90 mt-2 font-medium">
                        {stats.totalAdicionalesPendientes > 0
                            ? `Incluye ${formatPrice(stats.totalAdicionalesPendientes)} en ${stats.cantidadAdicionales} adicionales`
                            : 'Pendiente de regularización contable'}
                    </p>
                </div>

                {/* Bento Card 2: Habitaciones con Checkout */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 lg:col-span-3 rounded-2xl bg-zinc-900/80 border border-amber-500/20 p-5 sm:p-6 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-amber-500/40 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-500" />
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
                            Estadías con Deuda
                        </span>
                        <div className="p-2.5 rounded-xl bg-amber-500/15 text-amber-400">
                            <ClockIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                        {stats.totalCasos}{' '}
                        <span className="text-sm font-semibold text-zinc-400">alquileres</span>
                    </div>
                    <p className="text-xs text-amber-400/90 mt-2 font-medium">
                        Checkouts ejecutados sin liquidar
                    </p>
                </div>

                {/* Bento Card 3: Ticket Promedio Impago */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 lg:col-span-3 rounded-2xl bg-zinc-900/80 border border-sky-500/20 p-5 sm:p-6 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-sky-500/40 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/10 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-500" />
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
                            Ticket Promedio
                        </span>
                        <div className="p-2.5 rounded-xl bg-sky-500/15 text-sky-400">
                            <ScaleIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                        {formatPrice(stats.promedioDeuda)}
                    </div>
                    <p className="text-xs text-sky-400/90 mt-2 font-medium">
                        Promedio adeudado por estadía
                    </p>
                </div>

                {/* Bento Card 4: Casos de Alta Prioridad */}
                <div className="gsap-bento-card col-span-12 sm:col-span-6 lg:col-span-3 rounded-2xl bg-zinc-900/80 border border-violet-500/20 p-5 sm:p-6 backdrop-blur-xl shadow-lg relative overflow-hidden group hover:border-violet-500/40 transition-all duration-300">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/10 rounded-bl-full pointer-events-none group-hover:scale-110 transition-transform duration-500" />
                    <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
                            Mayor a S/ 200
                        </span>
                        <div className="p-2.5 rounded-xl bg-violet-500/15 text-violet-400">
                            <ExclamationTriangleIcon className="w-5 h-5" />
                        </div>
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                        {stats.casosCriticos}{' '}
                        <span className="text-sm font-semibold text-zinc-400">prioritarios</span>
                    </div>
                    <p className="text-xs text-violet-400/90 mt-2 font-medium">
                        Atención urgente para cobranza
                    </p>
                </div>
            </section>

            {/* Filter and Query Arsenal */}
            <div className="gsap-filter-bar flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-900/70 border border-zinc-800/80 backdrop-blur-md">
                <div className="flex-1 max-w-md">
                    <Input
                        isClearable
                        placeholder="Buscar por huésped, DNI, habitación o adicional..."
                        startContent={<MagnifyingGlassIcon className="w-4 h-4 text-zinc-400" />}
                        value={searchQuery}
                        onValueChange={(val) => {
                            setSearchQuery(val);
                            setPage(1);
                        }}
                        size="sm"
                        variant="bordered"
                        classNames={{
                            inputWrapper: 'bg-zinc-950/50 border-zinc-700/80 hover:border-zinc-500 focus-within:border-amber-400/80 rounded-xl text-zinc-200',
                            input: 'text-sm text-zinc-200 placeholder:text-zinc-500',
                        }}
                    />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                    {/* Priority Filter */}
                    <Dropdown>
                        <DropdownTrigger>
                            <Button
                                size="sm"
                                variant="bordered"
                                className="bg-zinc-800/70 border-zinc-700/80 text-zinc-300 rounded-xl text-xs font-medium capitalize"
                                endContent={<ChevronDownIcon className="w-3.5 h-3.5 text-zinc-400" />}
                                startContent={<FunnelIcon className="w-3.5 h-3.5 text-zinc-400" />}
                            >
                                {selectedPrioridad === 'all'
                                    ? 'Cualquier saldo'
                                    : selectedPrioridad === 'critica'
                                        ? 'Alta deuda (>= S/ 200)'
                                        : selectedPrioridad === 'moderada'
                                            ? 'Media (S/ 50 - 200)'
                                            : 'Menor (< S/ 50)'}
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            aria-label="Filtrar por monto de deuda"
                            selectedKeys={[selectedPrioridad]}
                            selectionMode="single"
                            onSelectionChange={(keys) => {
                                const selected = Array.from(keys)[0] as PrioridadFilter;
                                setSelectedPrioridad(selected || 'all');
                                setPage(1);
                            }}
                            className="bg-zinc-900 border border-zinc-800 text-zinc-200"
                        >
                            <DropdownItem key="all">Todas las deudas</DropdownItem>
                            <DropdownItem key="critica">Alta prioridad (&ge; S/ 200)</DropdownItem>
                            <DropdownItem key="moderada">Moderada (S/ 50 - S/ 200)</DropdownItem>
                            <DropdownItem key="menor">Menor (&lt; S/ 50)</DropdownItem>
                        </DropdownMenu>
                    </Dropdown>

                    {/* Sorting Dropdown */}
                    <Dropdown>
                        <DropdownTrigger>
                            <Button
                                size="sm"
                                variant="bordered"
                                className="bg-zinc-800/70 border-zinc-700/80 text-zinc-300 rounded-xl text-xs font-medium"
                                endContent={<ChevronDownIcon className="w-3.5 h-3.5 text-zinc-400" />}
                            >
                                {selectedOrden === 'saldo-desc'
                                    ? 'Mayor saldo primero'
                                    : selectedOrden === 'saldo-asc'
                                        ? 'Menor saldo primero'
                                        : selectedOrden === 'fecha-desc'
                                            ? 'Salida más reciente'
                                            : 'Salida más antigua'}
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            aria-label="Criterio de ordenación"
                            selectedKeys={[selectedOrden]}
                            selectionMode="single"
                            onSelectionChange={(keys) => {
                                const selected = Array.from(keys)[0] as OrdenamientoKey;
                                setSelectedOrden(selected || 'saldo-desc');
                            }}
                            className="bg-zinc-900 border border-zinc-800 text-zinc-200"
                        >
                            <DropdownItem key="saldo-desc">Mayor saldo primero</DropdownItem>
                            <DropdownItem key="saldo-asc">Menor saldo primero</DropdownItem>
                            <DropdownItem key="fecha-desc">Checkout más reciente</DropdownItem>
                            <DropdownItem key="fecha-asc">Checkout más antiguo</DropdownItem>
                        </DropdownMenu>
                    </Dropdown>

                    {/* Count badge */}
                    <div className="px-3 py-1.5 rounded-xl bg-zinc-800/80 border border-zinc-700/60 text-zinc-300 text-xs font-medium">
                        {filteredAndSortedItems.length} registros
                    </div>
                </div>
            </div>

            {/* Action & Table Arsenal */}
            <div className="gsap-table-wrapper rounded-3xl bg-zinc-900/90 border border-zinc-800/80 shadow-2xl overflow-hidden backdrop-blur-xl">
                <Table
                    aria-label="Tabla de alquileres por cobrar"
                    isHeaderSticky
                    classNames={{
                        base: 'max-h-[640px] overflow-scroll',
                        table: 'min-w-[1080px]',
                        thead: '[&>tr]:first:shadow-none bg-zinc-950/80 border-b border-zinc-800/90',
                        th: 'bg-zinc-950/90 text-zinc-400 font-bold text-xs uppercase tracking-wider py-4 px-4',
                        tr: 'border-b border-zinc-800/50 hover:bg-zinc-800/40 transition-colors',
                        td: 'py-4 px-4 text-sm text-zinc-200 align-middle',
                    }}
                >
                    <TableHeader>
                        <TableColumn>HABITACIÓN</TableColumn>
                        <TableColumn>HUÉSPED PRINCIPAL</TableColumn>
                        <TableColumn>ESTADÍA Y SALIDA</TableColumn>
                        <TableColumn>ADICIONALES</TableColumn>
                        <TableColumn>DESGLOSE</TableColumn>
                        <TableColumn>SALDO PENDIENTE</TableColumn>
                        <TableColumn align="center">GESTIÓN DE COBRO</TableColumn>
                    </TableHeader>

                    <TableBody
                        emptyContent={
                            <div className="py-16 text-center text-zinc-400 space-y-3">
                                <SparklesIcon className="w-10 h-10 mx-auto text-zinc-600" />
                                <p className="text-base font-semibold text-zinc-300">
                                    No hay alquileres pendientes de cobro
                                </p>
                                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                                    Todos los huéspedes que completaron checkout se encuentran al día con sus pagos o no coinciden con los filtros aplicados.
                                </p>
                            </div>
                        }
                    >
                        {paginatedItems.map((item) => {
                            const huesped = item.huespedes?.[0];
                            const habitacion = item.habitacion;
                            const {
                                costoHospedaje: costoTotal,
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
                                <TableRow key={item.id} className="group">
                                    {/* Habitacion */}
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <div className="flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-zinc-800 border border-zinc-700/80 text-white font-black text-base shadow-inner">
                                                <span>{habitacion?.numero ?? 'N/D'}</span>
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="font-semibold text-zinc-100 text-sm">
                                                    {habitacion?.nombre || habitacion?.tipoHabitacion?.nombre || 'Habitación Hotel'}
                                                </span>
                                                <span className="text-xs text-zinc-400">
                                                    Tarifa ref: {formatPrice(habitacion?.precio || costoTotal)}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>

                                    {/* Huesped */}
                                    <TableCell>
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2">
                                                <UserIcon className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                                                <span className="font-semibold text-zinc-100 text-sm">
                                                    {huesped?.nombreCompleto || 'Sin registrar'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs text-zinc-400">
                                                <span className="font-mono bg-zinc-800/80 px-2 py-0.5 rounded text-zinc-300 border border-zinc-700/60">
                                                    DOC: {huesped?.numeroDocumento || 'S/N'}
                                                </span>
                                                {huesped?.telefono && (
                                                    <span className="text-zinc-400">
                                                        Tel: {huesped.telefono}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </TableCell>

                                    {/* Estadia y Salida */}
                                    <TableCell>
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                                                <CalendarDaysIcon className="w-3.5 h-3.5 text-zinc-400" />
                                                <span>Salida: {formatDate(item.fechaSalida)}</span>
                                            </div>
                                            <div className="flex items-center gap-2 text-xs">
                                                <span className="text-zinc-500">
                                                    {noches} {noches === 1 ? 'noche' : 'noches'}
                                                </span>
                                                <Chip
                                                    size="sm"
                                                    variant="flat"
                                                    color="default"
                                                    className="bg-zinc-800 text-zinc-300 text-[10px] h-5"
                                                >
                                                    Checkout realizado
                                                </Chip>
                                            </div>
                                        </div>
                                    </TableCell>

                                    {/* Adicionales */}
                                    <TableCell>
                                        {adicionales.length === 0 ? (
                                            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-600">
                                                <ShoppingBagIcon className="w-3.5 h-3.5" />
                                                Sin consumos
                                            </span>
                                        ) : (
                                            <div className="flex flex-col gap-1.5 min-w-[200px] max-w-60">
                                                {adicionalesVisibles.map((a) => (
                                                    <div
                                                        key={a.id}
                                                        className="flex items-center justify-between gap-3 rounded-lg bg-violet-500/[0.06] border border-violet-500/15 px-2.5 py-1 text-xs transition-colors duration-300 hover:border-violet-400/40 hover:bg-violet-500/10"
                                                    >
                                                        <span className="flex items-center gap-1.5 min-w-0">
                                                            <span className="font-mono text-[10px] font-bold text-violet-300 shrink-0">
                                                                {a.cantidad}x
                                                            </span>
                                                            <span className="truncate text-zinc-200" title={getAdicionalNombre(a)}>
                                                                {getAdicionalNombre(a)}
                                                            </span>
                                                        </span>
                                                        <span className="font-mono text-zinc-300 shrink-0">
                                                            {formatPrice(getAdicionalTotal(a))}
                                                        </span>
                                                    </div>
                                                ))}
                                                <div className="flex items-center justify-between gap-2 px-1">
                                                    {adicionalesOcultos > 0 ? (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleInspect(item)}
                                                            className="text-[11px] font-semibold text-violet-300 hover:text-violet-200 transition-colors"
                                                        >
                                                            +{adicionalesOcultos} más
                                                        </button>
                                                    ) : (
                                                        <span className="text-[11px] text-zinc-500">
                                                            {adicionales.length} {adicionales.length === 1 ? 'ítem' : 'ítems'}
                                                        </span>
                                                    )}
                                                    <span className="text-[11px] font-mono font-semibold text-violet-300">
                                                        {formatPrice(totalAdicionales)}
                                                    </span>
                                                </div>
                                            </div>
                                        )}
                                    </TableCell>

                                    {/* Desglose */}
                                    <TableCell>
                                        <div className="flex flex-col text-xs space-y-0.5">
                                            <div className="flex justify-between gap-4 text-zinc-400">
                                                <span>Hospedaje:</span>
                                                <span className="font-mono text-zinc-300">
                                                    {formatPrice(costoTotal)}
                                                </span>
                                            </div>
                                            {totalAdicionales > 0 && (
                                                <div className="flex justify-between gap-4 text-violet-300/90">
                                                    <span>Adicionales:</span>
                                                    <span className="font-mono">
                                                        + {formatPrice(totalAdicionales)}
                                                    </span>
                                                </div>
                                            )}
                                            <div className="flex justify-between gap-4 text-emerald-400/90">
                                                <span>Adelanto pagado:</span>
                                                <span className="font-mono">
                                                    - {formatPrice(adelanto)}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>

                                    {/* Saldo Pendiente */}
                                    <TableCell>
                                        <div className="flex flex-col items-start gap-1">
                                            <div className={`font-black text-base font-mono tracking-tight ${esCritico ? 'text-rose-400' : 'text-amber-400'}`}>
                                                {formatPrice(saldo)}
                                            </div>
                                            <Chip
                                                size="sm"
                                                variant="flat"
                                                color={esCritico ? 'danger' : 'warning'}
                                                className={`text-[10px] h-5 font-semibold ${esCritico
                                                    ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                                                    : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                                                    }`}
                                            >
                                                {esCritico ? 'Prioridad Alta' : 'Pendiente'}
                                            </Chip>
                                        </div>
                                    </TableCell>

                                    {/* Acciones */}
                                    <TableCell align="center">
                                        <div className="flex items-center justify-center gap-2">
                                            {/* WhatsApp Message Generator */}
                                            <Tooltip content="Copiar mensaje de cobranza para WhatsApp">
                                                <Button
                                                    isIconOnly
                                                    size="sm"
                                                    variant="flat"
                                                    onPress={() => handleCopyWhatsAppMessage(item)}
                                                    className={`rounded-xl transition-all ${copiedField === 'whatsapp-' + item.id
                                                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                                        : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white border border-zinc-700'
                                                        }`}
                                                >
                                                    {copiedField === 'whatsapp-' + item.id ? (
                                                        <ClipboardDocumentCheckIcon className="w-4 h-4 text-emerald-400" />
                                                    ) : (
                                                        <DocumentDuplicateIcon className="w-4 h-4" />
                                                    )}
                                                </Button>
                                            </Tooltip>

                                            {/* Call guest if phone available */}
                                            {huesped?.telefono ? (
                                                <Tooltip content={`Llamar a ${huesped.telefono}`}>
                                                    <Button
                                                        as="a"
                                                        href={`tel:${huesped.telefono}`}
                                                        isIconOnly
                                                        size="sm"
                                                        variant="flat"
                                                        className="rounded-xl bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white border border-zinc-700"
                                                    >
                                                        <PhoneIcon className="w-4 h-4" />
                                                    </Button>
                                                </Tooltip>
                                            ) : null}

                                            {/* Full detail modal */}
                                            <Tooltip content="Ver expediente completo de la estadía">
                                                <Button
                                                    isIconOnly
                                                    size="sm"
                                                    variant="flat"
                                                    onPress={() => handleInspect(item)}
                                                    className="rounded-xl bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 border border-amber-500/30"
                                                >
                                                    <EyeIcon className="w-4 h-4" />
                                                </Button>
                                            </Tooltip>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>

                {/* Table Footer with Pagination */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-zinc-950/70 border-t border-zinc-800/80">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                        <span>Filas por página:</span>
                        <select
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                            className="bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-zinc-200 text-xs focus:outline-hidden"
                        >
                            <option value={5}>5</option>
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                        </select>
                        <span className="ml-2">
                            Mostrando {(page - 1) * rowsPerPage + 1} -{' '}
                            {Math.min(page * rowsPerPage, filteredAndSortedItems.length)} de{' '}
                            {filteredAndSortedItems.length}
                        </span>
                    </div>

                    {totalPages > 1 && (
                        <Pagination
                            isCompact
                            showControls
                            page={page}
                            total={totalPages}
                            onChange={(p) => setPage(p)}
                            classNames={{
                                wrapper: 'gap-1',
                                item: 'bg-zinc-800 text-zinc-300 text-xs rounded-lg hover:bg-zinc-700',
                                cursor: 'bg-amber-500 text-zinc-950 font-bold',
                            }}
                        />
                    )}
                </div>
            </div>

            {/* Modal: Expediente de Cobranza & Detalle de Estadía */}
            <Modal
                isOpen={isOpen}
                onOpenChange={onOpenChange}
                size="2xl"
                backdrop="blur"
                classNames={{
                    base: 'bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-3xl shadow-2xl',
                    header: 'border-b border-zinc-800/80 pb-4',
                    footer: 'border-t border-zinc-800/80 pt-4',
                }}
            >
                <ModalContent>
                    {(onClose) => {
                        if (!selectedItem) return null;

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

                        return (
                            <>
                                <ModalHeader className="flex flex-col gap-1">
                                    <div className="flex items-center gap-2">
                                        <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold">
                                            Liquidación Pendiente
                                        </span>
                                        <span className="text-xs text-zinc-500 font-mono">
                                            ID: {selectedItem.id.slice(0, 8)}...
                                        </span>
                                    </div>
                                    <h2 className="text-xl font-black text-white mt-1">
                                        Detalle de Cobro &middot; Habitación {hab?.numero ?? 'N/D'}
                                    </h2>
                                </ModalHeader>

                                <ModalBody className="py-6 space-y-6">
                                    {/* Breakdown Bento inside Modal */}
                                    <div className="grid grid-cols-3 gap-3">
                                        <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800 flex flex-col justify-between">
                                            <span className="text-xs text-zinc-400 font-medium">Costo Total</span>
                                            <span className="text-lg font-bold text-zinc-100 mt-2 font-mono">
                                                {formatPrice(costoTotal)}
                                            </span>
                                            {totalAdicionales > 0 && (
                                                <span className="text-[10px] text-zinc-500 mt-1">
                                                    {formatPrice(costoHospedaje)} hosp. + {formatPrice(totalAdicionales)} adic.
                                                </span>
                                            )}
                                        </div>

                                        <div className="p-4 rounded-2xl bg-zinc-950/60 border border-zinc-800 flex flex-col justify-between">
                                            <span className="text-xs text-emerald-400 font-medium">Adelanto Abonado</span>
                                            <span className="text-lg font-bold text-emerald-400 mt-2 font-mono">
                                                {formatPrice(adelanto)}
                                            </span>
                                        </div>

                                        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex flex-col justify-between">
                                            <span className="text-xs text-rose-400 font-semibold">Saldo Deudor</span>
                                            <span className="text-lg font-black text-rose-300 mt-2 font-mono">
                                                {formatPrice(saldo)}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Adicionales pendientes */}
                                    {adicionales.length > 0 && (
                                        <div className="rounded-2xl bg-zinc-950/40 border border-violet-500/20 overflow-hidden">
                                            <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-800/80 bg-violet-500/4">
                                                <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violet-300">
                                                    <ShoppingBagIcon className="w-4 h-4" />
                                                    Consumos adicionales sin pagar
                                                </h3>
                                                <span className="text-xs text-zinc-500">
                                                    {adicionales.length} {adicionales.length === 1 ? 'ítem' : 'ítems'}
                                                </span>
                                            </div>
                                            <ul className="divide-y divide-zinc-800/70 max-h-56 overflow-y-auto">
                                                {adicionales.map((a) => (
                                                    <li
                                                        key={a.id}
                                                        className="grid grid-cols-12 items-center gap-3 px-5 py-2.5 text-sm hover:bg-zinc-800/30 transition-colors"
                                                    >
                                                        <span className="col-span-6 min-w-0">
                                                            <span className="block truncate font-medium text-zinc-200">
                                                                {getAdicionalNombre(a)}
                                                            </span>
                                                            {a.producto?.nombre && a.observacion && a.observacion !== a.producto.nombre && (
                                                                <span className="block truncate text-[11px] text-zinc-500">
                                                                    {a.observacion}
                                                                </span>
                                                            )}
                                                        </span>
                                                        <span className="col-span-3 text-xs text-zinc-400 font-mono text-right">
                                                            {a.cantidad} x {formatPrice(Number(a.precio || 0))}
                                                        </span>
                                                        <span className="col-span-3 font-mono font-semibold text-zinc-100 text-right">
                                                            {formatPrice(getAdicionalTotal(a))}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                            <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-800/80 bg-zinc-950/60 text-sm">
                                                <span className="text-zinc-400">Subtotal adicionales</span>
                                                <span className="font-mono font-bold text-violet-300">
                                                    {formatPrice(totalAdicionales)}
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Informacion del Huésped */}
                                    <div className="p-5 rounded-2xl bg-zinc-950/40 border border-zinc-800 space-y-3">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                            Datos del Huésped Principal
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <p className="text-xs text-zinc-500">Nombre completo</p>
                                                <p className="font-semibold text-zinc-200 mt-0.5">
                                                    {huesped?.nombreCompleto || 'No especificado'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-zinc-500">Documento de identidad</p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className="font-mono text-zinc-200">
                                                        {huesped?.numeroDocumento || 'S/N'}
                                                    </span>
                                                    {huesped?.numeroDocumento && (
                                                        <Button
                                                            size="sm"
                                                            variant="light"
                                                            isIconOnly
                                                            className="h-6 w-6 min-w-6 text-zinc-400 hover:text-white"
                                                            onPress={() => handleCopy(huesped.numeroDocumento, 'modal-doc')}
                                                        >
                                                            {copiedField === 'modal-doc' ? (
                                                                <CheckCircleIcon className="w-3.5 h-3.5 text-emerald-400" />
                                                            ) : (
                                                                <DocumentDuplicateIcon className="w-3.5 h-3.5" />
                                                            )}
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                            <div>
                                                <p className="text-xs text-zinc-500">Teléfono / WhatsApp</p>
                                                <p className="font-semibold text-zinc-200 mt-0.5">
                                                    {huesped?.telefono || 'Sin teléfono registrado'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-zinc-500">Correo electrónico</p>
                                                <p className="font-semibold text-zinc-200 mt-0.5 truncate">
                                                    {huesped?.email || 'Sin correo registrado'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Fechas de la Estadía */}
                                    <div className="p-5 rounded-2xl bg-zinc-950/40 border border-zinc-800 space-y-3">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                                            Parámetros de la Estadía
                                        </h3>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                                            <div>
                                                <p className="text-xs text-zinc-500">Ingreso (Check-in)</p>
                                                <p className="font-medium text-zinc-200 mt-0.5">
                                                    {formatDate(selectedItem.fechaEntrada)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-zinc-500">Salida (Check-out)</p>
                                                <p className="font-medium text-zinc-200 mt-0.5">
                                                    {formatDate(selectedItem.fechaSalida)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-zinc-500">Duración</p>
                                                <p className="font-medium text-zinc-200 mt-0.5">
                                                    {noches} {noches === 1 ? 'noche' : 'noches'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {selectedItem.observation && (
                                        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                                            <span className="font-bold">Observación registrada: </span>
                                            {selectedItem.observation}
                                        </div>
                                    )}
                                </ModalBody>

                                <ModalFooter className="flex flex-col sm:flex-row items-center justify-between gap-3">
                                    <Button
                                        size="sm"
                                        variant="flat"
                                        onPress={() => handleCopyWhatsAppMessage(selectedItem)}
                                        className="w-full sm:w-auto bg-zinc-800 text-zinc-200 border border-zinc-700 hover:bg-zinc-700 text-xs font-medium"
                                        startContent={<DocumentDuplicateIcon className="w-4 h-4 text-emerald-400" />}
                                    >
                                        {copiedField === 'whatsapp-' + selectedItem.id
                                            ? 'Mensaje Copiado al Portapapeles'
                                            : 'Copiar Mensaje WhatsApp'}
                                    </Button>

                                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                                        {huesped?.telefono && (
                                            <Button
                                                as="a"
                                                href={`tel:${huesped.telefono}`}
                                                size="sm"
                                                variant="flat"
                                                className="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-xs font-semibold"
                                                startContent={<PhoneIcon className="w-4 h-4" />}
                                            >
                                                Llamar Huésped
                                            </Button>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="flat"
                                            color="default"
                                            onPress={onClose}
                                            className="bg-zinc-800 text-zinc-300 text-xs"
                                        >
                                            Cerrar
                                        </Button>
                                    </div>
                                </ModalFooter>
                            </>
                        );
                    }}
                </ModalContent>
            </Modal>
        </div>
    );
}
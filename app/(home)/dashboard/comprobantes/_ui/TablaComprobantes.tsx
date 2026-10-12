'use client';

import React, { useCallback, useMemo, useRef, useState } from 'react';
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
} from '@heroui/react';
import {
    ArrowTopRightOnSquareIcon,
    BanknotesIcon,
    BuildingOfficeIcon,
    CalendarIcon,
    CheckCircleIcon,
    ChevronDownIcon,
    ClipboardDocumentCheckIcon,
    DocumentDuplicateIcon,
    DocumentTextIcon,
    FunnelIcon,
    MagnifyingGlassIcon,
    ReceiptPercentIcon,
    TicketIcon,
    UserIcon,
    XCircleIcon,
} from '@heroicons/react/24/outline';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import formatPrice from '@/lib/format-price';

gsap.registerPlugin(useGSAP);

export interface ComprobanteItem {
    id: number;
    numero: string;
    monto: number;
    estado: boolean | null;
    direccion: string | null;
    telefono: string | null;
    numeroDocumento: string | null;
    nombre: string | null;
    createdAt: Date | string;
    updateAt: Date | string | null;
    createdByUserId: string | null;
    tipoDocumentoId: string | null;
    tipoComprobantePagoId: number;
    tipoComprobantePago: {
        id: number;
        nombre: string;
        serie: string;
        numero?: string;
        correlative?: number;
        estado?: boolean | null;
        nombreSunat?: string | null;
    };
    emisorNombre: string;
}

interface Props {
    comprobantes: ComprobanteItem[];
}

type TipoFilterKey = 'all' | 'ticket' | 'boleta' | 'factura';
type EstadoFilterKey = 'all' | 'valid' | 'canceled';

export default function TablaComprobantes({ comprobantes }: Props) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedTipo, setSelectedTipo] = useState<TipoFilterKey>('all');
    const [selectedEstado, setSelectedEstado] = useState<EstadoFilterKey>('all');
    const [rowsPerPage, setRowsPerPage] = useState(15);
    const [page, setPage] = useState(1);
    const [copiedId, setCopiedId] = useState<number | null>(null);

    // Dynamic metrics calculation for Gapless Bento Grid
    const stats = useMemo(() => {
        const totalCount = comprobantes.length;
        const validCount = comprobantes.filter((c) => c.estado !== false).length;
        const canceledCount = totalCount - validCount;

        let totalMontoValido = 0;
        let ticketsCount = 0;
        let ticketsMonto = 0;
        let boletasCount = 0;
        let boletasMonto = 0;
        let facturasCount = 0;
        let facturasMonto = 0;

        comprobantes.forEach((c) => {
            const monto = Number(c.monto) || 0;
            const isValido = c.estado !== false;
            const tipoNombre = c.tipoComprobantePago?.nombre?.toLowerCase() || '';

            if (isValido) {
                totalMontoValido += monto;
            }

            if (tipoNombre.includes('ticket')) {
                ticketsCount++;
                if (isValido) ticketsMonto += monto;
            } else if (tipoNombre.includes('boleta')) {
                boletasCount++;
                if (isValido) boletasMonto += monto;
            } else if (tipoNombre.includes('factura')) {
                facturasCount++;
                if (isValido) facturasMonto += monto;
            }
        });

        const validityRate = totalCount > 0 ? Math.round((validCount / totalCount) * 100) : 100;

        return {
            totalCount,
            validCount,
            canceledCount,
            totalMontoValido,
            ticketsCount,
            ticketsMonto,
            boletasCount,
            boletasMonto,
            facturasCount,
            facturasMonto,
            validityRate,
        };
    }, [comprobantes]);

    // GSAP Orchestrated Entrance
    useGSAP(
        () => {
            if (!containerRef.current) return;

            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

            tl.fromTo(
                '.gsap-hero-header',
                { opacity: 0, y: -16 },
                { opacity: 1, y: 0, duration: 0.45 }
            )
                .fromTo(
                    '.gsap-bento-card',
                    { opacity: 0, y: 20, scale: 0.96 },
                    {
                        opacity: 1,
                        y: 0,
                        scale: 1,
                        duration: 0.4,
                        stagger: 0.05,
                        ease: 'back.out(1.15)',
                    },
                    '-=0.25'
                )
                .fromTo(
                    '.gsap-filter-bar',
                    { opacity: 0, y: 12 },
                    { opacity: 1, y: 0, duration: 0.35 },
                    '-=0.2'
                )
                .fromTo(
                    '.gsap-table-container',
                    { opacity: 0, y: 16 },
                    { opacity: 1, y: 0, duration: 0.4 },
                    '-=0.15'
                );
        },
        { scope: containerRef }
    );

    // Copy to clipboard helper
    const handleCopyCode = useCallback((correlative: string, id: number) => {
        navigator.clipboard.writeText(correlative);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 2000);
    }, []);

    // Filter Logic
    const filteredItems = useMemo(() => {
        let result = [...comprobantes];

        // Type filter
        if (selectedTipo !== 'all') {
            result = result.filter((item) => {
                const tipo = item.tipoComprobantePago?.nombre?.toLowerCase() || '';
                return tipo.includes(selectedTipo);
            });
        }

        // Status filter
        if (selectedEstado === 'valid') {
            result = result.filter((item) => item.estado !== false);
        } else if (selectedEstado === 'canceled') {
            result = result.filter((item) => item.estado === false);
        }

        // Text Search (correlative, customer name, document number)
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase().trim();
            result = result.filter((item) => {
                const fullCorrelative = `${item.tipoComprobantePago?.serie || ''}-${item.numero || ''}`.toLowerCase();
                const numero = (item.numero || '').toLowerCase();
                const cliente = (item.nombre || '').toLowerCase();
                const documento = (item.numeroDocumento || '').toLowerCase();
                const emisor = (item.emisorNombre || '').toLowerCase();

                return (
                    fullCorrelative.includes(query) ||
                    numero.includes(query) ||
                    cliente.includes(query) ||
                    documento.includes(query) ||
                    emisor.includes(query)
                );
            });
        }

        return result;
    }, [comprobantes, selectedTipo, selectedEstado, searchQuery]);

    // Pagination
    const totalPages = Math.ceil(filteredItems.length / rowsPerPage) || 1;
    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        const end = start + rowsPerPage;
        return filteredItems.slice(start, end);
    }, [filteredItems, page, rowsPerPage]);

    // Format date string safely
    const formatDate = (dateValue: Date | string) => {
        const d = new Date(dateValue);
        if (isNaN(d.getTime())) return '-';
        return new Intl.DateTimeFormat('es-PE', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        }).format(d);
    };

    // Voucher visual badge resolver
    const getVoucherBadge = (nombreTipo: string) => {
        const lower = (nombreTipo || '').toLowerCase();
        if (lower.includes('ticket')) {
            return {
                label: 'Ticket',
                badgeClass: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
                icon: TicketIcon,
                tagColor: 'success' as const,
            };
        }
        if (lower.includes('boleta')) {
            return {
                label: 'Boleta',
                badgeClass: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
                icon: DocumentTextIcon,
                tagColor: 'primary' as const,
            };
        }
        if (lower.includes('factura')) {
            return {
                label: 'Factura',
                badgeClass: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
                icon: BuildingOfficeIcon,
                tagColor: 'secondary' as const,
            };
        }
        return {
            label: nombreTipo || 'Comprobante',
            badgeClass: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/30',
            icon: DocumentTextIcon,
            tagColor: 'default' as const,
        };
    };

    return (
        <div ref={containerRef} className="space-y-8">
            {/* Cinematic Hero Header */}
            <div className="gsap-hero-header relative overflow-hidden rounded-3xl border border-zinc-800/80 bg-linear-to-r from-zinc-950 via-zinc-900 to-zinc-950 p-6 md:p-8 shadow-2xl backdrop-blur-xl">
                <div className="pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-lime-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 rounded-full bg-emerald-500/10 blur-3xl" />

                <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div className="max-w-4xl space-y-2.5">
                        <div className="inline-flex items-center gap-2 rounded-full border border-lime-500/30 bg-lime-500/10 px-3 py-1 text-xs font-semibold text-lime-400 backdrop-blur-md">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-lime-400" />
                            </span>
                            Auditoria Fiscal y Facturacion Central
                        </div>
                        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl md:text-4xl">
                            Registro General de{' '}
                            <span className="bg-linear-to-r from-lime-400 via-emerald-400 to-teal-300 bg-clip-text text-transparent">
                                Comprobantes
                            </span>
                        </h1>
                        <p className="max-w-2xl text-sm leading-relaxed text-zinc-400 md:text-base">
                            Historial cronologico de tickets, boletas y facturas emitidas por recepcion, tienda y
                            servicios adicionales, con trazabilidad integral de caja y correlativos.
                        </p>
                    </div>

                    <div className="flex flex-col items-start gap-1 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 md:items-end">
                        <span className="text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                            Total Registros
                        </span>
                        <div className="text-3xl font-extrabold tracking-tight text-white font-mono">
                            {stats.totalCount}
                        </div>
                        <span className="text-[11px] text-zinc-400">
                            {stats.validCount} validos &middot; {stats.canceledCount} anulados
                        </span>
                    </div>
                </div>
            </div>

            {/* Gapless Bento Grid (5 Interlocking Metric Cards) */}
            <div className="grid grid-flow-dense grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
                {/* Bento Card 1: Total Facturado Valido (Span 2 in desktop) */}
                <div className="gsap-bento-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/80 bg-linear-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950/80 p-5 shadow-lg backdrop-blur-xl transition-transform duration-300 hover:scale-[1.01] sm:col-span-2 lg:col-span-2">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                            Recaudacion Neta Valida
                        </span>
                        <div className="rounded-xl bg-lime-500/10 p-2.5 text-lime-400 transition-transform duration-300 group-hover:scale-110">
                            <BanknotesIcon className="size-5" />
                        </div>
                    </div>
                    <div className="mt-4 flex items-baseline justify-between">
                        <div>
                            <div className="text-2xl font-extrabold tracking-tight text-white font-mono lg:text-3xl">
                                {formatPrice(stats.totalMontoValido)}
                            </div>
                            <div className="mt-1 text-xs text-zinc-400 font-mono">
                                Total consolidado de comprobantes activos
                            </div>
                        </div>
                        <Chip size="sm" variant="flat" color="success" className="text-[10px] font-bold">
                            ACTIVO
                        </Chip>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-1 rounded-b-2xl bg-linear-to-r from-lime-500 to-emerald-500 opacity-60 transition-opacity group-hover:opacity-100" />
                </div>

                {/* Bento Card 2: Tickets Emitidos */}
                <div className="gsap-bento-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/80 bg-linear-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950/80 p-5 shadow-lg backdrop-blur-xl transition-transform duration-300 hover:scale-[1.01]">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                            Tickets
                        </span>
                        <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400 transition-transform duration-300 group-hover:scale-110">
                            <TicketIcon className="size-5" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl font-extrabold tracking-tight text-emerald-400 font-mono">
                            {stats.ticketsCount}
                        </div>
                        <div className="mt-1 text-xs text-zinc-400 font-mono">
                            {formatPrice(stats.ticketsMonto)}
                        </div>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-1 rounded-b-2xl bg-emerald-500 opacity-40 transition-opacity group-hover:opacity-100" />
                </div>

                {/* Bento Card 3: Boletas Emitidas */}
                <div className="gsap-bento-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/80 bg-linear-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950/80 p-5 shadow-lg backdrop-blur-xl transition-transform duration-300 hover:scale-[1.01]">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                            Boletas
                        </span>
                        <div className="rounded-xl bg-sky-500/10 p-2.5 text-sky-400 transition-transform duration-300 group-hover:scale-110">
                            <DocumentTextIcon className="size-5" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl font-extrabold tracking-tight text-sky-400 font-mono">
                            {stats.boletasCount}
                        </div>
                        <div className="mt-1 text-xs text-zinc-400 font-mono">
                            {formatPrice(stats.boletasMonto)}
                        </div>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-1 rounded-b-2xl bg-sky-500 opacity-40 transition-opacity group-hover:opacity-100" />
                </div>

                {/* Bento Card 4: Facturas Emitidas */}
                <div className="gsap-bento-card group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-800/80 bg-linear-to-br from-zinc-900/90 via-zinc-900/60 to-zinc-950/80 p-5 shadow-lg backdrop-blur-xl transition-transform duration-300 hover:scale-[1.01]">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                            Facturas
                        </span>
                        <div className="rounded-xl bg-purple-500/10 p-2.5 text-purple-400 transition-transform duration-300 group-hover:scale-110">
                            <BuildingOfficeIcon className="size-5" />
                        </div>
                    </div>
                    <div className="mt-4">
                        <div className="text-2xl font-extrabold tracking-tight text-purple-400 font-mono">
                            {stats.facturasCount}
                        </div>
                        <div className="mt-1 text-xs text-zinc-400 font-mono">
                            {formatPrice(stats.facturasMonto)}
                        </div>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 h-1 rounded-b-2xl bg-purple-500 opacity-40 transition-opacity group-hover:opacity-100" />
                </div>
            </div>

            {/* Filter Glass Toolbar */}
            <div className="gsap-filter-bar flex flex-col gap-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-4 shadow-xl backdrop-blur-2xl md:flex-row md:items-center md:justify-between">
                {/* Search Bar */}
                <div className="w-full md:w-96">
                    <Input
                        isClearable
                        placeholder="Buscar correlativo, cliente, DNI o RUC..."
                        startContent={<MagnifyingGlassIcon className="size-4 text-zinc-400" />}
                        value={searchQuery}
                        onClear={() => {
                            setSearchQuery('');
                            setPage(1);
                        }}
                        onValueChange={(val) => {
                            setSearchQuery(val);
                            setPage(1);
                        }}
                        variant="bordered"
                        classNames={{
                            inputWrapper:
                                'bg-zinc-950/60 border-zinc-800 hover:border-lime-500/50 focus-within:!border-lime-500 transition-colors h-11 rounded-xl',
                            input: 'text-zinc-200 text-sm placeholder:text-zinc-500',
                            clearButton: 'text-zinc-400 hover:text-rose-400',
                        }}
                    />
                </div>

                {/* Filters Group */}
                <div className="flex flex-wrap items-center justify-start gap-2.5 sm:justify-end md:w-auto">
                    {/* Segmented Type Control */}
                    <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-950/60 p-1">
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedTipo('all');
                                setPage(1);
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${selectedTipo === 'all'
                                ? 'bg-lime-500/20 text-lime-400 border border-lime-500/40'
                                : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            Todos ({stats.totalCount})
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedTipo('ticket');
                                setPage(1);
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${selectedTipo === 'ticket'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                                : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            Tickets ({stats.ticketsCount})
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedTipo('boleta');
                                setPage(1);
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${selectedTipo === 'boleta'
                                ? 'bg-sky-500/20 text-sky-400 border border-sky-500/40'
                                : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            Boletas ({stats.boletasCount})
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedTipo('factura');
                                setPage(1);
                            }}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${selectedTipo === 'factura'
                                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                                : 'text-zinc-400 hover:text-zinc-200'
                                }`}
                        >
                            Facturas ({stats.facturasCount})
                        </button>
                    </div>

                    {/* Status Filter Dropdown */}
                    <Dropdown backdrop="transparent">
                        <DropdownTrigger>
                            <Button
                                variant="bordered"
                                className="h-11 rounded-xl border-zinc-800 bg-zinc-950/40 text-xs font-medium text-zinc-300 hover:border-zinc-700"
                                startContent={<FunnelIcon className="size-4 text-lime-400" />}
                                endContent={<ChevronDownIcon className="size-3.5 text-zinc-500" />}
                            >
                                {selectedEstado === 'all'
                                    ? 'Todos los estados'
                                    : selectedEstado === 'valid'
                                        ? 'Solo Validos'
                                        : 'Solo Anulados'}
                            </Button>
                        </DropdownTrigger>
                        <DropdownMenu
                            aria-label="Filtrar por estado"
                            className="min-w-44 rounded-2xl border border-zinc-800/90 bg-zinc-950/95 p-1.5 text-zinc-200 shadow-2xl backdrop-blur-2xl"
                        >
                            <DropdownItem
                                key="all"
                                className="rounded-xl px-3 py-2 text-xs font-medium data-[hover=true]:bg-zinc-800/80 data-[hover=true]:text-lime-300"
                                onPress={() => {
                                    setSelectedEstado('all');
                                    setPage(1);
                                }}
                            >
                                Todos los estados
                            </DropdownItem>
                            <DropdownItem
                                key="valid"
                                className="rounded-xl px-3 py-2 text-xs font-medium text-emerald-400 data-[hover=true]:bg-emerald-500/10"
                                onPress={() => {
                                    setSelectedEstado('valid');
                                    setPage(1);
                                }}
                            >
                                Solo Validos ({stats.validCount})
                            </DropdownItem>
                            <DropdownItem
                                key="canceled"
                                className="rounded-xl px-3 py-2 text-xs font-medium text-rose-400 data-[hover=true]:bg-rose-500/10"
                                onPress={() => {
                                    setSelectedEstado('canceled');
                                    setPage(1);
                                }}
                            >
                                Solo Anulados ({stats.canceledCount})
                            </DropdownItem>
                        </DropdownMenu>
                    </Dropdown>

                    {/* Rows per page selector */}
                    <div className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950/60 px-3 py-2 text-xs text-zinc-400">
                        <span>Filas:</span>
                        <select
                            value={rowsPerPage}
                            onChange={(e) => {
                                setRowsPerPage(Number(e.target.value));
                                setPage(1);
                            }}
                            className="bg-transparent font-bold text-zinc-200 outline-none cursor-pointer"
                        >
                            <option value={10} className="bg-zinc-950 text-white">10</option>
                            <option value={15} className="bg-zinc-950 text-white">15</option>
                            <option value={25} className="bg-zinc-950 text-white">25</option>
                            <option value={50} className="bg-zinc-950 text-white">50</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* High-Density Fiscal Table Container */}
            <div className="gsap-table-container overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-950/60 shadow-2xl backdrop-blur-2xl">
                <Table
                    aria-label="Tabla de comprobantes emitidos"
                    removeWrapper
                    classNames={{
                        base: 'min-w-full',
                        table: 'min-w-full text-left',
                        thead: '[&>tr]:border-b [&>tr]:border-zinc-800/80',
                        th: 'bg-zinc-900/80 text-zinc-400 font-bold text-[11px] uppercase tracking-wider py-4 px-4',
                        td: 'py-3.5 px-4 text-sm text-zinc-300 border-b border-zinc-900/60 transition-colors',
                        tr: 'hover:bg-zinc-900/40 group transition-colors',
                    }}
                >
                    <TableHeader>
                        <TableColumn>COMPROBANTE</TableColumn>
                        <TableColumn>TIPO</TableColumn>
                        <TableColumn>CLIENTE / DOCUMENTO</TableColumn>
                        <TableColumn>EMISOR</TableColumn>
                        <TableColumn>FECHA DE EMISION</TableColumn>
                        <TableColumn>IMPORTE</TableColumn>
                        <TableColumn>ESTADO</TableColumn>
                        <TableColumn className="text-right">ACCIONES</TableColumn>
                    </TableHeader>

                    <TableBody
                        items={paginatedItems}
                        emptyContent={
                            <div className="flex flex-col items-center justify-center py-16 text-center">
                                <div className="flex size-14 items-center justify-center rounded-2xl bg-zinc-900 text-zinc-500 ring-1 ring-zinc-800">
                                    <ReceiptPercentIcon className="size-7" />
                                </div>
                                <h3 className="mt-4 text-base font-semibold text-zinc-200">
                                    No se encontraron comprobantes
                                </h3>
                                <p className="mt-1 max-w-sm text-xs text-zinc-500">
                                    No hay registros que coincidan con los criterios de busqueda seleccionados.
                                </p>
                            </div>
                        }
                    >
                        {(item) => {
                            const serie = item.tipoComprobantePago?.serie || 'T001';
                            const numero = item.numero || '000000000';
                            const fullCorrelative = `${serie}-${numero}`;
                            const isValido = item.estado !== false;
                            const badgeConfig = getVoucherBadge(item.tipoComprobantePago?.nombre);
                            const BadgeIcon = badgeConfig.icon;
                            const isCopied = copiedId === item.id;

                            return (
                                <TableRow key={item.id}>
                                    {/* Comprobante Serie & Correlativo */}
                                    <TableCell>
                                        <div className="flex items-center gap-2.5">
                                            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-zinc-400 ring-1 ring-zinc-800">
                                                <BadgeIcon className="size-4" />
                                            </div>
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-1.5 font-mono font-bold text-white">
                                                    <span>{fullCorrelative}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopyCode(fullCorrelative, item.id)}
                                                        className="text-zinc-500 transition-colors hover:text-lime-400 cursor-pointer"
                                                        aria-label="Copiar correlativo"
                                                    >
                                                        {isCopied ? (
                                                            <ClipboardDocumentCheckIcon className="size-3.5 text-lime-400" />
                                                        ) : (
                                                            <DocumentDuplicateIcon className="size-3.5" />
                                                        )}
                                                    </button>
                                                </div>
                                                <span className="text-[11px] text-zinc-500 font-mono">
                                                    ID #{item.id}
                                                </span>
                                            </div>
                                        </div>
                                    </TableCell>

                                    {/* Tipo de Comprobante */}
                                    <TableCell>
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold ${badgeConfig.badgeClass}`}
                                        >
                                            <BadgeIcon className="size-3.5" />
                                            <span>{badgeConfig.label}</span>
                                        </span>
                                    </TableCell>

                                    {/* Cliente / Documento */}
                                    <TableCell>
                                        <div className="flex flex-col max-w-[220px]">
                                            <span className="truncate font-semibold text-zinc-100">
                                                {item.nombre || 'Cliente General'}
                                            </span>
                                            <span className="text-xs text-zinc-400 font-mono">
                                                {item.numeroDocumento
                                                    ? `Doc: ${item.numeroDocumento}`
                                                    : 'Sin identificador'}
                                            </span>
                                        </div>
                                    </TableCell>

                                    {/* Emisor / Cajero */}
                                    <TableCell>
                                        <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                                            <UserIcon className="size-3.5 text-zinc-500 shrink-0" />
                                            <span className="truncate max-w-[140px]">{item.emisorNombre}</span>
                                        </div>
                                    </TableCell>

                                    {/* Fecha de Emision */}
                                    <TableCell>
                                        <div className="flex items-center gap-1.5 text-xs text-zinc-300 font-mono">
                                            <CalendarIcon className="size-3.5 text-zinc-500 shrink-0" />
                                            <span>{formatDate(item.createdAt)}</span>
                                        </div>
                                    </TableCell>

                                    {/* Monto Total */}
                                    <TableCell>
                                        <span className="font-mono text-base font-extrabold text-white">
                                            {formatPrice(Number(item.monto) || 0)}
                                        </span>
                                    </TableCell>

                                    {/* Estado */}
                                    <TableCell>
                                        {isValido ? (
                                            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-400">
                                                <CheckCircleIcon className="size-3.5" />
                                                Valido
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] font-semibold text-rose-400">
                                                <XCircleIcon className="size-3.5" />
                                                Anulado
                                            </span>
                                        )}
                                    </TableCell>

                                    {/* Acciones */}
                                    <TableCell className="text-right">
                                        <Button
                                            as="a"
                                            href={`/dashboard/comprobante/${item.id}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            size="sm"
                                            variant="flat"
                                            className="h-8 rounded-xl bg-lime-500/10 px-3 text-xs font-bold text-lime-400 transition-all duration-200 hover:bg-lime-500/20 hover:scale-105"
                                            endContent={<ArrowTopRightOnSquareIcon className="size-3.5" />}
                                        >
                                            Ver Comprobante
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            );
                        }}
                    </TableBody>
                </Table>

                {/* Bottom Pagination Bar */}
                <div className="flex flex-col items-center justify-between gap-4 border-t border-zinc-800/80 bg-zinc-900/50 px-6 py-4 sm:flex-row">
                    <span className="text-xs text-zinc-400">
                        Mostrando{' '}
                        <strong className="text-zinc-200">
                            {filteredItems.length > 0 ? (page - 1) * rowsPerPage + 1 : 0}
                        </strong>{' '}
                        a{' '}
                        <strong className="text-zinc-200">
                            {Math.min(page * rowsPerPage, filteredItems.length)}
                        </strong>{' '}
                        de <strong className="text-zinc-200">{filteredItems.length}</strong> comprobantes
                        encontrados
                    </span>

                    {totalPages > 1 && (
                        <Pagination
                            isCompact
                            showControls
                            page={page}
                            total={totalPages}
                            onChange={setPage}
                            classNames={{
                                wrapper: 'gap-1',
                                item: 'bg-zinc-900 text-zinc-300 border border-zinc-800 rounded-lg text-xs font-semibold hover:bg-zinc-800',
                                cursor: 'bg-lime-500 text-zinc-950 font-bold rounded-lg',
                                prev: 'bg-zinc-900 text-zinc-300 border border-zinc-800 rounded-lg',
                                next: 'bg-zinc-900 text-zinc-300 border border-zinc-800 rounded-lg',
                            }}
                        />
                    )}
                </div>
            </div>
        </div>
    );
}

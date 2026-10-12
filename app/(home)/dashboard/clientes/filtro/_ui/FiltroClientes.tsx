'use client';

import React, { useState, useCallback, useMemo, useRef } from 'react';
import {
    DateRangePicker,
    Button,
    Input,
    Table,
    TableHeader,
    TableColumn,
    TableBody,
    TableRow,
    TableCell,
    Dropdown,
    DropdownTrigger,
    DropdownMenu,
    DropdownItem,
    Pagination,
    Spinner,
    addToast,
} from '@heroui/react';
import type { RangeValue } from '@react-types/shared';
import type { DateValue, Selection, SortDescriptor } from '@heroui/react';
import { today, getLocalTimeZone } from '@internationalized/date';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
    CalendarDaysIcon,
    MagnifyingGlassIcon,
    PrinterIcon,
    FunnelIcon,
    UserGroupIcon,
    BuildingOfficeIcon,
    GlobeAmericasIcon,
    SparklesIcon,
    ArrowDownTrayIcon,
    EllipsisVerticalIcon,
    ArrowPathIcon,
    PhoneIcon,
    EnvelopeIcon,
    IdentificationIcon,
    ClockIcon,
    CheckCircleIcon,
    ArrowRightIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';

import { getHuespedesByDateAction } from '@/server/actions/huesped/get-huespedes-by-date-action';
import {
    GuestCardData,
    printTarjetaPdf,
} from '@/app/(home)/dashboard/recepcion/ocupado/[id]/tarjeta/_ui/tarjetaRegistroPdf';
import { getNationality as resolveNationality } from '@/lib/nacionalidades';
import { Pais } from '@/interfaces';

export interface Empresa {
    nombre?: string | null;
    razonSocial?: string | null;
    slogan?: string | null;
    direccion?: string | null;
    telefono?: string | null;
    celular?: string | null;
    email?: string | null;
    ruc?: string | null;
    logo?: string | null;
}

export interface FilteredGuest {
    id: number;
    email: string | null;
    direccion?: string | null;
    telefono: string | null;
    habitacionId: string;
    pais: string;
    tipoHuesped: 'natural' | 'empresa' | null;
    numeroDocumento: string;
    nombreCompleto: string;
    agenciaViaje: string | null;
    observation: string | null;
    tipoDocumentoId: string;
    saldo: number | null;
    adicional: number | null;
    estadiaId: string;
    genero: 'M' | 'F' | 'O' | null;
    edad: number | null;
    ciudad?: string | null;
    procedencia?: string | null;
    destino?: string | null;
    medioTransporte?: string | null;
    motivoViaje?: 'turismo' | 'negocios' | 'otro' | null;
    tipoDocumento?: {
        nombre: string;
        id: string;
    } | null;
    habitacion?: {
        id: string;
        numero: string | number;
        tipoHabitacion?: {
            id: string;
            nombre: string;
        } | null;
    } | null;
    estadias?: {
        id: string;
        fechaEntrada: Date | string;
        fechaSalida: Date | string;
        precioAcordado: number;
        estadoPago: string;
        checkOut: boolean;
        estadia: string;
    } | null;
}

interface FiltroClientesProps {
    empresa?: Empresa | null;
    paises?: Pais[] | null;
}

const TABLE_COLUMNS = [
    { name: 'TIPO HUÉSPED', uid: 'tipo huesped', sortable: true },
    { name: 'DOC.', uid: 'tipo documento', sortable: true },
    { name: 'DOCUMENTO', uid: 'documento', sortable: true },
    { name: 'NOMBRE COMPLETO', uid: 'nombre', sortable: true },
    { name: 'HABITACIÓN', uid: 'habitacion', sortable: true },
    { name: 'INGRESO (CHECK-IN)', uid: 'ingreso', sortable: true },
    { name: 'SALIDA (CHECK-OUT)', uid: 'salida', sortable: true },
    { name: 'PAÍS / ORIGEN', uid: 'pais', sortable: true },
    { name: 'TELÉFONO', uid: 'telefono', sortable: true },
    { name: 'ACCIONES', uid: 'actions' },
];

export default function FiltroClientes({ empresa, paises }: FiltroClientesProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const heroRef = useRef<HTMLDivElement>(null);
    const filterCardRef = useRef<HTMLDivElement>(null);
    const metricsRef = useRef<HTMLDivElement>(null);
    const tableRef = useRef<HTMLDivElement>(null);

    // Date Range State
    const [dateRange, setDateRange] = useState<RangeValue<DateValue>>({
        start: today(getLocalTimeZone()).subtract({ days: 7 }),
        end: today(getLocalTimeZone()),
    });
    const [filterMode, setFilterMode] = useState<'checkin' | 'stay'>('checkin');

    // Query Results State
    const [huespedes, setHuespedes] = useState<FilteredGuest[]>([]);
    const [hasQueried, setHasQueried] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [printingGuestId, setPrintingGuestId] = useState<number | null>(null);

    // Table Filtering and Pagination State
    const [filterValue, setFilterValue] = useState<string>('');
    const [page, setPage] = useState<number>(1);
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: 'ingreso',
        direction: 'descending',
    });

    // GSAP Entrance Choreography
    useGSAP(
        () => {
            const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

            tl.from(heroRef.current, {
                opacity: 0,
                y: -24,
                duration: 0.7,
            })
                .from(
                    filterCardRef.current,
                    {
                        opacity: 0,
                        y: 30,
                        scale: 0.98,
                        duration: 0.6,
                    },
                    '-=0.3'
                )
                .from(
                    metricsRef.current ? metricsRef.current.children : [],
                    {
                        opacity: 0,
                        y: 20,
                        stagger: 0.08,
                        duration: 0.5,
                    },
                    '-=0.2'
                );
        },
        { scope: containerRef }
    );

    // Trigger Search
    const handleConsultar = useCallback(async () => {
        if (!dateRange || !dateRange.start || !dateRange.end) {
            addToast({
                title: 'Rango incompleto',
                description: 'Por favor seleccione la fecha de inicio y la fecha final.',
                color: 'warning',
            });
            return;
        }

        try {
            setLoading(true);
            const inicio = dateRange.start.toDate(getLocalTimeZone());
            const fin = dateRange.end.toDate(getLocalTimeZone());

            const res = await getHuespedesByDateAction({
                fechaInicial: inicio,
                fechaFinal: fin,
                mode: filterMode,
            });

            if (res.ok && res.data) {
                setHuespedes(res.data as FilteredGuest[]);
                setHasQueried(true);
                setPage(1);

                // Animate Table entrance if results exist
                setTimeout(() => {
                    if (tableRef.current) {
                        gsap.fromTo(
                            tableRef.current,
                            { opacity: 0, y: 25 },
                            { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }
                        );
                    }
                }, 50);
            } else {
                setHuespedes([]);
                setHasQueried(true);
                addToast({
                    title: 'Sin resultados',
                    description: res.msg || 'No se encontraron huéspedes en el rango especificado.',
                    color: 'danger',
                });
            }
        } catch (error) {
            console.error('Error al consultar huéspedes:', error);
            addToast({
                title: 'Error de servidor',
                description: 'No se pudo completar la consulta de huéspedes.',
                color: 'danger',
            });
        } finally {
            setLoading(false);
        }
    }, [dateRange, filterMode]);

    // Presets
    const applyPreset = (preset: 'today' | 'yesterday' | 'week' | 'month' | 'last30') => {
        const currentToday = today(getLocalTimeZone());
        if (preset === 'today') {
            setDateRange({ start: currentToday, end: currentToday });
        } else if (preset === 'yesterday') {
            const yesterday = currentToday.subtract({ days: 1 });
            setDateRange({ start: yesterday, end: yesterday });
        } else if (preset === 'week') {
            setDateRange({ start: currentToday.subtract({ days: 7 }), end: currentToday });
        } else if (preset === 'month') {
            const startOfMonth = currentToday.set({ day: 1 });
            setDateRange({ start: startOfMonth, end: currentToday });
        } else if (preset === 'last30') {
            setDateRange({ start: currentToday.subtract({ days: 30 }), end: currentToday });
        }
    };

    // Country name resolution helper
    const getNombrePais = useCallback(
        (abreviatura?: string | null): string => {
            if (!abreviatura) return 'Perú';
            const paisEncontrado = paises?.find(
                (p) =>
                    p.id.trim().toLowerCase() === abreviatura.trim().toLowerCase() ||
                    p.nombre.trim().toLowerCase() === abreviatura.trim().toLowerCase()
            );
            return paisEncontrado ? paisEncontrado.nombre : abreviatura;
        },
        [paises]
    );

    // Print Guest Registration Card
    const handlePrintTarjeta = useCallback(
        async (huesped: FilteredGuest) => {
            try {
                setPrintingGuestId(huesped.id);
                const paisNombre = getNombrePais(huesped.pais);
                const defaultGentilicio = huesped.genero === 'F' ? 'Peruana' : 'Peruano';
                const nacionalidad = resolveNationality(huesped.pais, huesped.genero) || defaultGentilicio;
                const docTipoName = huesped.tipoDocumento?.nombre || 'DNI';
                const habNumero = huesped.habitacion?.numero || '';
                const habTipo = huesped.habitacion?.tipoHabitacion?.nombre || '';
                const formattedEdad = huesped.edad != null ? String(huesped.edad) : '';

                const motivoViaje =
                    huesped.motivoViaje === 'turismo' || huesped.motivoViaje === 'negocios'
                        ? huesped.motivoViaje
                        : huesped.motivoViaje
                            ? 'otros'
                            : 'turismo';

                const cardData: GuestCardData = {
                    nombreCompleto: huesped.nombreCompleto || '',
                    numeroDocumento: huesped.numeroDocumento || '',
                    tipoDocumentoNombre: docTipoName,
                    direccion: huesped.direccion || '',
                    telefono: huesped.telefono || '',
                    email: huesped.email || '',
                    pais: paisNombre || huesped.pais || 'Perú',
                    ciudad: huesped.ciudad || 'Cusco',
                    edad: formattedEdad,
                    sexo: huesped.genero || 'M',
                    medioTransporte1: huesped.medioTransporte || '',
                    medioTransporte2: '',
                    procedencia: huesped.procedencia || '',
                    destino: huesped.destino || '',
                    nacionalidad: nacionalidad,
                    fechaLugarNacimiento: '',
                    estadoCivil: 'Soltero(a)',
                    profesion: '',
                    motivoViaje: motivoViaje,
                    formaPago: 'efectivo',
                    facturarA: '',
                    facturarRuc: '',
                    tipoFacturacion: 'alojamiento_consumo',
                    tarjetaCreditoNumero: '',
                    contactoEmergencia: huesped.telefono || '',
                    fechaEntrada: huesped.estadias?.fechaEntrada || new Date(),
                    fechaSalida: huesped.estadias?.fechaSalida || new Date(),
                    horaEntrada: '',
                    precioAcordado: huesped.estadias?.precioAcordado || 0,
                    numeroHabitacion: habNumero,
                    tipoHabitacion: habTipo,
                    numeroFolio: String(huesped.id).padStart(6, '0'),
                    empresaImagen: empresa?.logo || '',
                    empresaNombre: empresa?.nombre || 'HOTEL "SOL DEL ORIENTE"',
                    empresaRazonSocial: empresa?.razonSocial || 'SOL DEL CUSCO PERÚ S.R.L.',
                    empresaSlogan: empresa?.slogan || 'Disfrute la Excelencia de Nuestro Servicio',
                    empresaDireccion: empresa?.direccion || 'AV. TULLUMAYO N° 872 - CUSCO',
                    empresaTelefono: empresa?.telefono || '084 233990',
                    empresaEmail: empresa?.email || 'hsolorientecusco@gmail.com',
                    empresaRuc: empresa?.ruc || '20564517659',
                };

                await printTarjetaPdf(cardData);
            } catch (error) {
                // console.error('Error al imprimir tarjeta de registro:', error);
                addToast({
                    title: 'Error de impresión',
                    description: 'No se pudo generar la tarjeta de registro para imprimir.',
                    color: 'danger',
                });
            } finally {
                setPrintingGuestId(null);
            }
        },
        [empresa, getNombrePais]
    );

    // Export to CSV helper
    const handleExportCSV = () => {
        if (huespedes.length === 0) return;
        const headers = ['ID', 'Nombre Completo', 'Tipo Documento', 'N° Documento', 'Habitación', 'Fecha Entrada', 'Fecha Salida', 'País', 'Teléfono', 'Email'];
        const rows = huespedes.map((h) => [
            h.id,
            `"${h.nombreCompleto || ''}"`,
            `"${h.tipoDocumento?.nombre || ''}"`,
            `"${h.numeroDocumento || ''}"`,
            `"${h.habitacion?.numero || ''}"`,
            `"${h.estadias?.fechaEntrada ? new Date(h.estadias.fechaEntrada).toLocaleDateString('es-PE') : ''}"`,
            `"${h.estadias?.fechaSalida ? new Date(h.estadias.fechaSalida).toLocaleDateString('es-PE') : ''}"`,
            `"${h.pais || ''}"`,
            `"${h.telefono || ''}"`,
            `"${h.email || ''}"`,
        ]);
        const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `Reporte_Huespedes_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    // Filter Items by Search Query
    const filteredItems = useMemo(() => {
        if (!filterValue.trim()) return huespedes;
        const term = filterValue.toLowerCase();
        return huespedes.filter((h) =>
            (h.nombreCompleto || '').toLowerCase().includes(term) ||
            (h.numeroDocumento || '').toLowerCase().includes(term) ||
            (h.telefono || '').toLowerCase().includes(term) ||
            (h.pais || '').toLowerCase().includes(term) ||
            (String(h.habitacion?.numero || '')).toLowerCase().includes(term)
        );
    }, [huespedes, filterValue]);

    // Sorting
    const sortedItems = useMemo(() => {
        return [...filteredItems].sort((a, b) => {
            let first: any = '';
            let second: any = '';

            if (sortDescriptor.column === 'ingreso') {
                first = a.estadias?.fechaEntrada ? new Date(a.estadias.fechaEntrada).getTime() : 0;
                second = b.estadias?.fechaEntrada ? new Date(b.estadias.fechaEntrada).getTime() : 0;
            } else if (sortDescriptor.column === 'salida') {
                first = a.estadias?.fechaSalida ? new Date(a.estadias.fechaSalida).getTime() : 0;
                second = b.estadias?.fechaSalida ? new Date(b.estadias.fechaSalida).getTime() : 0;
            } else if (sortDescriptor.column === 'habitacion') {
                first = String(a.habitacion?.numero || '');
                second = String(b.habitacion?.numero || '');
            } else if (sortDescriptor.column === 'nombre') {
                first = a.nombreCompleto || '';
                second = b.nombreCompleto || '';
            } else {
                first = (a as any)[sortDescriptor.column as string] || '';
                second = (b as any)[sortDescriptor.column as string] || '';
            }

            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === 'descending' ? -cmp : cmp;
        });
    }, [filteredItems, sortDescriptor]);

    // Pagination
    const pages = Math.ceil(sortedItems.length / rowsPerPage) || 1;
    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return sortedItems.slice(start, start + rowsPerPage);
    }, [sortedItems, page, rowsPerPage]);

    // Metric Calculations for Gapless Bento Grid
    const metrics = useMemo(() => {
        const total = huespedes.length;
        const roomsSet = new Set(huespedes.map((h) => h.habitacion?.numero).filter(Boolean));
        const countriesSet = new Set(huespedes.map((h) => h.pais).filter(Boolean));
        let totalStayDays = 0;
        let stayCount = 0;

        huespedes.forEach((h) => {
            if (h.estadias?.fechaEntrada && h.estadias?.fechaSalida) {
                const diff = Math.max(
                    1,
                    Math.round(
                        (new Date(h.estadias.fechaSalida).getTime() - new Date(h.estadias.fechaEntrada).getTime()) /
                        (1000 * 60 * 60 * 24)
                    )
                );
                totalStayDays += diff;
                stayCount += 1;
            }
        });

        const avgNoches = stayCount > 0 ? (totalStayDays / stayCount).toFixed(1) : '0';

        return {
            totalHuespedes: total,
            habitacionesUnicas: roomsSet.size,
            paisesUnicos: countriesSet.size,
            promedioNoches: avgNoches,
        };
    }, [huespedes]);

    // Render Table Cells
    const renderCell = useCallback(
        (huesped: FilteredGuest, columnKey: React.Key) => {
            switch (columnKey) {
                case 'tipo huesped':
                    return (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-lime-500/10 border border-lime-500/20 text-lime-400 text-xs font-semibold capitalize">
                            <UserGroupIcon className="w-3.5 h-3.5" />
                            {huesped.tipoHuesped || 'Natural'}
                        </span>
                    );

                case 'tipo documento':
                    return (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-zinc-950/80 border border-zinc-800 text-zinc-300 text-[11px] font-mono uppercase">
                            {huesped.tipoDocumento?.nombre || 'DOC'}
                        </span>
                    );

                case 'documento':
                    return (
                        <span className="font-mono text-xs font-bold text-zinc-100 bg-zinc-950/60 px-2.5 py-1 rounded-lg border border-zinc-800/80">
                            {huesped.numeroDocumento || 'S/N'}
                        </span>
                    );

                case 'nombre':
                    return (
                        <div className="flex flex-col">
                            <span className="text-xs font-bold text-zinc-100 capitalize">
                                {huesped.nombreCompleto}
                            </span>
                            <span className="text-[11px] text-zinc-500 font-mono">
                                Folio: #{String(huesped.id).padStart(6, '0')}
                            </span>
                        </div>
                    );

                case 'habitacion':
                    return (
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold text-xs">
                                {huesped.habitacion?.numero || '-'}
                            </div>
                            <span className="text-xs text-zinc-300 truncate max-w-[120px]">
                                {huesped.habitacion?.tipoHabitacion?.nombre || 'Habitación'}
                            </span>
                        </div>
                    );

                case 'ingreso': {
                    const d = huesped.estadias?.fechaEntrada ? new Date(huesped.estadias.fechaEntrada) : null;
                    return (
                        <div className="flex items-center gap-1.5 text-xs text-zinc-200">
                            <CalendarDaysIcon className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                            <span>{d ? d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}</span>
                        </div>
                    );
                }

                case 'salida': {
                    const d = huesped.estadias?.fechaSalida ? new Date(huesped.estadias.fechaSalida) : null;
                    return (
                        <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                            <ClockIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>{d ? d.toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' }) : 'N/A'}</span>
                        </div>
                    );
                }

                case 'pais':
                    return (
                        <div className="inline-flex items-center gap-1.5 text-xs text-zinc-300 capitalize">
                            <GlobeAmericasIcon className="w-3.5 h-3.5 text-lime-400 shrink-0" />
                            <span>{huesped.pais || 'No especificado'}</span>
                        </div>
                    );

                case 'telefono':
                    return (
                        <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                            <PhoneIcon className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            <span>{huesped.telefono || 'Sin teléfono'}</span>
                        </div>
                    );

                case 'actions': {
                    const isPrinting = printingGuestId === huesped.id;
                    return (
                        <Dropdown
                            classNames={{
                                content: 'bg-zinc-900 border border-zinc-800 text-zinc-100 min-w-[150px] shadow-2xl rounded-2xl p-1.5',
                            }}
                        >
                            <DropdownTrigger>
                                <Button
                                    isIconOnly
                                    size="sm"
                                    variant="light"
                                    className="text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-xl cursor-pointer"
                                >
                                    <EllipsisVerticalIcon className="w-5 h-5" />
                                </Button>
                            </DropdownTrigger>
                            <DropdownMenu aria-label="Acciones de huésped">
                                <DropdownItem
                                    key="print"
                                    onPress={() => handlePrintTarjeta(huesped)}
                                    startContent={
                                        isPrinting ? (
                                            <Spinner size="sm" color="current" className="w-4 h-4 text-lime-400" />
                                        ) : (
                                            <PrinterIcon className="w-4 h-4 text-lime-400" />
                                        )
                                    }
                                    className="text-zinc-200 data-[hover=true]:bg-zinc-800 data-[hover=true]:text-lime-400 hover:text-lime-400 rounded-xl cursor-pointer transition-colors"
                                >
                                    {isPrinting ? 'Generando registro' : 'Imprimir'}
                                </DropdownItem>
                            </DropdownMenu>
                        </Dropdown>
                    );
                }

                default:
                    return (huesped as any)[String(columnKey)] as React.ReactNode;
            }
        },
        [printingGuestId, handlePrintTarjeta]
    );

    return (
        <main className="overflow-x-hidden w-full max-w-full space-y-8" ref={containerRef}>
            {/* Attention: Hero Architecture (Editorial Wide Split with Inline Image) */}
            <header ref={heroRef} className="relative rounded-3xl bg-linear-to-b from-zinc-900/90 to-zinc-950/90 border border-zinc-800/80 p-6 sm:p-10 backdrop-blur-2xl shadow-2xl overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-lime-500/5 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="max-w-4xl space-y-3">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-lime-500/10 border border-lime-500/20 text-lime-400 text-xs font-semibold">
                            <FunnelIcon className="w-3.5 h-3.5" />
                            <span>Auditoría y Consulta Cronológica</span>
                        </div>

                        <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
                            Filtrado de Clientes
                            <span
                                className="inline-block w-16 sm:w-20 h-7 sm:h-9 rounded-full align-middle bg-cover bg-center mx-2.5 border border-lime-500/30 shadow-inner"
                                style={{
                                    backgroundImage:
                                        'url(https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=300&q=80)',
                                }}
                            />
                            por Rango Temporal
                        </h1>

                        <p className="text-xs sm:text-sm text-zinc-400 font-normal max-w-2xl leading-relaxed">
                            Seleccione el intervalo de fechas para auditar entradas, salidas y generar tarjetas de registro individuales con precisión operativa.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <Link
                            href="/dashboard/clientes"
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/60 text-zinc-200 text-xs font-medium transition-all shadow-md active:scale-95"
                        >
                            <UserGroupIcon className="w-4 h-4 text-lime-400" />
                            <span>Directorio General</span>
                            <ArrowRightIcon className="w-3.5 h-3.5 text-zinc-400" />
                        </Link>
                    </div>
                </div>
            </header>

            {/* Interest: Filter Console (DateRangePicker, Presets & Execute Button) */}
            <section
                ref={filterCardRef}
                className="rounded-3xl bg-zinc-900/85 border border-zinc-800/90 p-6 sm:p-8 backdrop-blur-2xl shadow-xl space-y-6"
            >
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                    {/* Date Picker Control */}
                    <div className="flex-1 space-y-2">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                            <CalendarDaysIcon className="w-4 h-4 text-lime-400" />
                            <span>Intervalo de Fechas (Inicio y Fin)</span>
                        </label>
                        <DateRangePicker
                            aria-label="Rango de fechas para filtro de huéspedes"
                            className="w-full"
                            value={dateRange}
                            onChange={(val) => val && setDateRange(val)}
                            classNames={{
                                inputWrapper:
                                    '!bg-zinc-950/90 !border !border-zinc-800 hover:!border-lime-500/50 !text-white !h-14 !rounded-2xl shadow-inner [&_*]:!text-white',
                                input: '!text-white font-semibold text-sm',
                                segment: '!text-white font-semibold',
                                separator: '!text-zinc-500 font-bold',
                            }}
                        />
                    </div>

                    {/* Filter Mode Selector */}
                    <div className="space-y-2 lg:w-64">
                        <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                            <ClockIcon className="w-4 h-4 text-amber-400" />
                            <span>Criterio de Búsqueda</span>
                        </label>
                        <div className="grid grid-cols-2 p-1 rounded-2xl bg-zinc-950 border border-zinc-800 h-14 items-center">
                            <button
                                type="button"
                                onClick={() => setFilterMode('checkin')}
                                className={`h-11 rounded-xl text-xs font-semibold transition-all cursor-pointer ${filterMode === 'checkin'
                                    ? 'bg-lime-500/20 text-lime-400 border border-lime-500/30 shadow-xs'
                                    : 'text-zinc-400 hover:text-zinc-200'
                                    }`}
                            >
                                Check-in
                            </button>
                            <button
                                type="button"
                                onClick={() => setFilterMode('stay')}
                                className={`h-11 rounded-xl text-xs font-semibold transition-all cursor-pointer ${filterMode === 'stay'
                                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-xs'
                                    : 'text-zinc-400 hover:text-zinc-200'
                                    }`}
                            >
                                Estadía Activa
                            </button>
                        </div>
                    </div>

                    {/* CTA Submit Button */}
                    <div className="lg:w-56">
                        <Button
                            size="lg"
                            onPress={handleConsultar}
                            isDisabled={loading}
                            className="w-full h-14 rounded-2xl bg-linear-to-r from-lime-500 to-lime-600 hover:from-lime-400 hover:to-lime-500 text-zinc-950 font-extrabold text-sm tracking-wide shadow-lg shadow-lime-500/20 transition-all active:scale-98 cursor-pointer flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <Spinner size="sm" color="current" />
                                    <span>Buscando...</span>
                                </>
                            ) : (
                                <>
                                    <MagnifyingGlassIcon className="w-5 h-5 stroke-[2.5]" />
                                    <span>Filtrar Huéspedes</span>
                                </>
                            )}
                        </Button>
                    </div>
                </div>

                {/* Quick Presets Bar */}
                <div className="pt-2 border-t border-zinc-800/60 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-zinc-500 uppercase tracking-wider mr-2">
                        Atajos Rápidos:
                    </span>
                    <button
                        type="button"
                        onClick={() => applyPreset('today')}
                        className="px-3 py-1.5 rounded-xl bg-zinc-950/70 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                        Hoy
                    </button>
                    <button
                        type="button"
                        onClick={() => applyPreset('yesterday')}
                        className="px-3 py-1.5 rounded-xl bg-zinc-950/70 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                        Ayer
                    </button>
                    <button
                        type="button"
                        onClick={() => applyPreset('week')}
                        className="px-3 py-1.5 rounded-xl bg-zinc-950/70 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                        Últimos 7 días
                    </button>
                    <button
                        type="button"
                        onClick={() => applyPreset('month')}
                        className="px-3 py-1.5 rounded-xl bg-zinc-950/70 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                        Este mes
                    </button>
                    <button
                        type="button"
                        onClick={() => applyPreset('last30')}
                        className="px-3 py-1.5 rounded-xl bg-zinc-950/70 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                        Últimos 30 días
                    </button>
                </div>
            </section>

            {/* Interest: Gapless Bento Grid Metrics (4 Cards Mathematically Locked) */}
            {hasQueried && (
                <section
                    ref={metricsRef}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 grid-flow-dense"
                >
                    <div className="p-5 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-lg flex items-center justify-between group hover:border-lime-500/40 transition-colors">
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Huéspedes Filtrados</p>
                            <p className="text-3xl font-extrabold text-white tracking-tight">{metrics.totalHuespedes}</p>
                            <p className="text-[11px] text-lime-400 font-medium">Registros coincidentes</p>
                        </div>
                        <div className="p-3 rounded-2xl bg-lime-500/10 border border-lime-500/20 text-lime-400 group-hover:scale-110 transition-transform">
                            <UserGroupIcon className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="p-5 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-lg flex items-center justify-between group hover:border-amber-500/40 transition-colors">
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Habitaciones</p>
                            <p className="text-3xl font-extrabold text-white tracking-tight">{metrics.habitacionesUnicas}</p>
                            <p className="text-[11px] text-amber-400 font-medium">Unidades asignadas</p>
                        </div>
                        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 group-hover:scale-110 transition-transform">
                            <BuildingOfficeIcon className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="p-5 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-lg flex items-center justify-between group hover:border-cyan-500/40 transition-colors">
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Países de Origen</p>
                            <p className="text-3xl font-extrabold text-white tracking-tight">{metrics.paisesUnicos}</p>
                            <p className="text-[11px] text-cyan-400 font-medium">Nacionalidades distintas</p>
                        </div>
                        <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 group-hover:scale-110 transition-transform">
                            <GlobeAmericasIcon className="w-6 h-6" />
                        </div>
                    </div>

                    <div className="p-5 rounded-3xl bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl shadow-lg flex items-center justify-between group hover:border-purple-500/40 transition-colors">
                        <div className="space-y-1">
                            <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Promedio Noches</p>
                            <p className="text-3xl font-extrabold text-white tracking-tight">{metrics.promedioNoches}</p>
                            <p className="text-[11px] text-purple-400 font-medium">Duración promedio estadía</p>
                        </div>
                        <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 group-hover:scale-110 transition-transform">
                            <ClockIcon className="w-6 h-6" />
                        </div>
                    </div>
                </section>
            )}

            {/* Desire: Table Component with Filtered Results */}
            {hasQueried && (
                <section ref={tableRef} className="space-y-4">
                    {/* Table Controls */}
                    <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-zinc-900/60 p-4 rounded-3xl border border-zinc-800/80 backdrop-blur-xl">
                        <Input
                            isClearable
                            className="w-full sm:max-w-md"
                            placeholder="Buscar por nombre, documento, país o habitación..."
                            value={filterValue}
                            onValueChange={setFilterValue}
                            startContent={<MagnifyingGlassIcon className="w-4 h-4 text-zinc-400" />}
                            classNames={{
                                inputWrapper: '!bg-zinc-950/80 !border !border-zinc-800 hover:!border-zinc-700 !rounded-2xl',
                                input: '!text-zinc-100 text-xs',
                            }}
                        />

                        <div className="flex items-center gap-2 self-end sm:self-center">
                            <Button
                                size="sm"
                                variant="flat"
                                onPress={handleExportCSV}
                                isDisabled={huespedes.length === 0}
                                className="bg-zinc-950 border border-zinc-800 text-zinc-300 hover:bg-zinc-800 text-xs rounded-xl cursor-pointer"
                                startContent={<ArrowDownTrayIcon className="w-4 h-4 text-lime-400" />}
                            >
                                Exportar CSV
                            </Button>
                            <Button
                                size="sm"
                                variant="flat"
                                onPress={() => window.print()}
                                className="bg-zinc-950 border border-zinc-800 text-zinc-300 hover:bg-zinc-800 text-xs rounded-xl cursor-pointer"
                                startContent={<PrinterIcon className="w-4 h-4 text-amber-400" />}
                            >
                                Imprimir Vista
                            </Button>
                        </div>
                    </div>

                    {/* Main Table */}
                    <Table
                        isHeaderSticky
                        aria-label="Tabla de huéspedes filtrados por fecha"
                        bottomContent={
                            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-2">
                                <span className="text-xs text-zinc-400">
                                    Total de {sortedItems.length} huéspedes encontrados
                                </span>
                                <Pagination
                                    isCompact
                                    showControls
                                    color="success"
                                    page={page}
                                    total={pages}
                                    onChange={setPage}
                                    classNames={{
                                        wrapper: 'gap-1',
                                        item: 'bg-zinc-950 text-zinc-300 text-xs border border-zinc-800 rounded-lg',
                                        cursor: 'bg-lime-500 text-zinc-950 font-bold',
                                    }}
                                />
                            </div>
                        }
                        classNames={{
                            wrapper: 'max-h-[600px] bg-zinc-900/80 border border-zinc-800/80 backdrop-blur-xl rounded-3xl shadow-2xl p-4 overflow-x-auto custom-scrollbar',
                            th: 'bg-zinc-950/80 text-zinc-400 font-bold uppercase tracking-wider text-[11px] border-b border-zinc-800 py-3.5',
                            td: 'border-b border-zinc-800/40 py-3.5 text-xs text-zinc-200',
                            tr: 'hover:bg-zinc-800/40 transition-colors',
                        }}
                        sortDescriptor={sortDescriptor}
                        onSortChange={setSortDescriptor}
                    >
                        <TableHeader columns={TABLE_COLUMNS}>
                            {(column) => (
                                <TableColumn
                                    key={column.uid}
                                    align={column.uid === 'actions' ? 'center' : 'start'}
                                    allowsSorting={column.sortable}
                                >
                                    {column.name}
                                </TableColumn>
                            )}
                        </TableHeader>
                        <TableBody
                            emptyContent={
                                <div className="py-12 text-center space-y-2">
                                    <UserGroupIcon className="w-10 h-10 text-zinc-600 mx-auto" />
                                    <p className="text-sm font-semibold text-zinc-300">No se encontraron huéspedes</p>
                                    <p className="text-xs text-zinc-500">Pruebe ajustando el rango de fechas o el término de búsqueda.</p>
                                </div>
                            }
                            items={paginatedItems}
                        >
                            {(item) => (
                                <TableRow key={item.id}>
                                    {(columnKey) => <TableCell>{renderCell(item, columnKey) as React.ReactNode}</TableCell>}
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </section>
            )}

            {/* Empty State before any query */}
            {!hasQueried && (
                <section className="rounded-3xl bg-zinc-900/40 border border-zinc-800/60 p-12 text-center space-y-4 backdrop-blur-md">
                    <div className="w-14 h-14 rounded-2xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-lime-400 mx-auto shadow-inner">
                        <CalendarDaysIcon className="w-7 h-7" />
                    </div>
                    <div className="max-w-md mx-auto space-y-1">
                        <h2 className="text-lg font-bold text-zinc-200">Defina el Rango Temporal</h2>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                            Ajuste la fecha de inicio y fecha final en el panel superior y pulse en &quot;Filtrar Huéspedes&quot; para generar la tabla de auditoría.
                        </p>
                    </div>
                </section>
            )}

            {/* Floating Toast when printing registration card */}
            {printingGuestId !== null && (
                <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-zinc-900/95 border border-lime-500/40 px-4 py-3 rounded-2xl shadow-2xl backdrop-blur-xl text-xs text-zinc-200 animate-pulse">
                    <Spinner size="sm" color="success" />
                    <span>Preparando tarjeta de registro para imprimir...</span>
                </div>
            )}
        </main>
    );
}

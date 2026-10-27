'use client';

import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import {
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
import type { SortDescriptor } from '@heroui/react';
import {
    CalendarDaysIcon,
    MagnifyingGlassIcon,
    PrinterIcon,
    ArrowDownTrayIcon,
    EllipsisVerticalIcon,
    ArrowLeftIcon,
    XMarkIcon,
    ArrowPathIcon,
} from '@heroicons/react/24/outline';
import Link from 'next/link';
import clsx from 'clsx';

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

type DatePresetKey = 'today' | 'yesterday' | 'week' | 'month' | 'last30' | 'year' | 'custom';
type SegmentFilterKey =
    | 'todos'
    | 'en_habitacion'
    | 'checkout'
    | 'nacionales'
    | 'extranjeros'
    | 'empresas';

// Sentence-case headers (references/app-screens.md §7.2: 12px grey sentence-case labels, no uppercase tracking)
const TABLE_COLUMNS = [
    { name: 'Huésped', uid: 'nombre', sortable: true },
    { name: 'Identificación', uid: 'documento', sortable: true },
    { name: 'Habitación', uid: 'habitacion', sortable: true },
    { name: 'Ingreso (Check-in)', uid: 'ingreso', sortable: true },
    { name: 'Salida (Check-out)', uid: 'salida', sortable: true },
    { name: 'Estadía', uid: 'estadia', sortable: true },
    { name: 'Procedencia', uid: 'pais', sortable: true },
    { name: 'Contacto', uid: 'telefono', sortable: false },
    { name: 'Acciones', uid: 'actions', sortable: false },
];

// Pale dark identity tints spaced ~60 degrees apart (references/app-screens.md: "Its people and objects as themselves")
const AVATAR_TINTS = [
    'bg-[#1b2828] text-[#5fc39c] border-[#253838]',
    'bg-[#1a2230] text-[#7aa8e8] border-[#243044]',
    'bg-[#2a2416] text-[#d9a441] border-[#3a321f]',
    'bg-[#281d24] text-[#d88ca8] border-[#382933]',
    'bg-[#1f261b] text-[#94c973] border-[#2c3626]',
    'bg-[#261f1b] text-[#d69874] border-[#362c26]',
];

function getInitials(name?: string | null): string {
    if (!name) return 'H';
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'H';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function isNationalGuest(pais?: string | null): boolean {
    if (!pais) return true;
    const norm = pais.trim().toLowerCase();
    return norm === '' || norm === 'pe' || norm === 'per' || norm === 'peru' || norm === 'perú';
}

function calculateStayNights(
    entrada?: Date | string | null,
    salida?: Date | string | null
): number {
    if (!entrada || !salida) return 1;
    const start = new Date(entrada).getTime();
    const end = new Date(salida).getTime();
    if (Number.isNaN(start) || Number.isNaN(end)) return 1;
    return Math.max(1, Math.round((end - start) / (1000 * 60 * 60 * 24)));
}

function toInputDateString(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // taste-skill-ignore: ISO YYYY-MM-DD date input format
    const day = String(date.getDate()).padStart(2, '0'); // taste-skill-ignore: ISO YYYY-MM-DD date input format
    return `${year}-${month}-${day}`;
}

function parseLocalInputDate(str: string): Date | null {
    if (!str) return null;
    const parts = str.split('-').map(Number);
    if (parts.length !== 3 || !parts[0] || !parts[1] || !parts[2]) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
}

function getDefaultDateStrings(): { start: string; end: string } {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 7);
    return {
        start: toInputDateString(start),
        end: toInputDateString(end),
    };
}

export default function FiltroClientes({ empresa, paises }: FiltroClientesProps) {
    const initialLoadRef = useRef(false);

    // Two Independent Date Inputs State (YYYY-MM-DD in local time, capped at today)
    const maxTodayStr = useMemo(() => toInputDateString(new Date()), []);
    const [fechaInicio, setFechaInicio] = useState<string>(() => getDefaultDateStrings().start);
    const [fechaFin, setFechaFin] = useState<string>(() => getDefaultDateStrings().end);
    const [activePreset, setActivePreset] = useState<DatePresetKey>('week');
    const [filterMode, setFilterMode] = useState<'checkin' | 'stay'>('checkin');

    // Query Results State
    const [huespedes, setHuespedes] = useState<FilteredGuest[]>([]);
    const [hasQueried, setHasQueried] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [printingGuestId, setPrintingGuestId] = useState<number | null>(null);

    // Local Table Filtering, Segment & Pagination State
    const [segmentFilter, setSegmentFilter] = useState<SegmentFilterKey>('todos');
    const [docTypeFilter, setDocTypeFilter] = useState<string>('all');
    const [filterValue, setFilterValue] = useState<string>('');
    const [page, setPage] = useState<number>(1);
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);
    const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
        column: 'ingreso',
        direction: 'descending',
    });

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

    // Execute query for a given pair of YYYY-MM-DD strings & mode
    const executeQuery = useCallback(
        async (
            startStr: string,
            endStr: string,
            modeToQuery: 'checkin' | 'stay',
            silentEmptyToast = false
        ) => {
            let inicioDate = parseLocalInputDate(startStr);
            let finDate = parseLocalInputDate(endStr);

            if (!inicioDate || !finDate) {
                addToast({
                    title: 'Fechas incompletas',
                    description: 'Ingrese la fecha inicial y la fecha final para consultar.',
                    color: 'warning',
                });
                return;
            }

            // Cap future dates at today (no future dates allowed)
            const todayLimit = parseLocalInputDate(maxTodayStr);
            if (todayLimit) {
                if (finDate.getTime() > todayLimit.getTime()) {
                    finDate = todayLimit;
                    setFechaFin(maxTodayStr);
                }
                if (inicioDate.getTime() > todayLimit.getTime()) {
                    inicioDate = todayLimit;
                    setFechaInicio(maxTodayStr);
                }
            }

            // Auto-normalize if start date is after end date
            if (inicioDate.getTime() > finDate.getTime()) {
                const temp = inicioDate;
                inicioDate = finDate;
                finDate = temp;
                setFechaInicio(toInputDateString(inicioDate));
                setFechaFin(toInputDateString(finDate));
            }

            try {
                setLoading(true);
                const res = await getHuespedesByDateAction({
                    fechaInicial: inicioDate,
                    fechaFinal: finDate,
                    mode: modeToQuery,
                });

                if (res.ok && res.data) {
                    setHuespedes(res.data as FilteredGuest[]);
                    setHasQueried(true);
                    setLastUpdated(new Date());
                    setPage(1);
                } else {
                    setHuespedes([]);
                    setHasQueried(true);
                    setLastUpdated(new Date());
                    if (!silentEmptyToast) {
                        addToast({
                            title: 'Sin registros en el periodo',
                            description:
                                res.msg || 'No se encontraron huéspedes en el intervalo seleccionado.',
                            color: 'warning',
                        });
                    }
                }
            } catch (error) {
                console.error('Error al consultar huéspedes:', error);
                addToast({
                    title: 'Error de consulta',
                    description: 'No se pudo obtener el listado de huéspedes por fecha.',
                    color: 'danger',
                });
            } finally {
                setLoading(false);
            }
        },
        [maxTodayStr]
    );

    // Load initial 7-day window automatically on first mount; if empty, widen once to current year
    useEffect(() => {
        if (!initialLoadRef.current) {
            initialLoadRef.current = true;
            (async () => {
                try {
                    setLoading(true);
                    const now = new Date();
                    const weekAgo = new Date();
                    weekAgo.setDate(now.getDate() - 7);

                    const resWeek = await getHuespedesByDateAction({
                        fechaInicial: weekAgo,
                        fechaFinal: now,
                        mode: 'checkin',
                    });

                    if (resWeek.ok && resWeek.data && resWeek.data.length > 0) {
                        setHuespedes(resWeek.data as FilteredGuest[]);
                        setHasQueried(true);
                        setLastUpdated(new Date());
                        return;
                    }

                    // Fallback to current year if the last 7 days had no check-ins
                    const startOfYear = new Date(now.getFullYear(), 0, 1);
                    const resYear = await getHuespedesByDateAction({
                        fechaInicial: startOfYear,
                        fechaFinal: now,
                        mode: 'checkin',
                    });

                    if (resYear.ok && resYear.data && resYear.data.length > 0) {
                        setFechaInicio(toInputDateString(startOfYear));
                        setFechaFin(toInputDateString(now));
                        setActivePreset('year');
                        setHuespedes(resYear.data as FilteredGuest[]);
                    } else {
                        setHuespedes([]);
                    }
                    setHasQueried(true);
                    setLastUpdated(new Date());
                } catch (err) {
                    console.error('Error en carga inicial de filtro:', err);
                } finally {
                    setLoading(false);
                }
            })();
        }
    }, []);

    const handleConsultar = useCallback(() => {
        executeQuery(fechaInicio, fechaFin, filterMode, false);
    }, [fechaInicio, fechaFin, filterMode, executeQuery]);

    // Quick Date Presets (update both inputs and query immediately)
    const applyPreset = useCallback(
        (preset: Exclude<DatePresetKey, 'custom'>) => {
            const end = new Date();
            const start = new Date();

            if (preset === 'today') {
                // start & end are today
            } else if (preset === 'yesterday') {
                start.setDate(end.getDate() - 1);
                end.setDate(end.getDate() - 1);
            } else if (preset === 'week') {
                start.setDate(end.getDate() - 7);
            } else if (preset === 'month') {
                start.setDate(1);
            } else if (preset === 'last30') {
                start.setDate(end.getDate() - 30);
            } else if (preset === 'year') {
                start.setMonth(0, 1);
            }

            const nextStart = toInputDateString(start);
            const nextEnd = toInputDateString(end);

            setActivePreset(preset);
            setFechaInicio(nextStart);
            setFechaFin(nextEnd);
            executeQuery(nextStart, nextEnd, filterMode, true);
        },
        [filterMode, executeQuery]
    );

    const handleModeChange = useCallback(
        (nextMode: 'checkin' | 'stay') => {
            if (nextMode === filterMode) return;
            setFilterMode(nextMode);
            executeQuery(fechaInicio, fechaFin, nextMode, true);
        },
        [fechaInicio, fechaFin, filterMode, executeQuery]
    );

    // Format active date range label in Spanish
    const formattedPeriodLabel = useMemo(() => {
        const s = parseLocalInputDate(fechaInicio);
        const e = parseLocalInputDate(fechaFin);
        if (!s || !e) return 'Sin periodo';
        const fmt = (d: Date) =>
            d.toLocaleDateString('es-PE', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            });
        const sStr = fmt(s);
        const eStr = fmt(e);
        return sStr === eStr ? sStr : `${sStr} – ${eStr}`;
    }, [fechaInicio, fechaFin]);

    // Print Guest Registration Card
    const handlePrintTarjeta = useCallback(
        async (huesped: FilteredGuest) => {
            try {
                setPrintingGuestId(huesped.id);
                const paisNombre = getNombrePais(huesped.pais);
                const defaultGentilicio = huesped.genero === 'F' ? 'Peruana' : 'Peruano';
                const nacionalidad =
                    resolveNationality(huesped.pais, huesped.genero) || defaultGentilicio;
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
                    empresaSlogan:
                        empresa?.slogan || 'Disfrute la Excelencia de Nuestro Servicio',
                    empresaDireccion:
                        empresa?.direccion || 'AV. TULLUMAYO N° 872 - CUSCO',
                    empresaTelefono: empresa?.telefono || '084 233990',
                    empresaEmail: empresa?.email || 'hsolorientecusco@gmail.com',
                    empresaRuc: empresa?.ruc || '20564517659',
                };

                await printTarjetaPdf(cardData);
            } catch {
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

    // Comprehensive Metrics for Divided KPI Strip & Segment Tabs (all computed from the dataset)
    const metrics = useMemo(() => {
        const total = huespedes.length;
        const roomsSet = new Set(huespedes.map((h) => h.habitacion?.numero).filter(Boolean));
        const estadiasSet = new Set(
            huespedes.map((h) => h.estadias?.id || h.estadiaId).filter(Boolean)
        );
        const foreignCountriesSet = new Set<string>();
        const docTypesMap = new Map<string, number>();

        let enHabitacion = 0;
        let conCheckOut = 0;
        let nacionales = 0;
        let extranjeros = 0;
        let empresas = 0;
        let naturales = 0;
        let totalStayDays = 0;
        let stayCount = 0;

        huespedes.forEach((h) => {
            if (h.estadias?.checkOut) {
                conCheckOut += 1;
            } else {
                enHabitacion += 1;
            }

            if (isNationalGuest(h.pais)) {
                nacionales += 1;
            } else {
                extranjeros += 1;
                foreignCountriesSet.add(getNombrePais(h.pais).toLowerCase());
            }

            if (h.tipoHuesped === 'empresa') {
                empresas += 1;
            } else {
                naturales += 1;
            }

            const docName = (h.tipoDocumento?.nombre || 'DNI').trim().toUpperCase();
            docTypesMap.set(docName, (docTypesMap.get(docName) ?? 0) + 1);

            if (h.estadias?.fechaEntrada && h.estadias?.fechaSalida) {
                totalStayDays += calculateStayNights(
                    h.estadias.fechaEntrada,
                    h.estadias.fechaSalida
                );
                stayCount += 1;
            }
        });

        const avgNoches = stayCount > 0 ? (totalStayDays / stayCount).toFixed(1) : '0.0';
        const nacionalesPct = total > 0 ? Math.round((nacionales / total) * 100) : 0;
        const paisesUnicos = foreignCountriesSet.size + (nacionales > 0 ? 1 : 0);

        const docTypes = Array.from(docTypesMap.entries())
            .map(([nombre, count]) => ({ nombre, count }))
            .sort((a, b) => b.count - a.count);

        return {
            totalHuespedes: total,
            habitacionesUnicas: roomsSet.size,
            estadiasUnicas: estadiasSet.size,
            enHabitacion,
            conCheckOut,
            nacionales,
            extranjeros,
            nacionalesPct,
            paisesUnicos,
            foreignCountriesCount: foreignCountriesSet.size,
            empresas,
            naturales,
            promedioNoches: avgNoches,
            totalNoches: totalStayDays,
            docTypes,
        };
    }, [huespedes, getNombrePais]);

    // Filter Items by Segment, Document Type, and Search Query
    const filteredItems = useMemo(() => {
        return huespedes.filter((h) => {
            if (segmentFilter === 'en_habitacion' && h.estadias?.checkOut) return false;
            if (segmentFilter === 'checkout' && !h.estadias?.checkOut) return false;
            if (segmentFilter === 'nacionales' && !isNationalGuest(h.pais)) return false;
            if (segmentFilter === 'extranjeros' && isNationalGuest(h.pais)) return false;
            if (segmentFilter === 'empresas' && h.tipoHuesped !== 'empresa') return false;

            if (docTypeFilter !== 'all') {
                const docName = (h.tipoDocumento?.nombre || 'DNI').trim().toUpperCase();
                if (docName !== docTypeFilter) return false;
            }

            if (filterValue.trim()) {
                const term = filterValue.toLowerCase().trim();
                const paisFull = getNombrePais(h.pais).toLowerCase();
                const matchesSearch =
                    (h.nombreCompleto || '').toLowerCase().includes(term) ||
                    (h.numeroDocumento || '').toLowerCase().includes(term) ||
                    (h.telefono || '').toLowerCase().includes(term) ||
                    (h.pais || '').toLowerCase().includes(term) ||
                    paisFull.includes(term) ||
                    String(h.habitacion?.numero || '').toLowerCase().includes(term);
                if (!matchesSearch) return false;
            }

            return true;
        });
    }, [huespedes, segmentFilter, docTypeFilter, filterValue, getNombrePais]);

    // Sorting
    const sortedItems = useMemo(() => {
        return [...filteredItems].sort((a, b) => {
            let first: string | number = '';
            let second: string | number = '';

            if (sortDescriptor.column === 'ingreso') {
                first = a.estadias?.fechaEntrada
                    ? new Date(a.estadias.fechaEntrada).getTime()
                    : 0;
                second = b.estadias?.fechaEntrada
                    ? new Date(b.estadias.fechaEntrada).getTime()
                    : 0;
            } else if (sortDescriptor.column === 'salida') {
                first = a.estadias?.fechaSalida
                    ? new Date(a.estadias.fechaSalida).getTime()
                    : 0;
                second = b.estadias?.fechaSalida
                    ? new Date(b.estadias.fechaSalida).getTime()
                    : 0;
            } else if (sortDescriptor.column === 'estadia') {
                first = calculateStayNights(
                    a.estadias?.fechaEntrada,
                    a.estadias?.fechaSalida
                );
                second = calculateStayNights(
                    b.estadias?.fechaEntrada,
                    b.estadias?.fechaSalida
                );
            } else if (sortDescriptor.column === 'habitacion') {
                first = String(a.habitacion?.numero || '');
                second = String(b.habitacion?.numero || '');
            } else if (sortDescriptor.column === 'nombre') {
                first = (a.nombreCompleto || '').toLowerCase();
                second = (b.nombreCompleto || '').toLowerCase();
            } else if (sortDescriptor.column === 'documento') {
                first = a.numeroDocumento || '';
                second = b.numeroDocumento || '';
            } else if (sortDescriptor.column === 'pais') {
                first = getNombrePais(a.pais).toLowerCase();
                second = getNombrePais(b.pais).toLowerCase();
            }

            const cmp = first < second ? -1 : first > second ? 1 : 0;
            return sortDescriptor.direction === 'descending' ? -cmp : cmp;
        });
    }, [filteredItems, sortDescriptor, getNombrePais]);

    // Pagination
    const pages = Math.ceil(sortedItems.length / rowsPerPage) || 1;
    const paginatedItems = useMemo(() => {
        const start = (page - 1) * rowsPerPage;
        return sortedItems.slice(start, start + rowsPerPage);
    }, [sortedItems, page, rowsPerPage]);

    const rangeStart = sortedItems.length === 0 ? 0 : (page - 1) * rowsPerPage + 1;
    const rangeEnd = Math.min(page * rowsPerPage, sortedItems.length);

    // Export current filtered list to CSV
    const handleExportCSV = useCallback(() => {
        if (sortedItems.length === 0) return;
        const headers = [
            'Folio',
            'Nombre Completo',
            'Tipo Huésped',
            'Tipo Documento',
            'N° Documento',
            'Habitación',
            'Tipo Habitación',
            'Fecha Entrada',
            'Fecha Salida',
            'Noches',
            'Estado Estadía',
            'País',
            'Teléfono',
            'Email',
        ];
        const rows = sortedItems.map((h) => {
            const nights = calculateStayNights(
                h.estadias?.fechaEntrada,
                h.estadias?.fechaSalida
            );
            return [
                String(h.id).padStart(6, '0'),
                `"${(h.nombreCompleto || '').replace(/"/g, '""')}"`,
                `"${h.tipoHuesped || 'natural'}"`,
                `"${h.tipoDocumento?.nombre || 'DNI'}"`,
                `"${h.numeroDocumento || ''}"`,
                `"${h.habitacion?.numero || ''}"`,
                `"${h.habitacion?.tipoHabitacion?.nombre || ''}"`,
                `"${h.estadias?.fechaEntrada
                    ? new Date(h.estadias.fechaEntrada).toLocaleDateString('es-PE')
                    : ''
                }"`,
                `"${h.estadias?.fechaSalida
                    ? new Date(h.estadias.fechaSalida).toLocaleDateString('es-PE')
                    : ''
                }"`,
                nights,
                `"${h.estadias?.checkOut ? 'Check-out' : 'En habitación'}"`,
                `"${getNombrePais(h.pais)}"`,
                `"${h.telefono || ''}"`,
                `"${h.email || ''}"`,
            ];
        });
        const csvContent =
            'data:text/csv;charset=utf-8,' +
            [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute(
            'download',
            `Auditoria_Huespedes_${fechaInicio}_a_${fechaFin}.csv`
        );
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [sortedItems, getNombrePais, fechaInicio, fechaFin]);

    const hasActiveSecondaryFilters =
        Boolean(filterValue.trim()) || segmentFilter !== 'todos' || docTypeFilter !== 'all';

    const resetSecondaryFilters = useCallback(() => {
        setFilterValue('');
        setSegmentFilter('todos');
        setDocTypeFilter('all');
        setPage(1);
    }, []);

    // Render Table Cells (references/app-screens.md §7.4-7.6: tabular figures, two-line density, pale status pills)
    const renderCell = useCallback(
        (huesped: FilteredGuest, columnKey: React.Key) => {
            switch (columnKey) {
                case 'nombre': {
                    const tintClass =
                        AVATAR_TINTS[Math.abs(huesped.id || 0) % AVATAR_TINTS.length];
                    const isEmpresa = huesped.tipoHuesped === 'empresa';
                    return (
                        <div className="flex items-center gap-3 py-0.5 min-w-[200px]">
                            <div
                                className={clsx(
                                    'w-8 h-8 rounded-full border flex items-center justify-center text-xs font-semibold shrink-0 select-none',
                                    tintClass
                                )}
                                aria-hidden="true"
                            >
                                {getInitials(huesped.nombreCompleto)}
                            </div>
                            <div className="min-w-0 flex flex-col">
                                <div className="flex items-center gap-2">
                                    <span className="text-[13px] font-semibold text-zinc-100 capitalize truncate">
                                        {huesped.nombreCompleto || 'Sin nombre'}
                                    </span>
                                    {isEmpresa && (
                                        <span className="text-[11px] font-medium px-1.5 py-0.5 rounded bg-[#212023] text-[#bdbdc0] shrink-0">
                                            Empresa
                                        </span>
                                    )}
                                </div>
                                <span className="text-xs text-zinc-400 tabular-nums truncate">
                                    Folio #{String(huesped.id || 0).padStart(6, '0')}
                                    {huesped.ciudad ? ` · ${huesped.ciudad}` : ''}
                                </span>
                            </div>
                        </div>
                    );
                }

                case 'documento': {
                    const docType = huesped.tipoDocumento?.nombre || 'DNI';
                    const guestKind =
                        huesped.tipoHuesped === 'empresa' ? 'Corporativo' : 'Persona natural';
                    return (
                        <div className="flex flex-col min-w-[115px]">
                            <span className="text-[13px] font-medium text-zinc-100 tabular-nums">
                                {huesped.numeroDocumento || '-'}
                            </span>
                            <span className="text-xs text-zinc-400">
                                {docType} · {guestKind}
                            </span>
                        </div>
                    );
                }

                case 'habitacion': {
                    const habNum = huesped.habitacion?.numero;
                    const habTipo = huesped.habitacion?.tipoHabitacion?.nombre;
                    if (!habNum) {
                        return <span className="text-xs text-zinc-500">-</span>;
                    }
                    return (
                        <div className="flex flex-col min-w-[110px]">
                            <span className="text-[13px] font-medium text-zinc-100 tabular-nums">
                                Hab. {habNum}
                            </span>
                            <span className="text-xs text-zinc-400 truncate max-w-[130px]">
                                {habTipo || 'Estándar'}
                            </span>
                        </div>
                    );
                }

                case 'ingreso': {
                    const d = huesped.estadias?.fechaEntrada
                        ? new Date(huesped.estadias.fechaEntrada)
                        : null;
                    if (!d) return <span className="text-xs text-zinc-500">-</span>;
                    return (
                        <div className="flex flex-col min-w-[105px]">
                            <span className="text-[13px] font-medium text-zinc-100 tabular-nums">
                                {d.toLocaleDateString('es-PE', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                })}
                            </span>
                            <span className="text-xs text-zinc-400 tabular-nums">
                                {d.toLocaleTimeString('es-PE', {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </span>
                        </div>
                    );
                }

                case 'salida': {
                    const d = huesped.estadias?.fechaSalida
                        ? new Date(huesped.estadias.fechaSalida)
                        : null;
                    if (!d) return <span className="text-xs text-zinc-500">-</span>;
                    return (
                        <div className="flex flex-col min-w-[105px]">
                            <span className="text-[13px] text-zinc-200 tabular-nums">
                                {d.toLocaleDateString('es-PE', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric',
                                })}
                            </span>
                            <span className="text-xs text-zinc-400">
                                {huesped.estadias?.checkOut ? 'Salida efectiva' : 'Salida prevista'}
                            </span>
                        </div>
                    );
                }

                case 'estadia': {
                    const nights = calculateStayNights(
                        huesped.estadias?.fechaEntrada,
                        huesped.estadias?.fechaSalida
                    );
                    const isCheckedOut = Boolean(huesped.estadias?.checkOut);
                    const tarifa = huesped.estadias?.precioAcordado;
                    return (
                        <div className="flex flex-col items-start gap-1 min-w-[120px]">
                            <span
                                className={clsx(
                                    'inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded whitespace-nowrap',
                                    isCheckedOut
                                        ? 'bg-[#212023] text-[#bdbdc0]'
                                        : 'bg-[#1b2828] text-[#5fc39c]'
                                )}
                            >
                                <span
                                    className={clsx(
                                        'w-1.5 h-1.5 rounded-full shrink-0',
                                        isCheckedOut ? 'bg-zinc-400' : 'bg-[#5fc39c]'
                                    )}
                                />
                                {isCheckedOut ? 'Check-out' : 'En habitación'}
                            </span>
                            <span className="text-xs text-zinc-400 tabular-nums">
                                {nights} {nights === 1 ? 'noche' : 'noches'}
                                {tarifa ? ` · S/${Number(tarifa).toFixed(2)}` : ''}
                            </span>
                        </div>
                    );
                }

                case 'pais': {
                    const nombrePais = getNombrePais(huesped.pais);
                    const nacional = isNationalGuest(huesped.pais);
                    return (
                        <div className="flex flex-col min-w-[115px]">
                            <span className="text-[13px] text-zinc-200 capitalize truncate">
                                {nombrePais}
                            </span>
                            <span className="text-xs text-zinc-400 truncate">
                                {huesped.procedencia
                                    ? `Desde ${huesped.procedencia}`
                                    : nacional
                                        ? 'Nacional'
                                        : 'Extranjero'}
                            </span>
                        </div>
                    );
                }

                case 'telefono': {
                    const hasPhone = Boolean(huesped.telefono && huesped.telefono.trim() !== '');
                    const hasEmail = Boolean(huesped.email && huesped.email.trim() !== '');
                    if (!hasPhone && !hasEmail) {
                        return <span className="text-xs text-zinc-500">-</span>;
                    }
                    return (
                        <div className="flex flex-col min-w-[130px]">
                            <span className="text-[13px] text-zinc-200 tabular-nums">
                                {hasPhone ? huesped.telefono : '-'}
                            </span>
                            {hasEmail && (
                                <span className="text-xs text-zinc-400 truncate max-w-[175px]">
                                    {huesped.email}
                                </span>
                            )}
                        </div>
                    );
                }

                case 'actions': {
                    const isPrinting = printingGuestId === huesped.id;
                    return (
                        <div className="flex items-center justify-end gap-1.5">
                            <button
                                type="button"
                                disabled={isPrinting}
                                onClick={() => handlePrintTarjeta(huesped)}
                                className="h-7 px-2.5 rounded bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                                title="Imprimir tarjeta de registro"
                            >
                                {isPrinting ? (
                                    <Spinner
                                        size="sm"
                                        color="current"
                                        className="w-3.5 h-3.5 text-lime-400"
                                    />
                                ) : (
                                    <PrinterIcon className="w-3.5 h-3.5 text-zinc-400" />
                                )}
                                <span>{isPrinting ? 'Generando...' : 'Tarjeta'}</span>
                            </button>

                            <Dropdown
                                classNames={{
                                    content:
                                        'bg-zinc-900 border border-zinc-800 text-zinc-100 min-w-[170px] rounded-lg p-1',
                                }}
                            >
                                <DropdownTrigger>
                                    <button
                                        type="button"
                                        aria-label="Más acciones de huésped"
                                        className="w-7 h-7 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100 inline-flex items-center justify-center transition-colors cursor-pointer"
                                    >
                                        <EllipsisVerticalIcon className="w-4 h-4" />
                                    </button>
                                </DropdownTrigger>
                                <DropdownMenu aria-label="Acciones de huésped">
                                    <DropdownItem
                                        key="print"
                                        onPress={() => handlePrintTarjeta(huesped)}
                                        startContent={
                                            isPrinting ? (
                                                <Spinner
                                                    size="sm"
                                                    color="current"
                                                    className="w-4 h-4 text-lime-400"
                                                />
                                            ) : (
                                                <PrinterIcon className="w-4 h-4 text-lime-400" />
                                            )
                                        }
                                        className="text-zinc-200 data-[hover=true]:bg-zinc-800 data-[hover=true]:text-lime-400 rounded-md cursor-pointer transition-colors"
                                    >
                                        {isPrinting
                                            ? 'Generando registro...'
                                            : 'Imprimir tarjeta PDF'}
                                    </DropdownItem>
                                </DropdownMenu>
                            </Dropdown>
                        </div>
                    );
                }

                default:
                    return (huesped as unknown as Record<string, React.ReactNode>)[
                        String(columnKey)
                    ];
            }
        },
        [printingGuestId, handlePrintTarjeta, getNombrePais]
    );

    return (
        <div
            data-ui="clientes-filtro-cronologico"
            className="w-full min-h-svh text-zinc-100 pb-16"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-4 flex flex-col gap-6">
                {/* 1. Title & Scope Header (references/app-screens.md §4.3: 20-24px noun title, data finding subline, real actions on right) */}
                <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800">
                    <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h1 className="text-xl sm:text-2xl font-bold text-zinc-100 tracking-tight">
                                Consulta de Huéspedes por Fechas
                            </h1>
                            <span className="text-xs font-medium tabular-nums text-zinc-300 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                                {formattedPeriodLabel}
                            </span>
                            {hasQueried && metrics.enHabitacion > 0 && (
                                <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded bg-[#1b2828] text-[#5fc39c] tabular-nums">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#5fc39c]" />
                                    {metrics.enHabitacion.toLocaleString('es-PE')} en habitación
                                </span>
                            )}
                        </div>
                        <p className="text-xs text-zinc-400 mt-1 tabular-nums">
                            {empresa?.nombre || 'Hotel Sol del Oriente'} · Criterio:{' '}
                            <span className="text-zinc-200 font-medium">
                                {filterMode === 'checkin'
                                    ? 'Fecha de ingreso (Check-in)'
                                    : 'Estadía activa en el rango'}
                            </span>
                            {lastUpdated && (
                                <>
                                    {' · '}Actualizado{' '}
                                    {lastUpdated.toLocaleTimeString('es-PE', {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </>
                            )}
                        </p>
                    </div>

                    <div className="flex items-center gap-2.5 self-start sm:self-auto">
                        <button
                            type="button"
                            onClick={handleConsultar}
                            disabled={loading}
                            className="h-9 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-zinc-100 text-xs font-medium transition-colors inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                            title="Actualizar consulta"
                        >
                            <ArrowPathIcon
                                className={clsx(
                                    'w-3.5 h-3.5 text-zinc-400',
                                    loading && 'animate-spin'
                                )}
                            />
                            <span>Actualizar</span>
                        </button>

                        <Link
                            href="/dashboard/clientes"
                            className="h-9 px-3.5 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 text-xs font-medium transition-colors inline-flex items-center gap-2"
                        >
                            <ArrowLeftIcon className="w-3.5 h-3.5 text-zinc-400" />
                            <span>Padrón general</span>
                        </Link>
                    </div>
                </header>

                {/* 2. Date Inputs & Criterion Console (two independent date inputs + mode switch + presets) */}
                <section
                    aria-label="Parámetros de intervalo temporal"
                    className="rounded-lg bg-zinc-900 border border-zinc-800 p-4 flex flex-col gap-4"
                >
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
                        {/* Left: Two Separate Date Inputs (Desde / Hasta) + Criterion Toggle */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-end gap-3.5 flex-1">
                            {/* Input 1: Fecha inicial (Desde) */}
                            <div className="space-y-1.5 lg:w-48">
                                <label
                                    htmlFor="filtro-fecha-inicio"
                                    className="text-xs font-medium text-zinc-300 flex items-center gap-1.5"
                                >
                                    <CalendarDaysIcon className="w-3.5 h-3.5 text-zinc-400" />
                                    <span>Desde (Fecha inicial)</span>
                                </label>
                                <input
                                    id="filtro-fecha-inicio"
                                    type="date"
                                    value={fechaInicio}
                                    max={fechaFin && fechaFin <= maxTodayStr ? fechaFin : maxTodayStr}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setActivePreset('custom');
                                        setFechaInicio(
                                            val && val > maxTodayStr ? maxTodayStr : val
                                        );
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleConsultar();
                                        }
                                    }}
                                    className="w-full h-9 px-3 rounded-md bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-lime-400 text-xs font-medium text-zinc-100 tabular-nums outline-none transition-colors scheme-dark"
                                />
                            </div>

                            {/* Input 2: Fecha final (Hasta) */}
                            <div className="space-y-1.5 lg:w-48">
                                <label
                                    htmlFor="filtro-fecha-fin"
                                    className="text-xs font-medium text-zinc-300 flex items-center gap-1.5"
                                >
                                    <CalendarDaysIcon className="w-3.5 h-3.5 text-zinc-400" />
                                    <span>Hasta (Fecha final)</span>
                                </label>
                                <input
                                    id="filtro-fecha-fin"
                                    type="date"
                                    value={fechaFin}
                                    min={fechaInicio || undefined}
                                    max={maxTodayStr}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setActivePreset('custom');
                                        setFechaFin(
                                            val && val > maxTodayStr ? maxTodayStr : val
                                        );
                                    }}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            handleConsultar();
                                        }
                                    }}
                                    className="w-full h-9 px-3 rounded-md bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-lime-400 text-xs font-medium text-zinc-100 tabular-nums outline-none transition-colors scheme-dark"
                                />
                            </div>

                            {/* Criterion Selector (Check-in vs Stay) */}
                            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
                                <span className="text-xs font-medium text-zinc-300 block">
                                    Modo de evaluación
                                </span>
                                <div
                                    role="group"
                                    aria-label="Criterio de búsqueda por fecha"
                                    className="inline-grid grid-cols-2 p-0.5 rounded-md bg-zinc-950 border border-zinc-800 h-9 items-center w-full sm:w-auto"
                                >
                                    <button
                                        type="button"
                                        onClick={() => handleModeChange('checkin')}
                                        className={clsx(
                                            'h-7 px-3 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                                            filterMode === 'checkin'
                                                ? 'bg-zinc-800 text-zinc-100 border-b-2 border-b-lime-400'
                                                : 'text-zinc-400 hover:text-zinc-200'
                                        )}
                                    >
                                        Ingresos (Check-in)
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleModeChange('stay')}
                                        className={clsx(
                                            'h-7 px-3 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                                            filterMode === 'stay'
                                                ? 'bg-zinc-800 text-zinc-100 border-b-2 border-b-lime-400'
                                                : 'text-zinc-400 hover:text-zinc-200'
                                        )}
                                    >
                                        Estadía activa
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Right: Primary Query Action */}
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleConsultar}
                                disabled={loading}
                                className="w-full lg:w-auto h-9 px-4 rounded-md bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                            >
                                {loading ? (
                                    <>
                                        <Spinner
                                            size="sm"
                                            color="current"
                                            className="w-3.5 h-3.5 text-zinc-950"
                                        />
                                        <span>Consultando...</span>
                                    </>
                                ) : (
                                    <>
                                        <MagnifyingGlassIcon className="w-4 h-4 stroke-2" />
                                        <span>Consultar rango</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Quick Presets Row (data-terminal 1px/2px selection rule) */}
                    <div className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs text-zinc-400 mr-1.5">
                                Periodos rápidos:
                            </span>
                            {(
                                [
                                    { id: 'today', label: 'Hoy' },
                                    { id: 'yesterday', label: 'Ayer' },
                                    { id: 'week', label: 'Últimos 7 días' },
                                    { id: 'month', label: 'Este mes' },
                                    { id: 'last30', label: 'Últimos 30 días' },
                                    { id: 'year', label: 'Este año' },
                                ] as const
                            ).map((preset) => {
                                const isActive = activePreset === preset.id;
                                return (
                                    <button
                                        key={preset.id}
                                        type="button"
                                        onClick={() => applyPreset(preset.id)}
                                        className={clsx(
                                            'h-7 px-2.5 rounded text-xs font-medium transition-colors cursor-pointer border',
                                            isActive
                                                ? 'bg-zinc-950 text-zinc-100 border-zinc-700 border-b-2 border-b-lime-400'
                                                : 'bg-zinc-950/60 hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 border-zinc-800/80'
                                        )}
                                    >
                                        {preset.label}
                                    </button>
                                );
                            })}
                        </div>

                        <span className="text-xs text-zinc-400 tabular-nums">
                            {metrics.estadiasUnicas.toLocaleString('es-PE')}{' '}
                            {metrics.estadiasUnicas === 1 ? 'estadía' : 'estadías'} ·{' '}
                            {metrics.totalNoches.toLocaleString('es-PE')}{' '}
                            {metrics.totalNoches === 1 ? 'noche acumulada' : 'noches acumuladas'}
                        </span>
                    </div>
                </section>

                {/* 3. Divided KPI Strip (references/app-screens.md §5: one container split by 1px hairlines, label over value, no icon tiles, acts as segment selector) */}
                <section
                    aria-label="Métricas del rango consultado"
                    className="grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-zinc-800 rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden"
                >
                    <button
                        type="button"
                        onClick={() => {
                            setSegmentFilter('todos');
                            setPage(1);
                        }}
                        className={clsx(
                            'p-4 sm:p-5 text-left transition-colors cursor-pointer flex flex-col justify-between border-b-2',
                            segmentFilter === 'todos'
                                ? 'bg-zinc-900 border-b-lime-400'
                                : 'bg-zinc-900/60 hover:bg-zinc-900 border-b-transparent'
                        )}
                    >
                        <span className="text-xs font-medium text-zinc-400">
                            Huéspedes en el rango
                        </span>
                        <span className="text-2xl sm:text-[26px] font-bold text-zinc-100 tabular-nums mt-1.5 tracking-tight">
                            {metrics.totalHuespedes.toLocaleString('es-PE')}
                        </span>
                        <span className="text-xs text-zinc-400 tabular-nums mt-1">
                            {metrics.naturales.toLocaleString('es-PE')} naturales ·{' '}
                            {metrics.empresas.toLocaleString('es-PE')} empresas
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setSegmentFilter(
                                segmentFilter === 'en_habitacion' ? 'todos' : 'en_habitacion'
                            );
                            setPage(1);
                        }}
                        className={clsx(
                            'p-4 sm:p-5 text-left transition-colors cursor-pointer flex flex-col justify-between border-b-2',
                            segmentFilter === 'en_habitacion'
                                ? 'bg-zinc-900 border-b-lime-400'
                                : 'bg-zinc-900/60 hover:bg-zinc-900 border-b-transparent'
                        )}
                    >
                        <span className="text-xs font-medium text-zinc-400">
                            Ocupación y habitaciones
                        </span>
                        <div className="flex items-baseline gap-2 mt-1.5">
                            <span className="text-2xl font-semibold text-zinc-100 tabular-nums tracking-tight">
                                {metrics.habitacionesUnicas.toLocaleString('es-PE')}
                            </span>
                            <span className="text-xs text-zinc-400 tabular-nums">
                                {metrics.habitacionesUnicas === 1 ? 'habitación' : 'habitaciones'}
                            </span>
                        </div>
                        <span className="text-xs text-zinc-400 tabular-nums mt-1">
                            {metrics.enHabitacion.toLocaleString('es-PE')} en habitación ·{' '}
                            {metrics.conCheckOut.toLocaleString('es-PE')} check-out
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setSegmentFilter(
                                segmentFilter === 'extranjeros' ? 'todos' : 'extranjeros'
                            );
                            setPage(1);
                        }}
                        className={clsx(
                            'p-4 sm:p-5 text-left transition-colors cursor-pointer flex flex-col justify-between border-b-2',
                            segmentFilter === 'extranjeros'
                                ? 'bg-zinc-900 border-b-lime-400'
                                : 'bg-zinc-900/60 hover:bg-zinc-900 border-b-transparent'
                        )}
                    >
                        <span className="text-xs font-medium text-zinc-400">
                            Países y procedencia
                        </span>
                        <div className="flex items-baseline gap-2 mt-1.5">
                            <span className="text-2xl font-semibold text-zinc-100 tabular-nums tracking-tight">
                                {metrics.paisesUnicos.toLocaleString('es-PE')}
                            </span>
                            <span className="text-xs text-zinc-400 tabular-nums">
                                {metrics.paisesUnicos === 1 ? 'país' : 'países'} (
                                {metrics.nacionalesPct}% Perú)
                            </span>
                        </div>
                        <span className="text-xs text-zinc-400 tabular-nums mt-1">
                            {metrics.nacionales.toLocaleString('es-PE')} nacionales ·{' '}
                            {metrics.extranjeros.toLocaleString('es-PE')} extranjeros
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setSegmentFilter(
                                segmentFilter === 'checkout' ? 'todos' : 'checkout'
                            );
                            setPage(1);
                        }}
                        className={clsx(
                            'p-4 sm:p-5 text-left transition-colors cursor-pointer flex flex-col justify-between border-b-2',
                            segmentFilter === 'checkout'
                                ? 'bg-zinc-900 border-b-lime-400'
                                : 'bg-zinc-900/60 hover:bg-zinc-900 border-b-transparent'
                        )}
                    >
                        <span className="text-xs font-medium text-zinc-400">
                            Duración promedio
                        </span>
                        <div className="flex items-baseline gap-1.5 mt-1.5">
                            <span className="text-2xl font-semibold text-zinc-100 tabular-nums tracking-tight">
                                {metrics.promedioNoches}
                            </span>
                            <span className="text-xs text-zinc-400">noches / huésped</span>
                        </div>
                        <span className="text-xs text-zinc-400 tabular-nums mt-1">
                            {metrics.totalNoches.toLocaleString('es-PE')} noches en{' '}
                            {metrics.estadiasUnicas.toLocaleString('es-PE')}{' '}
                            {metrics.estadiasUnicas === 1 ? 'estadía' : 'estadías'}
                        </span>
                    </button>
                </section>

                {/* 4. Directory Block: Underline Tabs + Filter Toolbar + Table */}
                <section className="flex flex-col gap-4">
                    {/* Underline Tabs on a full-width 1px rule (data-terminal move) */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800">
                        <div
                            role="tablist"
                            aria-label="Segmentos del rango consultado"
                            className="flex items-center gap-6 overflow-x-auto"
                        >
                            {(
                                [
                                    {
                                        id: 'todos',
                                        label: 'Todos',
                                        count: metrics.totalHuespedes,
                                    },
                                    {
                                        id: 'en_habitacion',
                                        label: 'En habitación',
                                        count: metrics.enHabitacion,
                                    },
                                    {
                                        id: 'checkout',
                                        label: 'Check-out',
                                        count: metrics.conCheckOut,
                                    },
                                    {
                                        id: 'nacionales',
                                        label: 'Nacionales',
                                        count: metrics.nacionales,
                                    },
                                    {
                                        id: 'extranjeros',
                                        label: 'Extranjeros',
                                        count: metrics.extranjeros,
                                    },
                                    {
                                        id: 'empresas',
                                        label: 'Empresas',
                                        count: metrics.empresas,
                                    },
                                ] as const
                            ).map((tab) => {
                                const active = segmentFilter === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        role="tab"
                                        aria-selected={active}
                                        onClick={() => {
                                            setSegmentFilter(tab.id);
                                            setPage(1);
                                        }}
                                        className={clsx(
                                            'pb-2.5 text-xs font-medium border-b-2 transition-colors whitespace-nowrap cursor-pointer tabular-nums',
                                            active
                                                ? 'border-lime-400 text-zinc-100'
                                                : 'border-transparent text-zinc-400 hover:text-zinc-200'
                                        )}
                                    >
                                        {tab.label} ({tab.count.toLocaleString('es-PE')})
                                    </button>
                                );
                            })}
                        </div>

                        <div className="pb-2 text-xs text-zinc-400 tabular-nums hidden md:flex items-center gap-2.5">
                            {loading && (
                                <span className="inline-flex items-center gap-1.5 text-zinc-300">
                                    <Spinner
                                        size="sm"
                                        color="current"
                                        className="w-3 h-3 text-lime-400"
                                    />
                                    <span>Consultando...</span>
                                </span>
                            )}
                            <span>
                                Mostrando{' '}
                                <span className="text-zinc-200 font-medium">{rangeStart}</span>
                                {' - '}
                                <span className="text-zinc-200 font-medium">{rangeEnd}</span> de{' '}
                                <span className="text-zinc-200 font-medium">
                                    {sortedItems.length.toLocaleString('es-PE')}
                                </span>{' '}
                                {sortedItems.length === 1 ? 'huésped' : 'huéspedes'}
                            </span>
                        </div>
                    </div>

                    {/* Filter & Action Toolbar (36px / h-9 controls) */}
                    <div className="flex flex-col lg:flex-row justify-between gap-3 items-stretch lg:items-center">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 flex-1">
                            {/* Search Input */}
                            <div className="relative flex-1 sm:max-w-sm">
                                <MagnifyingGlassIcon className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                    type="text"
                                    value={filterValue}
                                    onChange={(e) => {
                                        setFilterValue(e.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Filtrar por nombre, documento, país o hab..."
                                    aria-label="Filtrar resultados por texto"
                                    className="w-full h-9 pl-9 pr-8 rounded-md bg-zinc-950 border border-zinc-800 focus:border-lime-400 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none transition-colors"
                                />
                                {filterValue && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setFilterValue('');
                                            setPage(1);
                                        }}
                                        aria-label="Limpiar búsqueda"
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                                    >
                                        <XMarkIcon className="w-3.5 h-3.5" />
                                    </button>
                                )}
                            </div>

                            {/* Document Type Filter */}
                            <div className="flex items-center gap-2">
                                <label
                                    htmlFor="filtro-doc-type-select"
                                    className="text-xs text-zinc-400 shrink-0"
                                >
                                    Documento:
                                </label>
                                <select
                                    id="filtro-doc-type-select"
                                    value={docTypeFilter}
                                    onChange={(e) => {
                                        setDocTypeFilter(e.target.value);
                                        setPage(1);
                                    }}
                                    className="h-9 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-lime-400 text-zinc-200 rounded-md px-2.5 text-xs outline-none cursor-pointer tabular-nums"
                                >
                                    <option value="all">
                                        Todos ({metrics.totalHuespedes.toLocaleString('es-PE')})
                                    </option>
                                    {metrics.docTypes.map((doc) => (
                                        <option key={doc.nombre} value={doc.nombre}>
                                            {doc.nombre} ({doc.count.toLocaleString('es-PE')})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {hasActiveSecondaryFilters && (
                                <button
                                    type="button"
                                    onClick={resetSecondaryFilters}
                                    className="h-9 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-300 hover:text-zinc-100 transition-colors cursor-pointer shrink-0"
                                >
                                    Restablecer filtros
                                </button>
                            )}
                        </div>

                        {/* Right Utility Controls: Rows per page, CSV Export & Print */}
                        <div className="flex items-center justify-between sm:justify-end gap-2.5">
                            <div className="flex items-center gap-2 text-xs text-zinc-400">
                                <label htmlFor="filtro-rows-select">Filas:</label>
                                <select
                                    id="filtro-rows-select"
                                    value={rowsPerPage}
                                    onChange={(e) => {
                                        setRowsPerPage(Number(e.target.value));
                                        setPage(1);
                                    }}
                                    className="h-9 bg-zinc-950 border border-zinc-800 hover:border-zinc-700 focus:border-lime-400 text-zinc-200 rounded-md px-2 text-xs outline-none cursor-pointer tabular-nums"
                                >
                                    <option value="10">10</option>
                                    <option value="15">15</option>
                                    <option value="25">25</option>
                                    <option value="50">50</option>
                                </select>
                            </div>

                            <button
                                type="button"
                                disabled={sortedItems.length === 0}
                                onClick={handleExportCSV}
                                className="h-9 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 text-xs font-medium transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-40"
                            >
                                <ArrowDownTrayIcon className="w-4 h-4 text-zinc-400" />
                                <span>Exportar CSV</span>
                            </button>

                            <button
                                type="button"
                                disabled={sortedItems.length === 0}
                                onClick={() => window.print()}
                                className="h-9 px-3 rounded-md bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-zinc-700 text-zinc-200 text-xs font-medium transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-40"
                            >
                                <PrinterIcon className="w-4 h-4 text-zinc-400" />
                                <span className="hidden sm:inline">Imprimir vista</span>
                            </button>
                        </div>
                    </div>

                    {/* Mobile Two-Line List View (< 640px, references/app-screens.md §12) */}
                    <div
                        className={clsx(
                            'sm:hidden flex flex-col divide-y divide-zinc-800/80 rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden transition-opacity',
                            loading && 'opacity-60'
                        )}
                    >
                        {paginatedItems.length === 0 ? (
                            <div className="p-8 text-center">
                                <p className="text-sm font-medium text-zinc-300">
                                    {loading
                                        ? 'Consultando huéspedes en el periodo...'
                                        : 'Sin huéspedes en el intervalo seleccionado'}
                                </p>
                                <p className="text-xs text-zinc-400 mt-1">
                                    {hasActiveSecondaryFilters
                                        ? 'Pruebe restableciendo el filtro de segmento o el texto de búsqueda.'
                                        : 'Ajuste la fecha inicial y final o elija otro periodo rápido.'}
                                </p>
                            </div>
                        ) : (
                            paginatedItems.map((huesped) => {
                                const isPrinting = printingGuestId === huesped.id;
                                const docType = huesped.tipoDocumento?.nombre || 'DNI';
                                const paisNombre = getNombrePais(huesped.pais);
                                const habNum = huesped.habitacion?.numero;
                                const fechaIn = huesped.estadias?.fechaEntrada
                                    ? new Date(huesped.estadias.fechaEntrada).toLocaleDateString(
                                        'es-PE',
                                        { day: '2-digit', month: 'short' }
                                    )
                                    : '';
                                return (
                                    <div
                                        key={`${huesped.id}-${huesped.estadiaId}`}
                                        className="p-3.5 flex items-center justify-between gap-3"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="text-[13px] font-semibold text-zinc-100 capitalize truncate">
                                                    {huesped.nombreCompleto || 'Sin nombre'}
                                                </span>
                                                <span className="text-xs text-zinc-400 tabular-nums shrink-0">
                                                    {docType} {huesped.numeroDocumento || '-'}
                                                </span>
                                            </div>
                                            <div className="text-xs text-zinc-400 mt-0.5 truncate tabular-nums">
                                                {habNum ? `Hab. ${habNum}` : 'Sin hab.'}
                                                {fechaIn ? ` · Ingreso ${fechaIn}` : ''}
                                                {` · ${paisNombre}`}
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            disabled={isPrinting}
                                            onClick={() => handlePrintTarjeta(huesped)}
                                            className="h-8 px-2.5 rounded bg-zinc-950 border border-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 shrink-0"
                                        >
                                            <PrinterIcon className="w-3.5 h-3.5 text-zinc-400" />
                                            <span>{isPrinting ? '...' : 'Tarjeta'}</span>
                                        </button>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Desktop & Tablet Table (references/app-screens.md §7: sentence-case headers, rules and alignment) */}
                    <div
                        className={clsx(
                            'hidden sm:block rounded-lg bg-zinc-900 border border-zinc-800 overflow-hidden transition-opacity',
                            loading && 'opacity-60'
                        )}
                    >
                        <Table
                            isHeaderSticky
                            aria-label="Tabla de huéspedes filtrados por fecha"
                            classNames={{
                                wrapper:
                                    'max-h-[580px] bg-transparent p-0 rounded-none overflow-x-auto custom-scrollbar',
                                th: 'bg-zinc-950 text-zinc-400 font-normal text-xs border-b border-zinc-800 h-10 px-4 first:rounded-none last:rounded-none',
                                td: 'border-b border-zinc-800/60 py-2.5 px-4 text-xs text-zinc-200',
                                tr: 'hover:bg-zinc-800/40 transition-colors',
                            }}
                            sortDescriptor={sortDescriptor}
                            onSortChange={setSortDescriptor}
                        >
                            <TableHeader columns={TABLE_COLUMNS}>
                                {(column) => (
                                    <TableColumn
                                        key={column.uid}
                                        align={column.uid === 'actions' ? 'end' : 'start'}
                                        allowsSorting={column.sortable}
                                    >
                                        {column.name}
                                    </TableColumn>
                                )}
                            </TableHeader>
                            <TableBody
                                emptyContent={
                                    <div className="py-12 text-center space-y-2">
                                        <p className="text-sm font-medium text-zinc-300">
                                            {loading
                                                ? 'Consultando registros del periodo...'
                                                : 'No se encontraron huéspedes en este rango de fechas'}
                                        </p>
                                        <p className="text-xs text-zinc-400">
                                            {hasActiveSecondaryFilters
                                                ? 'Hay filtros secundarios activos. Restablezca los filtros o cambie el segmento.'
                                                : 'Ajuste los campos Desde y Hasta o elija un periodo rápido superior (ej. Este mes o Este año).'}
                                        </p>
                                        {hasActiveSecondaryFilters && (
                                            <div className="pt-1">
                                                <button
                                                    type="button"
                                                    onClick={resetSecondaryFilters}
                                                    className="h-8 px-3 rounded-md bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs text-zinc-200 transition-colors cursor-pointer"
                                                >
                                                    Restablecer filtros
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                }
                                items={paginatedItems}
                            >
                                {(item) => (
                                    <TableRow key={`${item.id}-${item.estadias?.id || item.estadiaId}`}>
                                        {(columnKey) => (
                                            <TableCell>
                                                {renderCell(item, columnKey) as React.ReactNode}
                                            </TableCell>
                                        )}
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    {/* Bottom Pagination Bar */}
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-4 rounded-lg bg-zinc-900 border border-zinc-800 px-4 py-3">
                        <span className="text-xs text-zinc-400 tabular-nums">
                            Página <strong className="text-zinc-200 font-medium">{page}</strong> de{' '}
                            <strong className="text-zinc-200 font-medium">{pages}</strong> ·{' '}
                            <span className="text-zinc-300">
                                {sortedItems.length.toLocaleString('es-PE')}
                            </span>{' '}
                            {sortedItems.length === 1 ? 'huésped' : 'huéspedes'} en el periodo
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
                                item: 'bg-zinc-950 border border-zinc-800 text-zinc-300 hover:text-white rounded-md text-xs tabular-nums',
                                cursor: 'bg-lime-400 text-zinc-950 font-semibold rounded-md tabular-nums',
                                prev: 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white rounded-md',
                                next: 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white rounded-md',
                            }}
                        />

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1 || loading}
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                className="h-8 px-3 rounded-md bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Anterior
                            </button>
                            <button
                                type="button"
                                disabled={page >= pages || loading}
                                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                                className="h-8 px-3 rounded-md bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                Siguiente
                            </button>
                        </div>
                    </div>
                </section>

                {/* Status Notice when printing registration card */}
                {printingGuestId !== null && (
                    <div
                        role="status"
                        aria-live="polite"
                        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-zinc-900 border border-lime-400/50 px-4 py-3 rounded-lg text-xs text-zinc-100"
                    >
                        <Spinner size="sm" color="success" />
                        <span>Generando tarjeta de registro en PDF...</span>
                    </div>
                )}
            </div>
        </div>
    );
}
